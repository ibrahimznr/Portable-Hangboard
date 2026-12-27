import type { Metadata } from "next";
import { Inter, Archivo, Sora } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart";
import { settings } from "@/lib/store";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const display = Archivo({ variable: "--font-display-face", subsets: ["latin"], axes: ["wdth"] });

const logo = Sora({ variable: "--font-logo-face", subsets: ["latin"], weight: "700" });

// Her istek güncel veriyi okur (ürün/fiyat değişiklikleri anında görünür)
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = settings();
  return {
    title: { default: `${s.store_name} — Portable Hangboard`, template: `%s · ${s.store_name}` },
    description: s.hero_subtitle,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${display.variable} ${logo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
