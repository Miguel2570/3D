export type Color = {
  id: string;
  name: string;
  hex: string;
  material: string;
  extraCost: number;
  inStock: boolean;
};

export type Size = {
  id: string;
  label: string;
  extraCost: number;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
};


export type Product = {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  category: Category;
  basePrice: number;
  printTimeH: number | null;
  images: string[];
  active: boolean;
  sizes: Size[];
  colors: Color[];
  modelUrl: string | null;
  modelPoster: string | null;
  maxSizeCm: number;
};

export type CartItem = {
  productId: string;
  title: string;
  image?: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeXcm: number;
  sizeYcm: number;
  sizeZcm: number;
  quantity: number;
};

export type OrderStatus =
  | "PENDING"
  | "PRINTING"
  | "READY"
  | "DELIVERED"
  | "CANCELLED";