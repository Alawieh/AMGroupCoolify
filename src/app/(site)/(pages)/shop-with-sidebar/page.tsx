import React from "react";
import ShopWithSidebar from "@/components/ShopWithSidebar";

import { Metadata } from "next";
import { getPublishedCatalog } from "@/lib/catalog";
export const metadata: Metadata = {
  title: "Shop Page | snapGo tech",
  description: "This is Shop Page for snapGo tech",
  // other metadata
};

export const dynamic = "force-dynamic";

type ShopWithSidebarPageProps = {
  searchParams?: Promise<{
    category?: string;
    q?: string;
  }>;
};

const ShopWithSidebarPage = async ({ searchParams }: ShopWithSidebarPageProps) => {
  const [catalog, resolvedSearchParams] = await Promise.all([
    getPublishedCatalog(),
    searchParams,
  ]);

  return (
    <main>
      <ShopWithSidebar
        initialCategory={resolvedSearchParams?.category}
        initialQuery={resolvedSearchParams?.q}
        products={catalog.products}
        categories={catalog.categories}
      />
    </main>
  );
};

export default ShopWithSidebarPage;
