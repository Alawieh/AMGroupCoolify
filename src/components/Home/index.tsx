import React from "react";
import Hero from "./Hero";
import Categories from "./Categories";
import NewArrival from "./NewArrivals";
import PromoBanner from "./PromoBanner";
import BestSeller from "./BestSeller";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { HomepageBanner } from "@/types/banner";

type HomeProps = {
  products: Product[];
  categories: Category[];
  banners: HomepageBanner[];
};

const Home = ({ products, categories, banners }: HomeProps) => {
  return (
    <main>
      <Hero banners={banners} />
      <Categories categories={categories} />
      <NewArrival products={products} />
      <PromoBanner />
      <BestSeller products={products} />
    </main>
  );
};

export default Home;
