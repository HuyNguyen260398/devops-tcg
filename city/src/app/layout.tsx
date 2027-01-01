import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";
import { PAPER } from "@/lib/paper";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "DevOps City",
  description:
    "Explore DevOps concepts as buildings in an open-world city, one district per topic.",
  applicationName: "DevOps City",
  // iOS ignores the manifest's icons and display mode; these are its own
  // spelling of the same thing.
  appleWebApp: {
    capable: true,
    title: "DevOps City",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icons/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

// Zoom stays enabled: the map has its own zoom, but the page must still honour
// the reader's.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: PAPER,
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
