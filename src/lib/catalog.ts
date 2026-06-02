import { createSupabasePublicClient } from "@/lib/supabase/public";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { HomepageBanner } from "@/types/banner";

type ProductRow = {
  id: string;
  slug: string;
  title: string;
  category_id: string | null;
  price: number;
  discounted_price: number;
  image_urls: string[];
  is_out_of_stock: boolean;
  categories: {
    name: string;
  } | null;
};

type HomepageBannerRow = {
  id: string;
  title: string;
  subtitle: string | null;
  eyebrow: string | null;
  description: string | null;
  button_label: string | null;
  button_url: string | null;
  product_id: string | null;
  image_url: string | null;
  price: number | null;
  compare_at_price: number | null;
  variant: string;
  sort_order: number;
  products: {
    slug: string;
  } | null;
};

export async function getPublishedCatalog() {
  const supabase = createSupabasePublicClient();

  const [categoriesResult, productsResult, bannersResult] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("status", "Published")
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("*, categories(name)")
      .eq("status", "Published")
      .order("created_at", { ascending: false }),
    supabase
      .from("homepage_banners")
      .select("*, products(slug)")
      .eq("status", "Published")
      .order("sort_order", { ascending: true })
      .limit(10),
  ]);

  if (categoriesResult.error) {
    throw new Error(categoriesResult.error.message);
  }

  if (productsResult.error) {
    throw new Error(productsResult.error.message);
  }

  if (bannersResult.error) {
    throw new Error(bannersResult.error.message);
  }

  return {
    categories: categoriesResult.data.map(mapCategory),
    products: (productsResult.data as ProductRow[]).map(mapProduct),
    banners: (bannersResult.data as HomepageBannerRow[]).map(mapBanner),
  };
}

export async function getPublishedProductBySlug(slug: string) {
  const supabase = createSupabasePublicClient();

  const { data, error } = await supabase
    .from("products")
    .select("*, categories(name)")
    .eq("status", "Published")
    .eq("slug", slug)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }

    throw new Error(error.message);
  }

  return mapProduct(data as ProductRow);
}

function mapCategory(category: {
  id: string;
  name: string;
  image_url: string | null;
}): Category {
  return {
    id: category.id,
    title: category.name,
    img: category.image_url || "/images/categories/categories-01.png",
  };
}

function mapProduct(product: ProductRow): Product {
  const image = product.image_urls[0] || "/images/products/product-1-bg-1.png";
  const images = product.image_urls.length ? product.image_urls : [image];

  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    category: product.categories?.name || "Uncategorized",
    gender: "Unisex",
    sizes: ["M"],
    colors: ["blue"],
    reviews: 0,
    price: Number(product.price),
    discountedPrice: Number(product.discounted_price),
    isOutOfStock: product.is_out_of_stock,
    imgs: {
      thumbnails: images,
      previews: images,
    },
  };
}

function mapBanner(banner: HomepageBannerRow): HomepageBanner {
  const savedButtonUrl = banner.button_url
    ?.replace("/shop-with-sidebar", "/shop")
    .replace("/shop-without-sidebar", "/shop");

  return {
    id: banner.id,
    title: banner.title,
    subtitle: banner.subtitle,
    eyebrow: banner.eyebrow,
    description: banner.description,
    buttonLabel: banner.button_label,
    buttonUrl: banner.products?.slug
      ? `/products/${banner.products.slug}`
      : savedButtonUrl,
    productId: banner.product_id,
    productSlug: banner.products?.slug || null,
    imageUrl: banner.image_url,
    price: banner.price === null ? null : Number(banner.price),
    compareAtPrice:
      banner.compare_at_price === null ? null : Number(banner.compare_at_price),
    variant: banner.variant === "secondary" ? "secondary" : "primary",
    sortOrder: banner.sort_order,
  };
}
