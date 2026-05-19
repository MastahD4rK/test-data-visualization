"use client";

import { useCart } from "@/context/CartContext";
import { CartItem as CartItemType } from "@/types";
import { Plus, Minus, Trash2 } from "lucide-react";

import { trackEvent } from "@/lib/telemetry";

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCart();

  const handleDecrement = () => {
    const nextQty = item.cantidad - 1;
    if (nextQty <= 0) {
      removeItem(item.id);
    } else {
      updateQuantity(item.id, nextQty);
    }
    trackEvent("remove_from_cart", item.nombre);
  };

  const handleIncrement = () => {
    updateQuantity(item.id, item.cantidad + 1);
    trackEvent("add_to_cart", item.nombre);
  };

  const handleDelete = () => {
    removeItem(item.id);
    trackEvent("remove_from_cart", item.nombre);
  };

  return (
    <div className="flex items-center justify-between p-3.5 bg-stone-900/50 backdrop-blur-sm border border-stone-850 hover:border-stone-800 rounded-2xl transition-all duration-350 shadow-sm group">
      {/* Item info */}
      <div className="flex items-center gap-3">
        <span className="text-2xl select-none">{item.emoji}</span>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-stone-150 group-hover:text-amber-400 transition-colors duration-300">
            {item.nombre}
          </span>
          <span className="text-[10px] text-amber-500/70 font-semibold">
            ${item.precio.toFixed(2)} c/u
          </span>
        </div>
      </div>

      {/* Item actions */}
      <div className="flex items-center gap-3">
        {/* Quantity Controls */}
        <div className="flex items-center gap-1.5 p-1 bg-stone-950/80 border border-stone-850 rounded-xl">
          <button
            onClick={handleDecrement}
            className="flex items-center justify-center w-6 h-6 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-850 transition-colors"
            aria-label="Disminuir cantidad"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          
          <span className="w-5 text-center text-xs font-mono font-bold text-stone-200">
            {item.cantidad}
          </span>

          <button
            onClick={handleIncrement}
            className="flex items-center justify-center w-6 h-6 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-850 transition-colors"
            aria-label="Aumentar cantidad"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Delete Button */}
        <button
          onClick={handleDelete}
          className="flex items-center justify-center w-8 h-8 rounded-xl text-stone-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-300"
          aria-label="Eliminar ítem"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
