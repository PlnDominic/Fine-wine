-- Drop existing policies first
drop policy if exists "Users can view their own profile" on profiles;
drop policy if exists "Users can update their own profile" on profiles;
drop policy if exists "Users can view clients they created" on clients;
drop policy if exists "Users can create clients" on clients;
drop policy if exists "Users can update clients they created" on clients;
drop policy if exists "Users can view all wines" on wines;
drop policy if exists "Users can create wines" on wines;
drop policy if exists "Users can update wines they created" on wines;
drop policy if exists "Users can view sales they created" on sales;
drop policy if exists "Users can create sales" on sales;
drop policy if exists "Users can update sales they created" on sales;
drop policy if exists "Users can view sale items for their sales" on sale_items;
drop policy if exists "Users can create sale items" on sale_items;
drop policy if exists "Users can view payments for their sales" on payments;
drop policy if exists "Users can create payments" on payments;
drop policy if exists "Users can view documents they created" on documents;
drop policy if exists "Users can create documents" on documents;
drop policy if exists "Users can view their own invoices" on storage.objects;
drop policy if exists "Users can upload their own invoices" on storage.objects;
drop policy if exists "Users can view their own receipts" on storage.objects;
drop policy if exists "Users can upload their own receipts" on storage.objects;

-- Drop existing tables in correct order (respecting foreign key constraints)
drop table if exists documents;
drop table if exists payments;
drop table if exists sale_items;
drop table if exists sales;
drop table if exists wines;
drop table if exists clients;
drop table if exists profiles;

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create tables
create table if not exists profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists clients (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  email text,
  phone text,
  address text,
  balance decimal(10,2) default 0,
  created_by uuid references auth.users not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists wines (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  variety text,
  vintage int,
  price decimal(10,2) not null,
  stock_quantity int not null default 0,
  created_by uuid references auth.users not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists sales (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references clients not null,
  total_amount decimal(10,2) not null,
  status text not null default 'pending',
  invoice_url text,
  created_by uuid references auth.users not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists sale_items (
  id uuid default uuid_generate_v4() primary key,
  sale_id uuid references sales not null,
  wine_id uuid references wines not null,
  quantity int not null,
  unit_price decimal(10,2) not null,
  total_price decimal(10,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists payments (
  id uuid default uuid_generate_v4() primary key,
  sale_id uuid references sales not null,
  amount decimal(10,2) not null,
  payment_method text not null,
  receipt_url text,
  created_by uuid references auth.users not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists documents (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  url text not null,
  type text not null,
  related_id uuid,
  related_type text,
  created_by uuid references auth.users not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;
alter table clients enable row level security;
alter table wines enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table payments enable row level security;
alter table documents enable row level security;

-- Create policies
create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

create policy "Users can view clients they created"
  on clients for select
  using (auth.uid() = created_by);

create policy "Users can create clients"
  on clients for insert
  with check (auth.uid() = created_by);

create policy "Users can update clients they created"
  on clients for update
  using (auth.uid() = created_by);

create policy "Users can view all wines"
  on wines for select
  using (true);

create policy "Users can create wines"
  on wines for insert
  with check (auth.uid() = created_by);

create policy "Users can update wines they created"
  on wines for update
  using (auth.uid() = created_by);

create policy "Users can view sales they created"
  on sales for select
  using (auth.uid() = created_by);

create policy "Users can create sales"
  on sales for insert
  with check (auth.uid() = created_by);

create policy "Users can update sales they created"
  on sales for update
  using (auth.uid() = created_by);

create policy "Users can view sale items for their sales"
  on sale_items for select
  using (exists (
    select 1 from sales
    where sales.id = sale_items.sale_id
    and sales.created_by = auth.uid()
  ));

create policy "Users can create sale items"
  on sale_items for insert
  with check (exists (
    select 1 from sales
    where sales.id = sale_items.sale_id
    and sales.created_by = auth.uid()
  ));

create policy "Users can view payments for their sales"
  on payments for select
  using (auth.uid() = created_by);

create policy "Users can create payments"
  on payments for insert
  with check (auth.uid() = created_by);

create policy "Users can view documents they created"
  on documents for select
  using (auth.uid() = created_by);

create policy "Users can create documents"
  on documents for insert
  with check (auth.uid() = created_by);

-- Create storage buckets if they don't exist
insert into storage.buckets (id, name, public)
select 'invoices', 'invoices', false
where not exists (select 1 from storage.buckets where id = 'invoices');

insert into storage.buckets (id, name, public)
select 'receipts', 'receipts', false
where not exists (select 1 from storage.buckets where id = 'receipts');

-- Create storage policies
create policy "Users can view their own invoices"
  on storage.objects for select
  using (
    bucket_id = 'invoices'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can upload their own invoices"
  on storage.objects for insert
  with check (
    bucket_id = 'invoices'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can view their own receipts"
  on storage.objects for select
  using (
    bucket_id = 'receipts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can upload their own receipts"
  on storage.objects for insert
  with check (
    bucket_id = 'receipts'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Create or replace the updated_at function
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Drop existing triggers
drop trigger if exists update_profiles_updated_at on profiles;
drop trigger if exists update_clients_updated_at on clients;
drop trigger if exists update_wines_updated_at on wines;
drop trigger if exists update_sales_updated_at on sales;

-- Create triggers
create trigger update_profiles_updated_at
  before update on profiles
  for each row
  execute function update_updated_at_column();

create trigger update_clients_updated_at
  before update on clients
  for each row
  execute function update_updated_at_column();

create trigger update_wines_updated_at
  before update on wines
  for each row
  execute function update_updated_at_column();

create trigger update_sales_updated_at
  before update on sales
  for each row
  execute function update_updated_at_column(); 