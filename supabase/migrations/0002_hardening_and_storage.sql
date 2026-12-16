-- Performance indexes on foreign keys
create index if not exists org_members_user_id_idx on public.organization_members (user_id);
create index if not exists invoices_client_id_idx on public.invoices (client_id);
create index if not exists invoice_items_invoice_id_pos_idx on public.invoice_items (invoice_id, position);
create index if not exists payments_invoice_id_idx on public.payments (invoice_id);

-- Harden next_invoice_number: verify caller is a member of p_org_id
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
  if auth.uid() is null or not public.is_org_member(p_org_id) then
    raise exception 'Forbidden';
  end if;

  update public.organizations
     set next_invoice_number = next_invoice_number + 1
   where id = p_org_id
  returning invoice_prefix, next_invoice_number - 1
    into v_prefix, v_seq;

  if v_prefix is null then
    raise exception 'Organization not found';
  end if;

  return v_prefix || '-' || extract(year from current_date)::int || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

-- Atomic organization creation for authenticated users (onboarding / first login)
create or replace function public.create_organization_for_user(
  p_name text,
  p_legal_name text default '',
  p_email text default '',
  p_phone text default '',
  p_city text default '',
  p_country text default 'Sénégal',
  p_currency text default 'XOF',
  p_invoice_prefix text default 'FAC'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_org_id uuid;
  v_existing_org_id uuid;
begin
  if v_uid is null then
    raise exception 'Unauthorized';
  end if;

  select organization_id into v_existing_org_id
    from public.organization_members
   where user_id = v_uid
   limit 1;

  if v_existing_org_id is not null then
    return v_existing_org_id;
  end if;

  insert into public.organizations (
    name,
    legal_name,
    email,
    phone,
    city,
    country,
    currency,
    invoice_prefix
  )
  values (
    coalesce(nullif(trim(p_name), ''), 'Mon Entreprise'),
    coalesce(trim(p_legal_name), ''),
    coalesce(trim(p_email), ''),
    coalesce(trim(p_phone), ''),
    coalesce(trim(p_city), ''),
    coalesce(nullif(trim(p_country), ''), 'Sénégal'),
    case when p_currency in ('XOF', 'XAF') then p_currency else 'XOF' end,
    coalesce(nullif(upper(trim(p_invoice_prefix)), ''), 'FAC')
  )
  returning id into v_org_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (v_org_id, v_uid, 'owner');

  return v_org_id;
end;
$$;

-- Restrict execute on SECURITY DEFINER RPCs to authenticated users
revoke all on function public.next_invoice_number(uuid) from public;
grant execute on function public.next_invoice_number(uuid) to authenticated;

revoke all on function public.create_organization_for_user(text, text, text, text, text, text, text, text) from public;
grant execute on function public.create_organization_for_user(text, text, text, text, text, text, text, text) to authenticated;

-- Storage bucket for company logos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'logos',
  'logos',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies for logos (SELECT + INSERT + UPDATE + DELETE for upsert support)
create policy "logos_public_read" on storage.objects
  for select
  using (bucket_id = 'logos');

create policy "logos_org_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

create policy "logos_org_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

create policy "logos_org_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );
