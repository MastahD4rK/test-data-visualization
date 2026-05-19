import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "Café de la Casa - Cafetería Digital",
  description: "MVP de Cafetería con integración en tiempo real para análisis de Big Data.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={cn("dark", "min-h-screen", "antialiased", "font-sans", geist.variable)}>
      <body className="min-h-screen bg-stone-950 text-stone-100 flex flex-col antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
