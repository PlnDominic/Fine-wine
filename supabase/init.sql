-- Camp's Inputs database setup.
-- Run the whole file in the Supabase SQL Editor. It is safe to run again:
-- it never drops a table or deletes a row. It also upgrades a database
-- created with the earlier version of this file.

begin;

-- Stop if this Supabase project belongs to another app
do $$
begin
  if to_regclass('public.clients') is not null and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'clients' and column_name = 'created_by'
  ) then
    raise exception 'public.clients already exists and is not from this app. Use a separate Supabase project.';
  end if;
end $$;

-- Tables
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  address text,
  notes text,
  balance decimal(10,2) default 0,
  created_by uuid not null references auth.users,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wines (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  variety text,
  vintage int,
  price decimal(10,2) not null default 0,
  stock_quantity int not null default 0,
  created_by uuid not null references auth.users,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients,
  sale_date date not null default current_date,
  payment_type text,
  total_amount decimal(10,2) not null,
  status text not null default 'pending',
  invoice_url text,
  created_by uuid not null references auth.users,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales on delete cascade,
  wine_id uuid not null references public.wines,
  quantity int not null,
  unit_price decimal(10,2) not null,
  total_price decimal(10,2) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid references public.sales on delete set null,
  amount decimal(10,2) not null,
  payment_method text not null,
  payment_date date not null default current_date,
  reference text,
  receipt_url text,
  client_id uuid references public.clients on delete set null,
  created_by uuid not null references auth.users,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null,
  size bigint not null default 0,
  status text not null default 'active',
  file_path text not null,
  client_id uuid references public.clients on delete set null,
  sale_id uuid references public.sales on delete set null,
  related_id uuid,
  related_type text,
  document_date date,
  notes text,
  created_by uuid not null references auth.users,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrades for databases made with the earlier script
alter table public.clients add column if not exists notes text;
alter table public.wines alter column price set default 0;
alter table public.sales add column if not exists sale_date date not null default current_date;
alter table public.sales add column if not exists payment_type text;
alter table public.payments add column if not exists payment_date date not null default current_date;
alter table public.payments add column if not exists reference text;
alter table public.payments alter column sale_id drop not null;
alter table public.payments add column if not exists client_id uuid references public.clients on delete set null;
alter table public.documents add column if not exists document_date date;
alter table public.documents add column if not exists notes text;
alter table public.documents add column if not exists folder text;
alter table public.documents add column if not exists size bigint not null default 0;
alter table public.documents add column if not exists status text not null default 'active';
alter table public.documents add column if not exists file_path text;
alter table public.documents add column if not exists client_id uuid references public.clients on delete set null;
alter table public.documents add column if not exists sale_id uuid references public.sales on delete set null;
alter table public.documents add column if not exists updated_at timestamptz not null default now();

do $$
begin
  -- The earlier documents table required a "url" column that the app never sends
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'documents' and column_name = 'url'
  ) then
    alter table public.documents alter column url drop not null;
    update public.documents set file_path = url where file_path is null;
  end if;
end $$;

alter table public.sale_items drop constraint if exists sale_items_sale_id_fkey;
alter table public.sale_items add constraint sale_items_sale_id_fkey
  foreign key (sale_id) references public.sales on delete cascade;
alter table public.payments drop constraint if exists payments_sale_id_fkey;
alter table public.payments add constraint payments_sale_id_fkey
  foreign key (sale_id) references public.sales on delete set null;

-- A payment on a sale always belongs to that sale's client
update public.payments p set client_id = s.client_id
from public.sales s where s.id = p.sale_id and p.client_id is distinct from s.client_id;

create or replace function public.set_payment_client()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.sale_id is not null then
    select s.client_id into new.client_id from public.sales s where s.id = new.sale_id;
  end if;
  return new;
end $$;
drop trigger if exists set_payment_client on public.payments;
create trigger set_payment_client before insert or update on public.payments
  for each row execute function public.set_payment_client();

