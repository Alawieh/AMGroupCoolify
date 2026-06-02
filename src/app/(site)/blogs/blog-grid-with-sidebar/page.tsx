import React from "react";
import BlogGridWithSidebar from "@/components/BlogGridWithSidebar";

import { Metadata } from "next";
import { getPublishedCatalog } from "@/lib/catalog";
export const metadata: Metadata = {
  title: "Blog Grid Page | snapGo tech",
  description: "This is Blog Grid Page for snapGo tech",
  // other metadata
};

export const dynamic = "force-dynamic";

const BlogGridWithSidebarPage = async () => {
  const { products } = await getPublishedCatalog();

  return (
    <>
      <BlogGridWithSidebar products={products} />
    </>
  );
};

export default BlogGridWithSidebarPage;
