-- Add document_type (invoice | receipt | proforma) to invoices
alter table public.invoices
  add column if not exists document_type text not null default 'invoice'
  check (document_type in ('invoice', 'receipt', 'proforma'));

-- Recreate derived view so document_type is included
drop view if exists public.invoices_view;

create view public.invoices_view with (security_invoker = true) as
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

-- Replace next_invoice_number to support document type prefixes (FAC / REC / PRO)
drop function if exists public.next_invoice_number(uuid);

create or replace function public.next_invoice_number(
  p_org_id uuid,
  p_document_type text default 'invoice'
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_prefix text;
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
    into v_org_prefix, v_seq;

  if v_org_prefix is null then
    raise exception 'Organization not found';
  end if;

  v_prefix := case p_document_type
    when 'receipt' then 'REC'
    when 'proforma' then 'PRO'
    else v_org_prefix
  end;

  return v_prefix || '-' || extract(year from current_date)::int || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

revoke all on function public.next_invoice_number(uuid, text) from public;
grant execute on function public.next_invoice_number(uuid, text) to authenticated;
