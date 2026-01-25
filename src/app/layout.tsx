import type { Metadata } from "next";
import { Sarabun } from "next/font/google";
import "./globals.css";
import { StoreHydration } from "@/components/providers/store-hydration";

const sarabun = Sarabun({
  variable: "--font-sarabun",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "POS Restaurant System",
  description: "Point of Sale system for restaurants",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={`${sarabun.variable} font-sans antialiased`}>
        <StoreHydration />
        {children}
      </body>
    </html>
  );
}
