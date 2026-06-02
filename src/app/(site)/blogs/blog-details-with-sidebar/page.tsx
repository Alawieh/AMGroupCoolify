import React from "react";
import BlogDetailsWithSidebar from "@/components/BlogDetailsWithSidebar";

import { Metadata } from "next";
import { getPublishedCatalog } from "@/lib/catalog";
export const metadata: Metadata = {
  title: "Blog Details Page | snapGo tech",
  description: "This is Blog Details Page for snapGo tech",
  // other metadata
};

export const dynamic = "force-dynamic";

const BlogDetailsWithSidebarPage = async () => {
  const { products } = await getPublishedCatalog();

  return (
    <main>
      <BlogDetailsWithSidebar products={products} />
    </main>
  );
};

export default BlogDetailsWithSidebarPage;
