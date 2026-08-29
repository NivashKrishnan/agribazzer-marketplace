import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "AGRIBAZZER - Everything Agriculture. One Marketplace.",
  description:
    "Buy, Sell, Reuse, Grow. India's largest agriculture marketplace for farmers, sellers, and agribusinesses.",
  keywords:
    "agriculture marketplace, farm products, seeds, fertilizers, farm equipment, agri waste, fresh produce",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </head>
      <body className="bg-gray-50 text-gray-900 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
