import type { Asset, Slide } from "@/lib/types";
import { notFound } from "next/navigation";
import { apiUrl } from "@/lib/config";


export async function getAssetList(){
    const res = await fetch(`${apiUrl()}/assets`);
    
        if (!res.ok) {
            throw new Error(`Failed to load assets: ${res.status}`)
        }
    
        const assets: Asset[] = await res.json();
        return assets
    }

export async function getAssetDetails(id: string):Promise<Asset> {
  const res = await fetch(`${apiUrl()}/assets/${id}`);

  if (res.status === 404) {
    notFound();
  }
  if (!res.ok) {
    throw new Error(`Failed to load asset ${id}: ${res.status}`);
  }

  const asset: Asset = await res.json();
  return asset}

// The home page slideshow. If it can't be loaded, the home page still works
// and shows the plain banner instead, so this returns [] instead of throwing.
export async function getSlides(): Promise<Slide[]> {
  try {
    const res = await fetch(`${apiUrl()}/slides`);
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}
