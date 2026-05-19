'use client';

import { useEffect, useState, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell
} from 'recharts';
import {
  Zap, TrendingUp, TrendingDown, AlertTriangle, ShoppingCart,
  Eye, Package, ArrowRight, RefreshCw
} from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

interface TelemetryEvent {
  id: string;
  session_id: string;
  tipo_evento: string;
  detalle: string | null;
  created_at: string;
}

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#06b6d4','#f97316'];

export default function TelemetryInsights() {
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data, error } = await supabase
          .from('telemetria_cafeteria')
          .select('*')
          .order('created_at', { ascending: true });
        if (error) throw error;
        if (data) setEvents(data as TelemetryEvent[]);
      } catch (e) { console.error('Error telemetry:', e); }
      finally { setLoading(false); }
    };
    fetch();

    // Realtime
    const channel = supabase.channel('realtime_telemetry')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'telemetria_cafeteria' }, (payload) => {
        setEvents(prev => [...prev, payload.new as TelemetryEvent]);
      }).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // --- ANÁLISIS DE DATOS ---

  // Conteo por tipo de evento
  const eventCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    events.forEach(e => { counts[e.tipo_evento] = (counts[e.tipo_evento] || 0) + 1; });
    return counts;
  }, [events]);

  // Producto más agregado al carrito
  const productRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    events.filter(e => e.tipo_evento === 'add_to_cart' && e.detalle).forEach(e => {
      counts[e.detalle!] = (counts[e.detalle!] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [events]);

  // Categorías más vistas
  const categoryRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    events.filter(e => e.tipo_evento === 'view_category' && e.detalle).forEach(e => {
      counts[e.detalle!] = (counts[e.detalle!] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [events]);

  // Funnel: view_category -> add_to_cart -> checkout_started -> payment_success
  const funnel = useMemo(() => {
    const views = eventCounts['view_category'] || 0;
    const adds = eventCounts['add_to_cart'] || 0;
    const checkouts = eventCounts['checkout_started'] || 0;
    const success = eventCounts['payment_success'] || 0;
    const errors = eventCounts['payment_error'] || 0;
    const retries = eventCounts['payment_retry'] || 0;
    return { views, adds, checkouts, success, errors, retries };
  }, [eventCounts]);

  // Tasa de conversión
  const conversionRate = funnel.checkouts > 0 ? ((funnel.success / funnel.checkouts) * 100) : 0;
  const errorRate = funnel.checkouts > 0 ? ((funnel.errors / funnel.checkouts) * 100) : 0;

  // Sesiones únicas
  const uniqueSessions = useMemo(() => {
    return new Set(events.map(e => e.session_id)).size;
  }, [events]);

  // Generar insights en lenguaje natural
  const insights = useMemo(() => {
    const list: { icon: React.ReactNode; text: string; type: 'success' | 'warning' | 'info' | 'danger' }[] = [];

    if (productRanking.length > 0) {
      list.push({
        icon: <TrendingUp className="h-4 w-4" />,
        text: `"${productRanking[0].name}" es el producto estrella con ${productRanking[0].count} agregados al carrito.`,
        type: 'success'
      });
    }

    if (productRanking.length > 1) {
      const last = productRanking[productRanking.length - 1];
      list.push({
        icon: <TrendingDown className="h-4 w-4" />,
        text: `"${last.name}" tiene la menor interacción (${last.count} veces). Considerar promoción o reubicación.`,
        type: 'warning'
      });
    }

    if (funnel.errors > 0) {
      list.push({
        icon: <AlertTriangle className="h-4 w-4" />,
        text: `Se detectaron ${funnel.errors} errores de pago (${errorRate.toFixed(0)}% de intentos). Revisar integración de pagos.`,
        type: 'danger'
      });
    }

    if (funnel.checkouts > 0 && funnel.success === 0) {
      list.push({
        icon: <AlertTriangle className="h-4 w-4" />,
        text: `¡Crítico! ${funnel.checkouts} intentos de checkout sin ninguna venta completada.`,
        type: 'danger'
      });
    } else if (conversionRate > 0) {
      list.push({
        icon: <ShoppingCart className="h-4 w-4" />,
        text: `Tasa de conversión: ${conversionRate.toFixed(0)}% de los checkouts resultaron en venta exitosa.`,
        type: conversionRate >= 80 ? 'success' : conversionRate >= 50 ? 'info' : 'warning'
      });
    }

    if (funnel.adds > 0 && funnel.checkouts === 0) {
      list.push({
        icon: <ShoppingCart className="h-4 w-4" />,
        text: `${funnel.adds} productos agregados al carrito pero 0 checkouts iniciados. Los usuarios abandonan antes de pagar.`,
        type: 'warning'
      });
    }

    if (funnel.retries > 0) {
      list.push({
        icon: <RefreshCw className="h-4 w-4" />,
        text: `${funnel.retries} reintentos de pago detectados. Los usuarios persisten a pesar de los fallos.`,
        type: 'info'
      });
    }

    if (categoryRanking.length > 0) {
      list.push({
        icon: <Eye className="h-4 w-4" />,
        text: `La categoría más explorada es "${categoryRanking[0].name}" con ${categoryRanking[0].count} vistas.`,
        type: 'info'
      });
    }

    return list;
  }, [productRanking, categoryRanking, funnel, conversionRate, errorRate]);

  const typeColors = { success: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', warning: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20', info: 'text-blue-400 bg-blue-500/10 border-blue-500/20', danger: 'text-red-400 bg-red-500/10 border-red-500/20' };

  if (loading) {
    return <div className="text-zinc-500 text-center py-8">Cargando telemetría...</div>;
  }

  if (events.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center">
        <Package className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
        <p className="text-zinc-400">No hay datos de telemetría aún. Interactúa con la tienda para generar eventos.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Funnel de Conversión */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <ArrowRight className="h-5 w-5 text-blue-400" /> Embudo de Conversión
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Vistas Categoría', value: funnel.views, color: 'text-blue-400' },
            { label: 'Agregar al Carrito', value: funnel.adds, color: 'text-cyan-400' },
            { label: 'Checkout Iniciado', value: funnel.checkouts, color: 'text-amber-400' },
            { label: 'Pago Exitoso', value: funnel.success, color: 'text-emerald-400' },
          ].map((step, i) => (
            <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-center relative">
              <p className="text-xs text-zinc-500 mb-1">{step.label}</p>
              <p className={`text-2xl font-bold ${step.color}`}>{step.value}</p>
              {i < 3 && <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 text-zinc-700 z-10"><ArrowRight className="h-4 w-4" /></div>}
            </div>
          ))}
        </div>
        {funnel.errors > 0 && (
          <div className="mt-3 flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-2 text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{funnel.errors} errores de pago | {funnel.retries} reintentos | Tasa de fallo: {errorRate.toFixed(0)}%</span>
          </div>
        )}
      </div>

      {/* Grid: Ranking + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Ranking de Productos */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-emerald-400" /> Ranking de Productos
          </h4>
          {productRanking.length > 0 ? (
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productRanking.slice(0, 8)} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                  <XAxis type="number" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} width={90} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#f4f4f5' }} formatter={(v: number) => [`${v} veces`, 'Agregado']} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} animationDuration={500}>
                    {productRanking.slice(0, 8).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <p className="text-zinc-500 text-sm">Sin datos de productos.</p>}
        </div>

        {/* Insights Automáticos */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-400" /> Insights Automáticos
          </h4>
          <div className="space-y-3">
            {insights.map((ins, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border text-sm ${typeColors[ins.type]}`}>
                <div className="mt-0.5 shrink-0">{ins.icon}</div>
                <span>{ins.text}</span>
              </div>
            ))}
            {insights.length === 0 && <p className="text-zinc-500 text-sm">Aún no hay suficientes datos para generar insights.</p>}
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-800 text-xs text-zinc-600">
            {uniqueSessions} sesiones únicas · {events.length} eventos totales
          </div>
        </div>

      </div>
    </div>
  );
}
