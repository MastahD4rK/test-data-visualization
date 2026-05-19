"use server";

import { supabase, isSupabaseConfigured } from "@/lib/supabase";

/*
  SQL para crear la tabla de telemetría en Supabase:
  
  CREATE TABLE telemetria_cafeteria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL,
    tipo_evento TEXT NOT NULL,
    detalle TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  -- Índice para consultas por sesión (análisis de funnel del usuario)
  CREATE INDEX idx_telemetria_session ON telemetria_cafeteria(session_id);
  
  -- Índice para agrupamiento por tipo de evento
  CREATE INDEX idx_telemetria_tipo ON telemetria_cafeteria(tipo_evento);
  
  -- Índice temporal
  CREATE INDEX idx_telemetria_created_at ON telemetria_cafeteria(created_at);
*/

export async function registrarEvento(
  session_id: string,
  tipo_evento: string,
  detalle?: string
): Promise<{ success: boolean; error: string | null; demoMode?: boolean }> {
  try {
    if (!session_id || !tipo_evento) {
      return { success: false, error: "Datos incompletos para el evento de telemetría." };
    }

    // Modo Demostración si Supabase no está configurado
    if (!isSupabaseConfigured || !supabase) {
      console.log(
        `📊 [TELEMETRÍA] Evento: "${tipo_evento}" | Detalle: "${detalle || 'N/A'}" | Sesión: ${session_id.substring(0, 8)}...`
      );
      return { success: true, error: null, demoMode: true };
    }

    const { error } = await supabase.from("telemetria_cafeteria").insert({
      session_id,
      tipo_evento,
      detalle,
    });

    if (error) {
      console.error("Error al registrar evento de telemetría en Supabase:", error);
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    console.error("Error inesperado en telemetría:", err);
    return { success: false, error: "Error inesperado al registrar el evento." };
  }
}
