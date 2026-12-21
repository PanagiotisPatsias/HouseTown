import { Geist_Mono, Manrope } from "next/font/google";

// Manrope has Greek letters (Geist, the font before, did not), plus German umlauts.
export const sans = Manrope({
  variable: "--font-sans-loaded",
  subsets: ["latin", "latin-ext", "greek"],
});

export const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
