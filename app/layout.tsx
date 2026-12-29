import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE } from "@/lib/site";

// Inter 4.001, Latin characters, weights 300 to 700 in one file. The file lives
// in the repo and is served from our own domain, so neither a build nor a
// visitor's phone has to reach Google's font servers. Licence: app/fonts/OFL.txt.
const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  weight: "300 700",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} | Accountants in Alberton, Gauteng`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  keywords: [
    "accountants in Alberton",
    "SAIPA accountant Gauteng",
    "SARS tax practitioner",
    "bookkeeping South Africa",
    "payroll services Johannesburg",
    "cloud accounting South Africa",
    "SME accountant Alberton",
  ],
  other: {
    "geo.region": "ZA-GP",
    "geo.placename": "Alberton, Gauteng, South Africa",
    "geo.position": "-26.3138525;28.0959574",
    ICBM: "-26.3138525, 28.0959574",
  },
  openGraph: {
    siteName: SITE.name,
    locale: "en_ZA",
    type: "website",
    images: [{ url: "/og-default.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-default.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-ZA" className={inter.variable}>
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
