"use server";

import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { CartItem, VentaRegistro } from "@/types";

/*
  SQL para crear la tabla en Supabase:
  
  CREATE TABLE ventas_cafeteria (
    id BIGSERIAL PRIMARY KEY,
    id_ticket UUID NOT NULL,
    categoria_producto TEXT NOT NULL,
    nombre_producto TEXT NOT NULL,
    monto NUMERIC(10, 2) NOT NULL,
    metodo_pago TEXT NOT NULL DEFAULT 'Terminal Cafetería',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  -- Índice para consultas por ticket
  CREATE INDEX idx_ventas_id_ticket ON ventas_cafeteria(id_ticket);
  
  -- Índice para análisis por categoría
  CREATE INDEX idx_ventas_categoria ON ventas_cafeteria(categoria_producto);
  
  -- Índice para análisis temporal
  CREATE INDEX idx_ventas_created_at ON ventas_cafeteria(created_at);
*/

export async function registrarVenta(items: CartItem[]): Promise<{
  success: boolean;
  id_ticket: string | null;
  error: string | null;
  demoMode?: boolean;
}> {
  try {
    // Generar un UUID para agrupar todos los ítems de esta compra
    const id_ticket = crypto.randomUUID();

    // Crear registros desnormalizados: un registro por unidad de producto
    const registros: VentaRegistro[] = [];

    for (const item of items) {
      for (let i = 0; i < item.cantidad; i++) {
        registros.push({
          id_ticket,
          categoria_producto: item.categoria,
          nombre_producto: item.nombre,
          monto: item.precio,
          metodo_pago: "Terminal Cafetería",
        });
      }
    }

    // Modo Demostración si Supabase no está configurado
    if (!isSupabaseConfigured || !supabase) {
      console.log("\n--- [MODO DEMOSTRACIÓN ACTIVADO] ---");
      console.log(`🎟️ Ticket ID: ${id_ticket}`);
      console.log(`📦 Cantidad total de registros a insertar: ${registros.length}`);
      console.table(registros);
      console.log("------------------------------------\n");
      
      return {
        success: true,
        id_ticket,
        error: null,
        demoMode: true
      };
    }

    const { error } = await supabase
      .from("ventas_cafeteria")
      .insert(registros);

    if (error) {
      console.error("Error al registrar venta en Supabase:", error);
      return {
        success: false,
        id_ticket: null,
        error: error.message,
      };
    }

    console.log(
      `✅ Venta registrada en Supabase: ${registros.length} registros con ticket ${id_ticket}`
    );

    return {
      success: true,
      id_ticket,
      error: null,
    };
  } catch (err) {
    console.error("Error inesperado al registrar venta:", err);
    return {
      success: false,
      id_ticket: null,
      error: "Error inesperado al procesar la venta",
    };
  }
}
