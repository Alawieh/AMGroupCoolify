grant usage on schema public to anon, authenticated;
grant select on public.categories to anon, authenticated;
grant select on public.products to anon, authenticated;

grant insert, update, delete on public.categories to authenticated;
grant insert, update, delete on public.products to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
