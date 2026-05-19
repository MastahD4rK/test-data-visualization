"use client";

import { useCart } from "@/context/CartContext";
import { Product } from "@/types";
import { Plus, Check } from "lucide-react";
import { useState } from "react";

import { trackEvent } from "@/lib/telemetry";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    trackEvent("add_to_cart", product.nombre);
    setTimeout(() => setAdded(false), 800);
  };

  return (
    <Card className="group relative flex flex-col justify-between p-5 bg-gradient-to-b from-stone-900/80 to-stone-950/80 backdrop-blur-md border border-stone-850 hover:border-amber-500/30 rounded-3xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-amber-950/10 hover:-translate-y-1 overflow-hidden">
      {/* Decorative background glow on hover */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-amber-500/5 group-hover:bg-amber-500/10 blur-xl transition-all duration-300 rounded-full" />

      <div>
        {/* Visual / Emoji Header */}
        <div className="relative flex items-center justify-between mb-4">
          <div className="flex items-center justify-center w-14 h-14 bg-stone-850 border border-stone-800 rounded-2xl text-3xl group-hover:scale-110 transition-transform duration-300 select-none shadow-inner">
            {product.emoji}
          </div>
          <span className="text-[10px] px-2.5 py-1 bg-stone-850 border border-stone-800 text-amber-500/80 font-bold tracking-wider uppercase rounded-full">
            {product.categoria}
          </span>
        </div>

        {/* Content */}
        <h3 className="text-base font-bold text-stone-100 group-hover:text-amber-400 transition-colors duration-300">
          {product.nombre}
        </h3>
        <p className="text-xs text-stone-400 mt-1 line-clamp-2 leading-relaxed">
          {product.descripcion}
        </p>
      </div>

      {/* Footer (Price & Action) */}
      <div className="flex items-center justify-between mt-5 pt-3 border-t border-stone-850/60">
        <span className="text-lg font-black text-stone-100">
          ${product.precio.toFixed(2)}
        </span>
        
        <Button
          onClick={handleAdd}
          className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 shadow-md ${
            added
              ? "bg-emerald-500 text-stone-950 scale-95 shadow-emerald-500/20"
              : "bg-amber-500 text-stone-950 hover:bg-amber-400 hover:scale-105 active:scale-95 shadow-amber-500/10"
          }`}
          aria-label={`Agregar ${product.nombre} al carrito`}
        >
          {added ? (
            <Check className="w-5 h-5 stroke-[3]" />
          ) : (
            <Plus className="w-5 h-5 stroke-[3]" />
          )}
        </Button>
      </div>
    </Card>
  );
}
