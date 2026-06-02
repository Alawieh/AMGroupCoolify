insert into public.categories (name, slug, image_url, sort_order, status)
values
  ('Televisions', 'televisions', '/images/categories/categories-01.png', 1, 'Published'),
  ('Laptop & PC', 'laptop-pc', '/images/categories/categories-02.png', 2, 'Published'),
  ('Mobile & Tablets', 'mobile-tablets', '/images/categories/categories-03.png', 3, 'Published'),
  ('Games & Videos', 'games-videos', '/images/categories/categories-04.png', 4, 'Published'),
  ('Home Appliances', 'home-appliances', '/images/categories/categories-05.png', 5, 'Published'),
  ('Health & Sports', 'health-sports', '/images/categories/categories-06.png', 6, 'Published'),
  ('Watches', 'watches', '/images/categories/categories-07.png', 7, 'Published')
on conflict (slug) do update
set
  name = excluded.name,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order,
  status = excluded.status;

insert into public.products (
  title,
  slug,
  category_id,
  price,
  discounted_price,
  image_urls,
  status,
  is_out_of_stock
)
values
  (
    'Havit HV-G69 USB Gamepad',
    'havit-hv-g69-usb-gamepad',
    (select id from public.categories where slug = 'games-videos'),
    59.00,
    29.00,
    array['/images/products/product-1-sm-1.png', '/images/products/product-1-bg-1.png'],
    'Published',
    false
  ),
  (
    'iPhone 14 Plus , 6/128GB',
    'iphone-14-plus-6-128gb',
    (select id from public.categories where slug = 'mobile-tablets'),
    899.00,
    99.00,
    array['/images/products/product-2-sm-1.png', '/images/products/product-2-bg-1.png'],
    'Published',
    false
  ),
  (
    'Apple iMac M1 24-inch 2021',
    'apple-imac-m1-24-inch-2021',
    (select id from public.categories where slug = 'televisions'),
    59.00,
    29.00,
    array['/images/products/product-3-sm-1.png', '/images/products/product-3-bg-1.png'],
    'Published',
    false
  ),
  (
    'MacBook Air M1 chip, 8/256GB',
    'macbook-air-m1-chip-8-256gb',
    (select id from public.categories where slug = 'laptop-pc'),
    59.00,
    29.00,
    array['/images/products/product-4-sm-1.png', '/images/products/product-4-bg-1.png'],
    'Published',
    false
  ),
  (
    'Apple Watch Ultra',
    'apple-watch-ultra',
    (select id from public.categories where slug = 'watches'),
    99.00,
    29.00,
    array['/images/products/product-5-sm-1.png', '/images/products/product-5-bg-1.png'],
    'Published',
    false
  ),
  (
    'Logitech MX Master 3 Mouse',
    'logitech-mx-master-3-mouse',
    (select id from public.categories where slug = 'laptop-pc'),
    59.00,
    29.00,
    array['/images/products/product-6-sm-1.png', '/images/products/product-6-bg-1.png'],
    'Published',
    false
  ),
  (
    'Apple iPad Air 5th Gen - 64GB',
    'apple-ipad-air-5th-gen-64gb',
    (select id from public.categories where slug = 'mobile-tablets'),
    59.00,
    29.00,
    array['/images/products/product-7-sm-1.png', '/images/products/product-7-bg-1.png'],
    'Published',
    false
  ),
  (
    'Asus RT Dual Band Router',
    'asus-rt-dual-band-router',
    (select id from public.categories where slug = 'home-appliances'),
    59.00,
    29.00,
    array['/images/products/product-8-sm-1.png', '/images/products/product-8-bg-1.png'],
    'Published',
    false
  )
on conflict (slug) do update
set
  title = excluded.title,
  category_id = excluded.category_id,
  price = excluded.price,
  discounted_price = excluded.discounted_price,
  image_urls = excluded.image_urls,
  status = excluded.status,
  is_out_of_stock = excluded.is_out_of_stock;
