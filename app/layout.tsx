import type { CSSProperties } from "react";
import type { Metadata } from "next";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "RaceTrac Enterprise DataHub",
  description: "RaceTrac enterprise data discovery, marketplace, and governed Databricks access.",
  icons: {
    icon: `${basePath}/favicon.svg`,
    shortcut: `${basePath}/favicon.svg`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="antialiased"
        style={{
          "--font-geist-sans": "Arial, Helvetica, sans-serif",
          "--font-geist-mono": "SFMono-Regular, Consolas, monospace",
          "--racetrac-logo": `url("${basePath}/racetrac-logo.png")`,
        } as CSSProperties}
      >
        {children}
      </body>
    </html>
  );
}
