import React from "react";
import ShopDetails from "@/components/ShopDetails";
import { Metadata } from "next";
import { getPublishedCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop Details Page | snapGo tech",
  description: "This is Shop Details Page for snapGo tech",
  // other metadata
};

export const dynamic = "force-dynamic";

const ShopDetailsPage = async () => {
  const { products } = await getPublishedCatalog();

  return (
    <main>
      <ShopDetails relatedProducts={products} />
    </main>
  );
};

export default ShopDetailsPage;
