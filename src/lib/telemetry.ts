import { registrarEvento } from "@/app/actions/registrarEvento";

// Obtener o inicializar un session_id anónimo único guardado en localStorage
export function getSessionId(): string {
  if (typeof window === "undefined") return "";

  let sessionId = localStorage.getItem("cafeteria_session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("cafeteria_session_id", sessionId);
  }
  return sessionId;
}

/**
 * Registra un evento de telemetría de forma totalmente asíncrona y silenciosa
 * (no bloqueante en segundo plano).
 */
export function trackEvent(eventName: string, eventDetail?: string): void {
  // Asegurarnos de estar en el cliente
  if (typeof window === "undefined") return;

  const sessionId = getSessionId();
  if (!sessionId) return;

  // Ejecución en segundo plano ("fire and forget")
  registrarEvento(sessionId, eventName, eventDetail).catch((err) => {
    // Falla de manera silenciosa en producción
    console.warn("Fallo al registrar evento de telemetría:", err);
  });
}
