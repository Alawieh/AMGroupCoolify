import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  const supabase = createSupabaseAdminClient();
  const [categoriesResult, productsResult, bannersResult] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("*, categories(id, name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("homepage_banners")
      .select("*, products(id, title, slug)")
      .order("sort_order", { ascending: true })
      .limit(10),
  ]);

  if (categoriesResult.error) {
    return Response.json({ error: categoriesResult.error.message }, { status: 500 });
  }

  if (productsResult.error) {
    return Response.json({ error: productsResult.error.message }, { status: 500 });
  }

  if (bannersResult.error) {
    return Response.json({ error: bannersResult.error.message }, { status: 500 });
  }

  return Response.json({
    categories: categoriesResult.data,
    products: productsResult.data,
    banners: bannersResult.data,
  });
}
