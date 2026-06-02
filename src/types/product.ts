export type Product = {
  title: string;
  category: string;
  gender: "Men" | "Women" | "Unisex";
  sizes: string[];
  colors: string[];
  reviews: number;
  price: number;
  discountedPrice: number;
  isOutOfStock?: boolean;
  id: string | number;
  slug?: string;
  imgs?: {
    thumbnails: string[];
    previews: string[];
  };
};
