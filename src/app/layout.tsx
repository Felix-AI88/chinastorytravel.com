import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "./globals.css";
import { getSiteConfig, getTrackingSettings } from "@/lib/settings";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  const tracking = await getTrackingSettings();
  return {
    metadataBase: new URL(site.siteUrl),
    title: { default: `Private China Tours from the USA | ${site.brandName}`, template: `%s | ${site.brandName}` },
    description: "Private, authentic and unforgettable China journeys designed by local travel experts. Tailor-made China tours for American travelers, priced in USD.",
    applicationName: site.brandName,
    openGraph: { siteName: site.brandName, type: "website", locale: "en_US" },
    twitter: { card: "summary_large_image" },
    verification: tracking.searchConsoleVerification ? { google: tracking.searchConsoleVerification } : undefined,
    icons: { icon: "/favicon.svg" },
  };
}

export const viewport: Viewport = { themeColor: "#1d3b33", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US">
      <body>{children}</body>
    </html>
  );
}
