import localFont from "next/font/local"

// Self-hosted kit fonts (fonts/<family>/*.woff2). DM Sans is the customer-portal preset's face;
// Inter carries tabular figures for money; it isn't preloaded, so it never competes with the
// above-the-fold DM Sans text on pages without amounts (LCP).
export const dmSans = localFont({
  src: "../../../../fonts/dm-sans/DMSans-Variable-latin.woff2",
  variable: "--font-dm-sans",
  weight: "100 1000",
  display: "swap",
})

export const inter = localFont({
  src: "../../../../fonts/inter/Inter-Variable-latin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
  preload: false,
})
