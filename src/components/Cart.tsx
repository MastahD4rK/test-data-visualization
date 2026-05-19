"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import CartItem from "./CartItem";
import PaymentModal from "./PaymentModal";
import { ShoppingBag, CreditCard, Sparkles } from "lucide-react";
import { trackEvent } from "@/lib/telemetry";
import { Button } from "@/components/ui/button";

export default function Cart() {
  const { items, total, itemCount } = useCart();
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const subtotal = total;
  const tax = total * 0.08; // 8% IVA / Impuesto de venta simulado
  const finalTotal = subtotal + tax;

  const handleCheckout = () => {
    setIsPaymentOpen(true);
    trackEvent("checkout_started", `$${finalTotal.toFixed(2)} (${itemCount} items)`);
  };

  return (
    <div className="flex flex-col h-full bg-stone-950/40 backdrop-blur-md border border-stone-850 rounded-3xl overflow-hidden shadow-2xl">
      {/* Cart Header */}
      <div className="flex items-center justify-between p-5 border-b border-stone-850/60 bg-stone-900/30">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-amber-500" />
          <h2 className="text-base font-bold text-stone-100">Tu Pedido</h2>
        </div>
        <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold rounded-lg font-mono">
          {itemCount} {itemCount === 1 ? "ítem" : "ítems"}
        </span>
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3.5 scrollbar-thin">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <div className="w-16 h-16 bg-stone-900 border border-stone-850 rounded-2xl flex items-center justify-center text-3xl mb-4 text-stone-600 animate-pulse-slow">
              ☕
            </div>
            <p className="text-sm font-bold text-stone-300">¿Qué te gustaría ordenar?</p>
            <p className="text-xs text-stone-500 mt-1 max-w-[200px]">
              Selecciona productos del menú para agregarlos aquí.
            </p>
          </div>
        ) : (
          items.map((item) => <CartItem key={item.id} item={item} />)
        )}
      </div>

      {/* Cart Summary & Action */}
      {items.length > 0 && (
        <div className="p-5 border-t border-stone-850 bg-stone-900/40 space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-stone-400">
              <span>Subtotal</span>
              <span className="font-mono">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-stone-400">
              <span>Impuesto (8%)</span>
              <span className="font-mono">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm font-bold text-stone-100 pt-2 border-t border-stone-800/60">
              <span className="flex items-center gap-1">
                Total
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </span>
              <span className="text-lg font-black text-amber-400 font-mono">
                ${finalTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <Button
            onClick={handleCheckout}
            className="w-full flex items-center justify-center gap-2.5 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 text-stone-950 font-bold text-sm rounded-2xl transition-all duration-300 shadow-lg shadow-amber-950/20 active:scale-[0.99] h-auto border-none"
          >
            <CreditCard className="w-4.5 h-4.5 stroke-[2.5]" />
            <span>Pagar / Finalizar Pedido</span>
          </Button>
        </div>
      )}

      {/* Payment Processing Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
      />
    </div>
  );
}
