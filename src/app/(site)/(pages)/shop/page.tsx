import React from "react";
import ShopWithSidebar from "@/components/ShopWithSidebar";

import { Metadata } from "next";
import { getPublishedCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop | snapGo tech",
  description: "Shop snapGo tech products.",
};

export const dynamic = "force-dynamic";

type ShopPageProps = {
  searchParams?: Promise<{
    category?: string;
    q?: string;
  }>;
};

const ShopPage = async ({ searchParams }: ShopPageProps) => {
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

export default ShopPage;
