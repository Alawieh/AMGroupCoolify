alter table public.homepage_banners
add column if not exists product_id uuid references public.products(id) on delete set null;

create index if not exists homepage_banners_product_id_idx
on public.homepage_banners(product_id);
