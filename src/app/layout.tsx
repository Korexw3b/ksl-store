import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono, Manrope } from "next/font/google";
import { BRAND } from "@/lib/config";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: { default: "KSL — Korex Smart Luxury | Style Into Confidence", template: "%s · KSL" },
  description:
    "Discover premium sneakers, wristwatches, caps and lifestyle essentials from KSL — Korex Smart Luxury. Order easily via WhatsApp.",
  applicationName: "KSL",
  openGraph: {
    type: "website",
    siteName: "KSL — Korex Smart Luxury",
    title: "KSL — Style Into Confidence",
    description: "Premium sneakers, wristwatches, caps and accessories. Order via WhatsApp.",
    images: [{ url: "/images/brand/ksl-logo-black.png" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#080808",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${archivo.variable} ${manrope.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
