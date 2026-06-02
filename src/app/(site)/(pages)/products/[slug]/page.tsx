import ShopDetails from "@/components/ShopDetails";
import {
  getPublishedCatalog,
  getPublishedProductBySlug,
} from "@/lib/catalog";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type ProductDetailsPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | snapGo tech",
    };
  }

  return {
    title: `${product.title} | snapGo tech`,
    description: `${product.title} from snapGo tech`,
  };
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { slug } = await params;
  const [product, catalog] = await Promise.all([
    getPublishedProductBySlug(slug),
    getPublishedCatalog(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <main>
      <ShopDetails product={product} relatedProducts={catalog.products} />
    </main>
  );
}
