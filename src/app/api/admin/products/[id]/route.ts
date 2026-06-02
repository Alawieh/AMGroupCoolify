import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSlug } from "@/utils/slug";
import { revalidateCatalogPages } from "@/lib/revalidate-catalog";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  const { id } = await context.params;
  const payload = await request.json();
  const title = String(payload.title || "").trim();

  if (!title) {
    return Response.json({ error: "Product title is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("products")
    .update({
      title,
      slug: createSlug(payload.slug || title),
      category_id: payload.category_id || null,
      price: Number(payload.price) || 0,
      discounted_price: Number(payload.discounted_price) || 0,
      image_urls: payload.image_urls || [],
      status: payload.status === "Draft" ? "Draft" : "Published",
      is_out_of_stock: Boolean(payload.is_out_of_stock),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ product: data });
}

export async function DELETE(_: Request, context: RouteContext) {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  const { id } = await context.params;
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ deleted: true });
}
