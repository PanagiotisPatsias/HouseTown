import type { Metadata } from "next";
import "../globals.css";
import { mono, sans } from "@/lib/fonts";

// Root layout for the admin and the login page. They are in Greek only and
// outside the language URLs (/el, /en, /de) of the public site.
export const metadata: Metadata = {
  title: "House Town – Διαχείριση",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
