import type { Asset } from "@/lib/types";
import { notFound } from "next/navigation";


export async function getAssetList(){
    const res = await fetch(`${process.env.API_URL}/assets`);
    
        if (!res.ok) {
            throw new Error(`Failed to load assets: ${res.status}`)
        }
    
        const assets: Asset[] = await res.json();
        return assets
    }

export async function getAssetDetails(id: string):Promise<Asset> {
  const res = await fetch(`${process.env.API_URL}/assets/${id}`);

  if (res.status === 404) {
    notFound();
  }
  if (!res.ok) {
    throw new Error(`Failed to load asset ${id}: ${res.status}`);
  }

  const asset: Asset = await res.json();
  return asset}