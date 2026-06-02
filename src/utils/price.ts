import { Product } from "@/types/product";

export function hasDiscount(product: Pick<Product, "price" | "discountedPrice">) {
  return product.discountedPrice > 0 && product.discountedPrice < product.price;
}

export function getEffectivePrice(
  product: Pick<Product, "price" | "discountedPrice">
) {
  return hasDiscount(product) ? product.discountedPrice : product.price;
}

export function formatPrice(value: number) {
  return Number(value).toFixed(2).replace(/\.00$/, "");
}
