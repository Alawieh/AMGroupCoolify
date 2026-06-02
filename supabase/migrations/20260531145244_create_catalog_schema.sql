create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  status text not null default 'Published' check (status in ('Published', 'Draft')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  price numeric(10, 2) not null default 0 check (price >= 0),
  discounted_price numeric(10, 2) not null default 0 check (discounted_price >= 0),
  image_urls text[] not null default '{}',
  status text not null default 'Published' check (status in ('Published', 'Draft')),
  is_out_of_stock boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index categories_status_sort_order_idx
on public.categories (status, sort_order);

create index products_status_created_at_idx
on public.products (status, created_at desc);

create index products_category_id_idx
on public.products (category_id);

create trigger set_categories_updated_at
before update on public.categories
for each row
execute function public.set_updated_at();

create trigger set_products_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

alter table public.categories enable row level security;
alter table public.products enable row level security;

create policy "Published categories are public"
on public.categories
for select
to anon, authenticated
using (status = 'Published' or public.is_admin());

create policy "Admins manage categories"
on public.categories
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Published products are public"
on public.products
for select
to anon, authenticated
using (status = 'Published' or public.is_admin());

create policy "Admins manage products"
on public.products
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalog-images',
  'catalog-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Catalog images are public"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'catalog-images');

create policy "Admins upload catalog images"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'catalog-images' and public.is_admin());

create policy "Admins update catalog images"
on storage.objects
for update
to authenticated
using (bucket_id = 'catalog-images' and public.is_admin())
with check (bucket_id = 'catalog-images' and public.is_admin());

create policy "Admins delete catalog images"
on storage.objects
for delete
to authenticated
using (bucket_id = 'catalog-images' and public.is_admin());
