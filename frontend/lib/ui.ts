// Shared Tailwind classes for the admin, so every page looks the same
// and a style is changed in one place.

const button =
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-40";

export const ui = {
  page: "mx-auto max-w-6xl space-y-6 px-4 py-8",
  card: "rounded-xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6",
  cardTitle: "text-lg font-semibold",
  cardHint: "text-sm text-gray-500",
  label: "block text-sm font-medium text-gray-700",
  input:
    "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-copper focus:ring-1 focus:ring-copper focus:outline-none",
  fileInput:
    "text-sm text-gray-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-ink file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-ink-soft",
  uploadBox: "flex flex-wrap items-center gap-3 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4",
  primary: `${button} bg-copper px-4 py-2 text-ink hover:bg-copper-dark hover:text-white`,
  secondary: `${button} border border-gray-300 bg-white px-4 py-2 text-ink hover:bg-gray-50`,
  danger: `${button} border border-red-300 bg-white px-4 py-2 text-red-700 hover:bg-red-50`,
  icon: "inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 bg-white text-sm transition hover:bg-gray-100 disabled:pointer-events-none disabled:opacity-30",
  iconDanger:
    "inline-flex h-8 w-8 items-center justify-center rounded-md border border-red-200 bg-white text-sm text-red-600 transition hover:bg-red-50 disabled:pointer-events-none disabled:opacity-30",
  error: "rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700",
  success: "rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700",
  backLink: "inline-flex items-center gap-1 text-sm text-gray-500 hover:text-ink",
};

export function typeBadge(type: "sale" | "rent"): string {
  return `inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
    type === "rent" ? "bg-ink text-white" : "bg-copper/20 text-copper-dark"
  }`;
}
