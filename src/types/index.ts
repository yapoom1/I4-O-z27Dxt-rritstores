export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  hoverImage: string;
  isFlashDeal?: boolean;
  flashDealExpiry?: string;
  isTrending?: boolean;
  isFeatured?: boolean;
  isPriceDrop?: boolean;
  isBackInStock?: boolean;
  isNew?: boolean;
  tag?: string;
  description: string;
  colors?: string[];
  specs?: Record<string, string>;
  options?: { name: string; values: string[] }[];
  compatibleWith?: string[]; // product IDs this is compatible with
  variants?: { color: string; colorCode: string; image: string }[]; // new field for color variant images
}
