import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://devops-city.nghuy.link"),
  title: "DevOps City",
  description:
    "Explore DevOps concepts as buildings in an open-world city, one district per topic.",
  applicationName: "DevOps City",
  formatDetection: { telephone: false },
};

// Zoom stays enabled: the map has its own zoom, but the page must still honour
// the reader's.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f3eadb",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
