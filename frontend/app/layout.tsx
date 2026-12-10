import type { Metadata } from "next";
import { Inter, Mukta, Noto_Serif_Devanagari } from "next/font/google";

import { siteConfig } from "@/app/lib/site-config";

import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const mukta = Mukta({
  variable: "--font-mukta",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
});

const reading = Noto_Serif_Devanagari({
  variable: "--font-noto-serif",
  subsets: ["devanagari"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: siteConfig.url,
  applicationName: siteConfig.name,
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  alternates: {
    types: {
      "application/rss+xml": new URL("/rss.xml", siteConfig.url),
    },
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ne"
      className={`${inter.variable} ${mukta.variable} ${reading.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
