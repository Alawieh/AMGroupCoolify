import React from "react";
import ShopWithoutSidebar from "@/components/ShopWithoutSidebar";

import { Metadata } from "next";
import { getPublishedCatalog } from "@/lib/catalog";
export const metadata: Metadata = {
  title: "Shop Page | snapGo tech",
  description: "This is Shop Page for snapGo tech",
  // other metadata
};

export const revalidate = 60;
export const dynamic = "force-dynamic";

const ShopWithoutSidebarPage = async () => {
  const { products } = await getPublishedCatalog();

  return (
    <main>
      <ShopWithoutSidebar products={products} />
    </main>
  );
};

export default ShopWithoutSidebarPage;
