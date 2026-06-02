create table if not exists public.homepage_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  eyebrow text,
  description text,
  button_label text,
  button_url text,
  image_url text,
  price numeric(10, 2),
  compare_at_price numeric(10, 2),
  variant text not null default 'primary' check (variant in ('primary', 'secondary')),
  sort_order integer not null default 0,
  status text not null default 'Published' check (status in ('Published', 'Draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.homepage_banners enable row level security;

drop policy if exists "Published homepage banners are public" on public.homepage_banners;
create policy "Published homepage banners are public"
on public.homepage_banners
for select
using (status = 'Published');

drop policy if exists "Admins manage homepage banners" on public.homepage_banners;
create policy "Admins manage homepage banners"
on public.homepage_banners
for all
using (public.is_admin())
with check (public.is_admin());

grant select on public.homepage_banners to anon, authenticated;
grant select, insert, update, delete on public.homepage_banners to service_role;

create trigger set_homepage_banners_updated_at
before update on public.homepage_banners
for each row
execute function public.set_updated_at();

insert into public.homepage_banners (
  title,
  subtitle,
  eyebrow,
  description,
  button_label,
  button_url,
  image_url,
  variant,
  sort_order,
  status
)
values (
  'True Wireless Noise Cancelling Headphone',
  'Sale Off',
  '30%',
  'Premium wireless sound with quick WhatsApp ordering.',
  'Shop Now',
  '/shop-with-sidebar',
  '/images/hero/hero-01.png',
  'primary',
  1,
  'Published'
)
on conflict do nothing;

insert into public.homepage_banners (
  title,
  eyebrow,
  image_url,
  price,
  compare_at_price,
  variant,
  sort_order,
  status
)
values
  (
    'iPhone 14 Plus & 14 Pro Max',
    'limited time offer',
    '/images/hero/hero-02.png',
    699,
    999,
    'secondary',
    2,
    'Published'
  ),
  (
    'Wireless Headphone',
    'limited time offer',
    '/images/hero/hero-01.png',
    699,
    999,
    'secondary',
    3,
    'Published'
  )
on conflict do nothing;
