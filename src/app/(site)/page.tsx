import Home from "@/components/Home";
import { Metadata } from "next";
import { getPublishedCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "snapGo tech",
  description: "This is Home for snapGo tech",
  // other metadata
};

export const revalidate = 60;
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getPublishedCatalog();

  return (
    <>
      <Home
        products={catalog.products}
        categories={catalog.categories}
        banners={catalog.banners}
      />
    </>
  );
}