create or replace function public.move_sale_payments()
returns trigger language plpgsql set search_path = '' as $$
begin
  update public.payments set client_id = new.client_id where sale_id = new.id;
  return new;
end $$;
drop trigger if exists move_sale_payments on public.sales;
create trigger move_sale_payments after update of client_id on public.sales
  for each row execute function public.move_sale_payments();

-- Row Level Security: each signed-in user sees and changes only their own records
alter table public.clients enable row level security;
alter table public.wines enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.payments enable row level security;
alter table public.documents enable row level security;

-- Remove every earlier policy on these tables, so none of them stays in force
do $$
declare p record;
begin
  for p in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('clients', 'wines', 'sales', 'sale_items', 'payments', 'documents')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

create policy "Own clients" on public.clients for all to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

-- The product list is shared by all signed-in users
create policy "View wines" on public.wines for select to authenticated
  using (true);
create policy "Create wines" on public.wines for insert to authenticated
  with check (created_by = auth.uid());
create policy "Update own wines" on public.wines for update to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

create policy "Own sales" on public.sales for all to authenticated
  using (created_by = auth.uid())
  with check (
    created_by = auth.uid()
    and exists (select 1 from public.clients c where c.id = client_id and c.created_by = auth.uid())
  );

create policy "Items of own sales" on public.sale_items for all to authenticated
  using (exists (select 1 from public.sales s where s.id = sale_id and s.created_by = auth.uid()))
  with check (exists (select 1 from public.sales s where s.id = sale_id and s.created_by = auth.uid()));

create policy "Own payments" on public.payments for all to authenticated
  using (created_by = auth.uid())
  with check (
    created_by = auth.uid()
    and (client_id is null
      or exists (select 1 from public.clients c where c.id = client_id and c.created_by = auth.uid()))
    and (sale_id is null
      or exists (select 1 from public.sales s where s.id = sale_id and s.created_by = auth.uid()))
  );

create policy "Own documents" on public.documents for all to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

-- Private file bucket for invoices and client documents
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do update set public = false;

-- Earlier scripts let any signed-in user read, change and delete every file
drop policy if exists "Allow authenticated users to upload documents" on storage.objects;
drop policy if exists "Allow authenticated users to read documents" on storage.objects;
drop policy if exists "Allow authenticated users to update their documents" on storage.objects;
drop policy if exists "Allow authenticated users to delete their documents" on storage.objects;
drop policy if exists "Users can view their own documents" on storage.objects;
drop policy if exists "Users can upload documents" on storage.objects;
drop policy if exists "Users can update their documents" on storage.objects;
drop policy if exists "Users can delete their documents" on storage.objects;

drop policy if exists "Read own files" on storage.objects;
create policy "Read own files" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and owner_id = auth.uid()::text);
drop policy if exists "Upload own files" on storage.objects;
create policy "Upload own files" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and owner_id = auth.uid()::text);
drop policy if exists "Update own files" on storage.objects;
create policy "Update own files" on storage.objects for update to authenticated
  using (bucket_id = 'documents' and owner_id = auth.uid()::text)
  with check (bucket_id = 'documents' and owner_id = auth.uid()::text);
drop policy if exists "Delete own files" on storage.objects;
create policy "Delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and owner_id = auth.uid()::text);

-- Keep updated_at current
create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists update_clients_updated_at on public.clients;
create trigger update_clients_updated_at before update on public.clients
  for each row execute function public.update_updated_at_column();
drop trigger if exists update_wines_updated_at on public.wines;
create trigger update_wines_updated_at before update on public.wines
  for each row execute function public.update_updated_at_column();
drop trigger if exists update_sales_updated_at on public.sales;
create trigger update_sales_updated_at before update on public.sales
  for each row execute function public.update_updated_at_column();
drop trigger if exists update_documents_updated_at on public.documents;
create trigger update_documents_updated_at before update on public.documents
  for each row execute function public.update_updated_at_column();

-- Then run supabase/mfa.sql, which makes the database require the two-factor code

commit;
