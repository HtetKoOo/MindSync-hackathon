import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { CartProvider } from "@/components/CartProvider";
import { CartBar } from "@/components/CartBar";

export const metadata: Metadata = {
  title: "KBU-Canteen",
  description: "Order from KBU canteen shops before class ends: Thai + English menus, PromptPay QR payment, free dorm delivery, and reviews.",
  openGraph: {
    title: "KBU-Canteen · Order ahead at KBU",
    description: "Thai + English menus, PromptPay QR payment, free dorm delivery. KBU Hackathon 2026 · Team MindSync.",
    type: "website",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ea580c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <CartProvider>
          <Header />
          <main className="mx-auto w-full max-w-[1800px] flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-10">{children}</main>
          <CartBar />
          <footer className="border-t-[3px] border-kbu-amber bg-kbu-charcoal px-4 py-4 text-center text-xs text-white/85">
            <p className="font-semibold">KBU-Canteen · KBU Hackathon 2026 · Team MindSync</p>
            <p className="mt-0.5 text-white/60">โรงอาหาร มหาวิทยาลัยเกษมบัณฑิต · Prototype for Kasem Bundit University students and staff</p>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
