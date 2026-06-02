grant usage on schema public to service_role;
grant all privileges on public.categories to service_role;
grant all privileges on public.products to service_role;
grant execute on function public.is_admin() to service_role;

grant usage on schema storage to service_role;
grant all privileges on storage.objects to service_role;
grant all privileges on storage.buckets to service_role;
