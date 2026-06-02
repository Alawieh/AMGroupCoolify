import { requireAdmin } from "@/lib/admin-auth";
import { revalidateCatalogPages } from "@/lib/revalidate-catalog";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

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
  const variant = payload.variant === "secondary" ? "secondary" : "primary";
  const productId = cleanOptionalText(payload.product_id);

  if (!title) {
    return Response.json({ error: "Banner title is required." }, { status: 400 });
  }

  if (!productId) {
    return Response.json({ error: "Choose a product for this banner." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: existingBanner, error: existingError } = await supabase
    .from("homepage_banners")
    .select("variant")
    .eq("id", id)
    .single();

  if (existingError) {
    return Response.json({ error: existingError.message }, { status: 500 });
  }

  if (variant === "secondary") {
    const { count, error: countError } = await supabase
      .from("homepage_banners")
      .select("id", { count: "exact", head: true })
      .eq("variant", "secondary")
      .neq("id", id);

    if (countError) {
      return Response.json({ error: countError.message }, { status: 500 });
    }

    if ((count || 0) >= 2) {
      return Response.json(
        { error: "Homepage can show up to 2 promo cards." },
        { status: 400 }
      );
    }
  }

  if (existingBanner.variant === "secondary" && variant !== "secondary") {
    const { count, error: countError } = await supabase
      .from("homepage_banners")
      .select("id", { count: "exact", head: true })
      .eq("variant", "secondary");

    if (countError) {
      return Response.json({ error: countError.message }, { status: 500 });
    }

    if ((count || 0) <= 2) {
      return Response.json(
        { error: "Exactly 2 promo cards are required. Add another promo card before changing this one." },
        { status: 400 }
      );
    }
  }

  const { data, error } = await supabase
    .from("homepage_banners")
    .update(toBannerPayload(payload))
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ banner: data });
}

export async function DELETE(_: Request, context: RouteContext) {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  const { id } = await context.params;
  const supabase = createSupabaseAdminClient();
  const { data: banner, error: bannerError } = await supabase
    .from("homepage_banners")
    .select("variant")
    .eq("id", id)
    .single();

  if (bannerError) {
    return Response.json({ error: bannerError.message }, { status: 500 });
  }

  if (banner.variant === "secondary") {
    const { count, error: countError } = await supabase
      .from("homepage_banners")
      .select("id", { count: "exact", head: true })
      .eq("variant", "secondary");

    if (countError) {
      return Response.json({ error: countError.message }, { status: 500 });
    }

    if ((count || 0) <= 2) {
      return Response.json(
        { error: "Exactly 2 promo cards are required. Promo cards cannot be deleted below 2." },
        { status: 400 }
      );
    }
  }

  const { error } = await supabase.from("homepage_banners").delete().eq("id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ deleted: true });
}

function toBannerPayload(payload: Record<string, unknown>) {
  return {
    title: String(payload.title || "").trim(),
    subtitle: cleanOptionalText(payload.subtitle),
    eyebrow: cleanOptionalText(payload.eyebrow),
    description: cleanOptionalText(payload.description),
    button_label: cleanOptionalText(payload.button_label),
    button_url: cleanOptionalText(payload.button_url),
    product_id: cleanOptionalText(payload.product_id),
    image_url: cleanOptionalText(payload.image_url),
    price: toOptionalNumber(payload.price),
    compare_at_price: toOptionalNumber(payload.compare_at_price),
    variant: payload.variant === "secondary" ? "secondary" : "primary",
    sort_order: Number(payload.sort_order) || 0,
    status: payload.variant === "secondary" ? "Published" : payload.status === "Draft" ? "Draft" : "Published",
  };
}

function cleanOptionalText(value: unknown) {
  const text = String(value || "").trim();
  return text || null;
}

function toOptionalNumber(value: unknown) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
