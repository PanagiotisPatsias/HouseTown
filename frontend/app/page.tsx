import { Suspense } from "react";

// Mirrors the FastAPI output schemas (schemas.py).
type Asset = {
  id: number;
  location: string | null;
  price: number | null;
  m_square: number | null;
  description: string | null;
  images: Image[];
  videos: Video[];
};

type Image = {
  id: number;
  asset_id: number;
  url: string;
  position: number;
};

type Video = {
  id: number;
  asset_id: number;
  url: string;
};


async function AssetList() {
  const res = await fetch(`${process.env.API_URL}/assets`);
  const assets: Asset[] = await res.json();

  return (
    <ul>
      {assets.map((asset) => (
        <li key={asset.id}>
          {asset.location} – €{asset.price}
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <main>
      <h1>Properties</h1>
      <Suspense fallback={<p>Loading properties...</p>}>
        <AssetList />
      </Suspense>
    </main>
  );
}
