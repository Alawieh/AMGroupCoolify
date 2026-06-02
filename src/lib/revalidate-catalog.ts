import { revalidatePath } from "next/cache";

export function revalidateCatalogPages() {
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/products/[slug]", "page");
}
