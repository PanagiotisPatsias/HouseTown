import Link from "next/link";

// Temporary hero. In the next step this becomes the slideshow of photos
// that the realtor chooses.
export default function HomeHero() {
  return (
    <section className="relative flex min-h-[60vh] items-center bg-ink">
      <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink-soft to-copper-dark/60" />
      <div className="relative mx-auto w-full max-w-7xl space-y-5 px-4 py-20 text-white">
        <p className="text-sm font-semibold tracking-[0.3em] text-copper uppercase">House Town Real Estate</p>
        <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Find your next home</h1>
        <p className="max-w-xl text-lg text-gray-300">Homes for sale and rent, chosen and shown in person by our office in Sykies, Thessaloniki.</p>
        <Link
          href="#properties"
          className="inline-block rounded-lg bg-copper px-6 py-3 font-semibold text-ink transition hover:bg-copper-dark hover:text-white"
        >
          See properties
        </Link>
      </div>
    </section>
  );
}
