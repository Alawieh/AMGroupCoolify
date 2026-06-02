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
  const name = String(payload.name || "").trim();

  if (!name) {
    return Response.json({ error: "Category name is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("categories")
    .update({
      name,
      slug: createSlug(payload.slug || name),
      image_url: payload.image_url || null,
      sort_order: Number(payload.sort_order) || 0,
      status: payload.status === "Draft" ? "Draft" : "Published",
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ category: data });
}

export async function DELETE(_: Request, context: RouteContext) {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  const { id } = await context.params;
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ deleted: true });
}
