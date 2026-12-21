import type { Category } from "@/lib/propertyTypes";

export type ListingType = "sale" | "rent";

export type Asset = {
  id: number;
  listing_type: ListingType;
  category: Category | null;
  subcategory: string | null;
  location: string | null;
  price: number | null;
  m_square: number | null;
  description: string | null;
  images: Image[];
  videos: Video[];
};

export type Image = {
  id: number;
  asset_id: number;
  url: string;
  position: number;
};

export type Video = {
  id: number;
  asset_id: number;
  url: string;
};
export type Slide = {
  id: number;
  url: string;
  position: number;
  caption: string | null;
  asset_id: number | null;
};
