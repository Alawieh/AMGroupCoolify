export type HomepageBanner = {
  id: string;
  title: string;
  subtitle?: string | null;
  eyebrow?: string | null;
  description?: string | null;
  buttonLabel?: string | null;
  buttonUrl?: string | null;
  productId?: string | null;
  productSlug?: string | null;
  imageUrl?: string | null;
  price?: number | null;
  compareAtPrice?: number | null;
  variant: "primary" | "secondary";
  sortOrder: number;
};
