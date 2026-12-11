import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { CartProvider } from "@/components/CartProvider";
import { CartBar } from "@/components/CartBar";

export const metadata: Metadata = {
  title: "KBU-Canteen",
  description: "Browse KBU canteen shops, pre-order before class ends, and get food delivered to your dorm.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ea580c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <CartProvider>
          <Header />
          <main className="mx-auto max-w-5xl px-4 pb-28 pt-5">{children}</main>
          <CartBar />
        </CartProvider>
      </body>
    </html>
  );
}
