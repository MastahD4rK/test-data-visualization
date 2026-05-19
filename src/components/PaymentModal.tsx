"use client";

import { useEffect, useState } from "react";
import { registrarVenta } from "@/app/actions/registrarVenta";
import { useCart } from "@/context/CartContext";
import { trackEvent } from "@/lib/telemetry";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PaymentStatus = "idle" | "processing" | "success" | "error";

export default function PaymentModal({ isOpen, onClose }: PaymentModalProps) {
  const { items, clearCart } = useCart();
  const [status, setStatus] = useState<PaymentStatus>("idle");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      handlePayment();
    } else {
      setStatus("idle");
      setTicketId(null);
      setErrorMessage(null);
    }
  }, [isOpen]);

  const handlePayment = async () => {
    setStatus("processing");

    // 1-2 seconds simulated delay
    await new Promise((resolve) => setTimeout(resolve, 1800));

    try {
      const response = await registrarVenta(items);

      if (response.success) {
        setTicketId(response.id_ticket);
        setStatus("success");
        trackEvent("payment_success", `Ticket: ${response.id_ticket}`);
        clearCart();
      } else {
        const msg = response.error || "Ocurrió un error al procesar el pedido.";
        setErrorMessage(msg);
        setStatus("error");
        trackEvent("payment_error", msg);
      }
    } catch (err) {
      console.error(err);
      const msg = "Error de conexión al procesar el pedido.";
      setErrorMessage(msg);
      setStatus("error");
      trackEvent("payment_error", msg);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open && status !== "processing") onClose(); }}>
      <DialogContent 
        className="w-full max-w-md overflow-hidden bg-gradient-to-b from-stone-900 to-stone-950 border border-stone-800 rounded-3xl shadow-2xl p-8"
        showCloseButton={status !== "processing"}
      >
        {/* Decorative ambient glowing lines */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent" />

        {/* Processing State */}
        {status === "processing" && (
          <div className="flex flex-col items-center justify-center text-center py-6 animate-fade-in">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-amber-500/10 blur-xl rounded-full" />
              <Loader2 className="w-16 h-16 text-amber-500 animate-spin stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-stone-100">Procesando Pago</h3>
            <p className="text-sm text-stone-400 mt-2 max-w-[280px]">
              Por favor, inserta o aproxima tu tarjeta a la terminal de pago
            </p>
            <div className="mt-8 flex items-center gap-2 px-4 py-2 bg-stone-900 border border-stone-850 rounded-xl text-stone-500 font-mono text-xs">
              <span>Terminal de Pago Activa</span>
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            </div>
          </div>
        )}

        {/* Success State */}
        {status === "success" && (
          <div className="flex flex-col items-center justify-center text-center py-4 animate-scale-in">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-emerald-500/10 blur-xl rounded-full" />
              <CheckCircle2 className="w-16 h-16 text-emerald-450 stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-stone-100">¡Pago Exitoso!</h3>
            <p className="text-sm text-stone-400 mt-2 max-w-[280px]">
              Tu pedido ha sido registrado y se está preparando en la barra.
            </p>

            {/* Ticket Box */}
            <div className="w-full mt-6 p-4 bg-stone-900/80 border border-stone-850 rounded-2xl text-left font-mono">
              <div className="flex justify-between items-center text-xs text-stone-500 border-b border-stone-800 pb-2 mb-2">
                <span>TICKET ID</span>
                <span className="text-[10px] text-amber-500 font-semibold uppercase">Emitido</span>
              </div>
              <p className="text-[11px] text-stone-300 break-all select-all font-bold">
                {ticketId}
              </p>
              <div className="flex justify-between items-center text-xs text-stone-450 mt-3 pt-2 border-t border-stone-800/60">
                <span>Método</span>
                <span className="font-semibold text-stone-200">Terminal Cafetería</span>
              </div>
            </div>

            <Button
              onClick={onClose}
              className="w-full mt-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-450 hover:to-amber-550 text-stone-950 font-bold rounded-2xl transition-all duration-300 shadow-lg shadow-amber-950/20 active:scale-[0.98] h-auto border-none"
            >
              Entendido / Nuevo Pedido
            </Button>
          </div>
        )}

        {/* Error State */}
        {status === "error" && (
          <div className="flex flex-col items-center justify-center text-center py-4 animate-scale-in">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-rose-500/10 blur-xl rounded-full" />
              <XCircle className="w-16 h-16 text-rose-500 stroke-[2]" />
            </div>
            <h3 className="text-xl font-bold text-stone-100">Error al Procesar</h3>
            <p className="text-sm text-stone-400 mt-2 max-w-[280px]">
              {errorMessage || "No se pudo completar el registro de la venta."}
            </p>

            <div className="flex flex-col w-full gap-3 mt-8">
              <Button
                onClick={() => { trackEvent("payment_retry"); handlePayment(); }}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold rounded-2xl transition-all duration-300 shadow-lg h-auto border-none"
              >
                Reintentar Pago
              </Button>
              <Button
                onClick={onClose}
                className="w-full py-3.5 bg-stone-900 border border-stone-850 hover:bg-stone-850 text-stone-300 font-semibold rounded-2xl transition-all duration-300 h-auto"
              >
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
