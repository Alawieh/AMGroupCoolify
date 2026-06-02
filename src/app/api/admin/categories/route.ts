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
  const name = String(payload.name || "").trim();

  if (!name) {
    return Response.json({ error: "Category name is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("categories")
    .insert({
      name,
      slug: createSlug(payload.slug || name),
      image_url: payload.image_url || null,
      sort_order: Number(payload.sort_order) || 0,
      status: payload.status === "Draft" ? "Draft" : "Published",
    })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ category: data });
}
