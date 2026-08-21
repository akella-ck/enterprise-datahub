import type { CSSProperties } from "react";
import type { Metadata } from "next";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "Enterprise DataHub",
  description: "Enterprise data discovery, marketplace, and governed Databricks access.",
  icons: {
    icon: `${basePath}/enterprise-datahub-icon.png`,
    shortcut: `${basePath}/enterprise-datahub-icon.png`,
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
          "--datahub-logo": `url("${basePath}/enterprise-datahub-icon.png")`,
        } as CSSProperties}
      >
        {children}
      </body>
    </html>
  );
}
