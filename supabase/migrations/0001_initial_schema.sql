-- Kanakomo Factures — Initial multi-tenant schema (integer FCFA, RLS, derived overdue status)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Core tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  legal_name text not null default '',
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  country text not null default 'Sénégal',
  tax_id text not null default '',
  rccm text not null default '',
  logo_path text,
  currency text not null default 'XOF' check (currency in ('XOF', 'XAF')),
  default_tax_rate numeric(5,2) not null default 18.00 check (default_tax_rate >= 0 and default_tax_rate <= 100),
  invoice_prefix text not null default 'FAC',
  next_invoice_number integer not null default 1 check (next_invoice_number >= 1),
  payment_terms_days integer not null default 30 check (payment_terms_days >= 0 and payment_terms_days <= 365),
  default_notes text not null default '',
  payment_details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  contact_name text,
  email text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  country text not null default 'Sénégal',
  tax_id text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  number text not null,
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'cancelled')),
  issue_date date not null default current_date,
  due_date date not null,
  currency text not null default 'XOF' check (currency in ('XOF', 'XAF')),
  subtotal bigint not null default 0 check (subtotal >= 0),
  discount_type text check (discount_type in ('percent', 'amount')),
  discount_value numeric(12,2) not null default 0 check (discount_value >= 0),
  discount_amount bigint not null default 0 check (discount_amount >= 0),
  tax_amount bigint not null default 0 check (tax_amount >= 0),
  total bigint not null default 0 check (total >= 0),
  amount_paid bigint not null default 0 check (amount_paid >= 0),
  notes text not null default '',
  client_snapshot jsonb,
  sent_at timestamptz,
  paid_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (due_date >= issue_date)
);

create unique index invoices_org_number_unique
  on public.invoices (organization_id, number)
  where status <> 'draft';

create index invoices_org_status_idx on public.invoices (organization_id, status, issue_date desc);
create index clients_org_idx on public.clients (organization_id, name);

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  position integer not null default 0,
  description text not null,
  quantity numeric(12,2) not null check (quantity > 0),
  unit_price bigint not null check (unit_price >= 0),
  tax_rate numeric(5,2) not null default 18.00 check (tax_rate >= 0 and tax_rate <= 100),
  line_total bigint not null default 0 check (line_total >= 0)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount bigint not null check (amount > 0),
  paid_on date not null default current_date,
  method text not null check (method in ('wave', 'orange_money', 'mtn_momo', 'bank_transfer', 'cash', 'other')),
  reference text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Derived view (overdue is computed, never stored)
-- ---------------------------------------------------------------------------

create or replace view public.invoices_view with (security_invoker = true) as
select
  i.*,
  case
    when i.status = 'sent' and i.due_date < current_date and i.amount_paid < i.total then 'overdue'
    else i.status
  end as display_status,
  case
    when i.status = 'sent' then greatest(0, i.total - i.amount_paid)
    else 0
  end as outstanding_amount
from public.invoices i;

-- ---------------------------------------------------------------------------
-- 3. Atomic numbering & payment sync functions
-- ---------------------------------------------------------------------------

create or replace function public.next_invoice_number(p_org_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prefix text;
  v_seq integer;
begin
  update public.organizations
     set next_invoice_number = next_invoice_number + 1
   where id = p_org_id
  returning invoice_prefix, next_invoice_number - 1
    into v_prefix, v_seq;

  return v_prefix || '-' || extract(year from current_date)::int || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

create or replace function public.sync_invoice_amount_paid()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invoice_id uuid := coalesce(new.invoice_id, old.invoice_id);
  v_paid bigint;
begin
  select coalesce(sum(amount), 0) into v_paid
    from public.payments
   where invoice_id = v_invoice_id;

  update public.invoices
     set amount_paid = v_paid,
         status = case when status = 'sent' and v_paid >= total and total > 0 then 'paid' else status end,
         paid_at = case when status = 'sent' and v_paid >= total and total > 0 then now() else paid_at end,
         updated_at = now()
   where id = v_invoice_id;

  return null;
end;
$$;

create trigger trg_payments_sync
  after insert or update or delete on public.payments
  for each row execute function public.sync_invoice_amount_paid();

-- Profile auto-creation on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 4. Row Level Security (multi-tenant isolation)
-- ---------------------------------------------------------------------------

create or replace function public.is_org_member(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.organization_members m
     where m.organization_id = p_org_id
       and m.user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.clients enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;

create policy "profiles_self" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "orgs_member_access" on public.organizations
  for all using (public.is_org_member(id)) with check (public.is_org_member(id));

create policy "org_members_self" on public.organization_members
  for select using (user_id = auth.uid() or public.is_org_member(organization_id));

create policy "clients_member_access" on public.clients
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "invoices_member_access" on public.invoices
  for all using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy "invoice_items_member_access" on public.invoice_items
  for all using (
    exists (select 1 from public.invoices i where i.id = invoice_id and public.is_org_member(i.organization_id))
  )
  with check (
    exists (select 1 from public.invoices i where i.id = invoice_id and public.is_org_member(i.organization_id))
  );

create policy "payments_member_access" on public.payments
  for all using (
    exists (select 1 from public.invoices i where i.id = invoice_id and public.is_org_member(i.organization_id))
  )
  with check (
    exists (select 1 from public.invoices i where i.id = invoice_id and public.is_org_member(i.organization_id))
  );
