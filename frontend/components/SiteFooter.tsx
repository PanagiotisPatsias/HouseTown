import Link from "next/link";
import { SITE } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer id="contact" className="mt-16 bg-ink text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-3">
          <img src="/logo.png" alt={SITE.name} width={193} height={120} className="h-20 w-auto" />
          <p className="max-w-xs text-sm">Homes for sale and rent. Call us or send an email and we will help you find the right property.</p>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold tracking-widest text-copper uppercase">Contact</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <span className="text-gray-400">Phone: </span>
              <a href={SITE.phoneHref} className="hover:text-copper">{SITE.phoneDisplay}</a>
            </li>
            <li>
              <span className="text-gray-400">Email: </span>
              <a href={`mailto:${SITE.email}`} className="hover:text-copper">{SITE.email}</a>
            </li>
            <li>
              <span className="text-gray-400">Office: </span>
              <a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-copper">
                {SITE.address}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold tracking-widest text-copper uppercase">Properties</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/?type=sale#properties" className="hover:text-copper">For sale</Link></li>
            <li><Link href="/?type=rent#properties" className="hover:text-copper">For rent</Link></li>
            <li><Link href="/#properties" className="hover:text-copper">All properties</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-soft py-4 text-center text-xs text-gray-500">
        © {SITE.name}
      </div>
    </footer>
  );
}
