-- 1. Expand payments.method to include moov_money (Mobicash) and card (Visa/Mastercard)
alter table public.payments drop constraint if exists payments_method_check;
alter table public.payments
  add constraint payments_method_check
  check (method in ('wave', 'orange_money', 'moov_money', 'mtn_momo', 'card', 'bank_transfer', 'cash', 'other'));

-- 2. Track online checkout sessions (PayDunya / CinetPay)
create table if not exists public.payment_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  provider text not null check (provider in ('paydunya', 'cinetpay')),
  channel text not null check (channel in ('orange_money', 'wave', 'moov_money', 'card', 'all')),
  external_id text not null,
  checkout_url text,
  amount bigint not null check (amount > 0),
  currency text not null default 'XOF' check (currency in ('XOF', 'XAF')),
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payment_sessions_invoice_idx on public.payment_sessions (invoice_id);
create index if not exists payment_sessions_external_idx on public.payment_sessions (provider, external_id);

alter table public.payment_sessions enable row level security;

create policy "payment_sessions_member_access" on public.payment_sessions
  for all to authenticated
  using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

-- 3. Safe public read RPC for /pay/[id] (never exposes private keys or other invoices)
create or replace function public.get_public_invoice_for_payment(p_invoice_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv record;
  v_org record;
  v_client record;
  v_items jsonb;
begin
  select * into v_inv
    from public.invoices
   where id = p_invoice_id
   limit 1;

  if v_inv is null then
    return null;
  end if;

  select id, name, legal_name, email, phone, city, country, logo_path, currency, payment_details, updated_at
    into v_org
    from public.organizations
   where id = v_inv.organization_id;

  if v_inv.client_id is not null then
    select name, email, phone, city, country
      into v_client
      from public.clients
     where id = v_inv.client_id;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'description', description,
        'quantity', quantity,
        'unitPrice', unit_price,
        'taxRate', tax_rate,
        'lineTotal', line_total
      )
      order by position asc
    ),
    '[]'::jsonb
  )
    into v_items
    from public.invoice_items
   where invoice_id = v_inv.id;

  return jsonb_build_object(
    'invoice', jsonb_build_object(
      'id', v_inv.id,
      'documentType', coalesce(v_inv.document_type, 'invoice'),
      'number', v_inv.number,
      'status', v_inv.status,
      'issueDate', v_inv.issue_date,
      'dueDate', v_inv.due_date,
      'currency', v_inv.currency,
      'subtotal', v_inv.subtotal,
      'discountAmount', v_inv.discount_amount,
      'taxAmount', v_inv.tax_amount,
      'total', v_inv.total,
      'amountPaid', v_inv.amount_paid,
      'outstanding', greatest(0, v_inv.total - v_inv.amount_paid),
      'notes', v_inv.notes
    ),
    'organization', jsonb_build_object(
      'id', v_org.id,
      'name', v_org.name,
      'legalName', v_org.legal_name,
      'email', v_org.email,
      'phone', v_org.phone,
      'city', v_org.city,
      'country', v_org.country,
      'logoPath', v_org.logo_path,
      'updatedAt', v_org.updated_at,
      'paymentDetails', coalesce(v_org.payment_details, '{}'::jsonb)
    ),
    'client', case when v_client is not null then jsonb_build_object(
      'name', v_client.name,
      'email', v_client.email,
      'phone', v_client.phone,
      'city', v_client.city,
      'country', v_client.country
    ) else null end,
    'items', v_items
  );
end;
$$;

grant execute on function public.get_public_invoice_for_payment(uuid) to anon, authenticated;

-- 4. Record an online payment from a verified aggregator session (PayDunya / CinetPay / sandbox)
create or replace function public.complete_online_payment(
  p_invoice_id uuid,
  p_provider text,
  p_channel text,
  p_amount bigint,
  p_reference text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv record;
  v_method text;
begin
  select * into v_inv
    from public.invoices
   where id = p_invoice_id
   limit 1;

  if v_inv is null then
    raise exception 'Invoice not found';
  end if;

  if v_inv.status = 'cancelled' then
    raise exception 'Invoice is cancelled';
  end if;

  if p_amount <= 0 then
    raise exception 'Invalid amount';
  end if;

  if exists (
    select 1 from public.payments
     where invoice_id = p_invoice_id
       and reference = p_reference
  ) then
    return jsonb_build_object('ok', true, 'duplicate', true);
  end if;

  v_method := case p_channel
    when 'orange_money' then 'orange_money'
    when 'wave' then 'wave'
    when 'moov_money' then 'moov_money'
    when 'card' then 'card'
    else 'other'
  end;

  if v_inv.status = 'draft' then
    update public.invoices
       set status = 'sent',
           sent_at = coalesce(sent_at, now()),
           updated_at = now()
     where id = p_invoice_id;
  end if;

  insert into public.payments (invoice_id, amount, paid_on, method, reference)
  values (p_invoice_id, p_amount, current_date, v_method, p_reference);

  update public.payment_sessions
     set status = 'completed',
         updated_at = now()
   where invoice_id = p_invoice_id
     and provider = p_provider
     and external_id = p_reference;

  return jsonb_build_object('ok', true, 'duplicate', false);
end;
$$;

grant execute on function public.complete_online_payment(uuid, text, text, bigint, text) to anon, authenticated;
