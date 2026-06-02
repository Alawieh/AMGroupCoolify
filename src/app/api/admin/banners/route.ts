import { requireAdmin } from "@/lib/admin-auth";
import { revalidateCatalogPages } from "@/lib/revalidate-catalog";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const MAX_HOMEPAGE_BANNERS = 10;

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  const payload = await request.json();
  const title = String(payload.title || "").trim();

  if (!title) {
    return Response.json({ error: "Banner title is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const variant = payload.variant === "secondary" ? "secondary" : "primary";
  const productId = cleanOptionalText(payload.product_id);

  if (!productId) {
    return Response.json({ error: "Choose a product for this banner." }, { status: 400 });
  }

  const { count, error: countError } = await supabase
    .from("homepage_banners")
    .select("id", { count: "exact", head: true });

  if (countError) {
    return Response.json({ error: countError.message }, { status: 500 });
  }

  if ((count || 0) >= MAX_HOMEPAGE_BANNERS) {
    return Response.json(
      { error: "Homepage can have up to 10 banners. Delete one before adding another." },
      { status: 400 }
    );
  }

  if (variant === "secondary") {
    const { count: promoCount, error: promoCountError } = await supabase
      .from("homepage_banners")
      .select("id", { count: "exact", head: true })
      .eq("variant", "secondary");

    if (promoCountError) {
      return Response.json({ error: promoCountError.message }, { status: 500 });
    }

    if ((promoCount || 0) >= 2) {
      return Response.json(
        { error: "Homepage can show up to 2 promo cards." },
        { status: 400 }
      );
    }
  }

  const { data, error } = await supabase
    .from("homepage_banners")
    .insert(toBannerPayload(payload))
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateCatalogPages();

  return Response.json({ banner: data });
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
