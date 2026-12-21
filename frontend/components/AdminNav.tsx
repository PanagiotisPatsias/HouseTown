"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Ακίνητα" },
  { href: "/admin/slideshow", label: "Slideshow" },
];

// The links themselves. `active` is the link to highlight (or null for none).
export function AdminNavLinks({ active }: { active: string | null }) {
  return (
    <nav className="flex items-center gap-1">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={link.href === active ? "page" : undefined}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            link.href === active ? "bg-white/10 text-copper" : "text-gray-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

// Reads the current URL to highlight the open page. Because it reads the URL,
// the layout wraps it in <Suspense> with <AdminNavLinks active={null} /> as fallback.
export default function AdminNav() {
  const pathname = usePathname();
  // "/admin/7" and "/admin/new" belong to Properties; "/admin/slideshow" to Slideshow.
  return <AdminNavLinks active={pathname.startsWith("/admin/slideshow") ? "/admin/slideshow" : "/admin"} />;
}
