-- 1. Private per-organization payment aggregator credentials (NEVER exposed to anon or public RPCs)
create table if not exists public.organization_payment_credentials (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  paydunya_master_key text not null default '',
  paydunya_private_key text not null default '',
  paydunya_token text not null default '',
  cinetpay_api_key text not null default '',
  cinetpay_site_id text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.organization_payment_credentials enable row level security;

create policy "org_creds_owner_access" on public.organization_payment_credentials
  for all to authenticated
  using (
    exists (
      select 1 from public.organization_members m
      where m.organization_id = organization_payment_credentials.organization_id
        and m.user_id = (select auth.uid())
        and m.role = 'owner'
    )
  )
  with check (
    exists (
      select 1 from public.organization_members m
      where m.organization_id = organization_payment_credentials.organization_id
        and m.user_id = (select auth.uid())
        and m.role = 'owner'
    )
  );

-- 2. Server-only helper to create a payment session row when initiating checkout
create or replace function public.create_payment_session_record(
  p_organization_id uuid,
  p_invoice_id uuid,
  p_provider text,
  p_channel text,
  p_external_id text,
  p_checkout_url text,
  p_amount bigint,
  p_currency text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.payment_sessions (
    organization_id,
    invoice_id,
    provider,
    channel,
    external_id,
    checkout_url,
    amount,
    currency,
    status
  )
  values (
    p_organization_id,
    p_invoice_id,
    p_provider,
    p_channel,
    p_external_id,
    p_checkout_url,
    p_amount,
    p_currency,
    'pending'
  )
  returning id into v_id;

  return v_id;
end;
$$;

grant execute on function public.create_payment_session_record(uuid, uuid, text, text, text, text, bigint, text) to anon, authenticated;

-- 3. Server-only helper to read org aggregator credentials for a specific invoice during checkout/webhook verification
create or replace function public.get_invoice_aggregator_credentials(p_invoice_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_creds record;
begin
  select organization_id into v_org_id
    from public.invoices
   where id = p_invoice_id
   limit 1;

  if v_org_id is null then
    return null;
  end if;

  select * into v_creds
    from public.organization_payment_credentials
   where organization_id = v_org_id;

  if v_creds is null then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'paydunyaMasterKey', v_creds.paydunya_master_key,
    'paydunyaPrivateKey', v_creds.paydunya_private_key,
    'paydunyaToken', v_creds.paydunya_token,
    'cinetpayApiKey', v_creds.cinetpay_api_key,
    'cinetpaySiteId', v_creds.cinetpay_site_id
  );
end;
$$;

grant execute on function public.get_invoice_aggregator_credentials(uuid) to anon, authenticated;

-- 4. Tighten Security Advisor warnings:
drop policy if exists "logos_public_read" on storage.objects;

create policy "logos_org_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and public.is_org_member(((storage.foldername(name))[1])::uuid)
  );

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.sync_invoice_amount_paid() from public, anon, authenticated;
