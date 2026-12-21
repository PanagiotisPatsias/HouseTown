import { redirect } from "next/navigation";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";

// The proxy normally sends "/" to the visitor's language before this runs.
// This is only a fallback, so "/" never shows an empty page.
export default function RootRedirect() {
  redirect(`/${DEFAULT_LOCALE}`);
}
