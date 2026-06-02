import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSlug } from "@/utils/slug";
import { revalidateCatalogPages } from "@/lib/revalidate-catalog";

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  const payload = await request.json();
  const title = String(payload.title || "").trim();

  if (!title) {
    return Response.json({ error: "Product title is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      title,
      slug: createSlug(payload.slug || title),
      category_id: payload.category_id || null,
      price: Number(payload.price) || 0,
      discounted_price: Number(payload.discounted_price) || 0,
      image_urls: payload.image_urls || [],
      status: payload.status === "Draft" ? "Draft" : "Published",
      is_out_of_stock: Boolean(payload.is_out_of_stock),
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ product: data });
}
