import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { getPublished } from "@/lib/cms/store";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const display = localFont({ src: "../fonts/anybody.woff2", variable: "--display", weight: "100 900", declarations: [{ prop: "font-stretch", value: "50% 150%" }] });
const text = localFont({ src: "../fonts/atkinson.woff2", variable: "--text", weight: "200 800" });

export async function generateMetadata(): Promise<Metadata> {
  const { seo, identity } = await getPublished();
  return {
    metadataBase: new URL(siteUrl(seo.url)),
    title: seo.title, description: seo.description, alternates: { canonical: "/" },
    openGraph: { type: "profile", url: "/", siteName: `${identity.firstLine} ${identity.secondLine}`, title: seo.title, description: seo.description, images: [seo.image] },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#cdd0cc" }, { media: "(prefers-color-scheme: dark)", color: "#15191c" }] };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { layout } = await getPublished();
  const start = layout.startIn === "device" ? "matchMedia('(prefers-color-scheme: dark)').matches?'night':'day'" : `'${layout.startIn === "night" ? "night" : "day"}'`;
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} data-shift={layout.startIn === "night" ? "night" : "day"} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `try{var s=localStorage.getItem('shift');document.documentElement.dataset.shift=s==='day'||s==='night'?s:${start}}catch(e){}` }} /></head>
      <body>{children}</body>
    </html>
  );
}
