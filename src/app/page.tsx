"use client";

import { useState } from "react";
import Header from "@/components/Header";
import ProductCatalog from "@/components/ProductCatalog";
import Cart from "@/components/Cart";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, X } from "lucide-react";

export default function Home() {
  const { itemCount, total } = useCart();
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-stone-950 text-stone-100 selection:bg-amber-500/35 selection:text-amber-200">
      {/* Decorative main ambient glows */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-amber-500/5 blur-[120px] rounded-full -z-10 pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-orange-500/5 blur-[100px] rounded-full -z-10 pointer-events-none" />

      {/* Header */}
      <Header />

      {/* Main Cafeteria Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          
          {/* Menu Catalog Section */}
          <div className="lg:col-span-2 space-y-8">
            {/* Top Promotion / Welcome card */}
            <div className="relative p-6 md:p-8 rounded-3xl bg-gradient-to-r from-amber-600/20 to-orange-600/10 border border-amber-500/10 overflow-hidden shadow-lg shadow-amber-950/5">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-2xl rounded-full" />
              <h2 className="text-xl md:text-2xl font-black text-stone-100 tracking-wide">
                ¡Bienvenido a Café de la Casa! ☕
              </h2>
              <p className="text-xs md:text-sm text-stone-400 mt-2 max-w-lg leading-relaxed">
                Arma tu pedido digital de forma rápida y sencilla. Todos nuestros productos de panadería se hornean hoy y nuestros granos son de origen premium.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-450 uppercase tracking-widest">
                  Barra Lista para Entregas
                </span>
              </div>
            </div>

            {/* Catalog Grid */}
            <ProductCatalog />
          </div>

          {/* Cart Sidebar Section (Desktop) */}
          <div className="hidden lg:block lg:col-span-1 lg:sticky lg:top-28 h-[calc(100vh-140px)]">
            <Cart />
          </div>

        </div>
      </main>

      {/* Mobile Floating Cart Trigger */}
      {itemCount > 0 && (
        <div className="lg:hidden fixed bottom-6 inset-x-4 z-40 animate-fade-in">
          <button
            onClick={() => setIsMobileCartOpen(true)}
            className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold rounded-2xl shadow-xl shadow-amber-950/45 active:scale-[0.98] transition-all duration-300"
          >
            <div className="flex items-center gap-2.5">
              <div className="relative p-1 bg-stone-950/10 rounded-lg">
                <ShoppingBag className="w-5 h-5 stroke-[2.5]" />
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-stone-950 text-[9px] font-bold text-amber-400">
                  {itemCount}
                </span>
              </div>
              <span className="text-sm">Ver mi Pedido</span>
            </div>
            <span className="text-base font-black font-mono">
              ${(total * 1.08).toFixed(2)}
            </span>
          </button>
        </div>
      )}

      {/* Mobile Cart Sheet/Modal overlay */}
      {isMobileCartOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col bg-stone-950/80 backdrop-blur-md animate-fade-in">
          <div className="flex justify-between items-center p-4 border-b border-stone-850 bg-stone-900/30">
            <span className="text-base font-bold text-stone-100">Revisar Pedido</span>
            <button
              onClick={() => setIsMobileCartOpen(false)}
              className="p-2 hover:bg-stone-900 rounded-xl text-stone-400 transition-colors"
              aria-label="Cerrar carrito"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-hidden p-4">
            <Cart />
          </div>
        </div>
      )}
    </div>
  );
}
