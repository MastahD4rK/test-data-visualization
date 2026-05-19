'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, rectSortingStrategy } from '@dnd-kit/sortable';
import SortableWidget from './SortableWidget';
import { TimeChart, CategoryChart } from './dashboard/ChartRenderers';
import TelemetryInsights from './dashboard/TelemetryInsights';
import {
  DollarSign, ShoppingCart, TrendingUp, Activity, AlertCircle, CheckCircle2,
  MinusCircle, BarChart2, PieChart as PieChartIcon, Activity as ActivityIcon,
  Calendar, Table as TableIcon, Download, Eye, EyeOff, Settings2, Zap, LogOut
} from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

interface Venta { id:string; nombre_producto:string; categoria_producto:string; monto:number; created_at:string; metodo_pago?: string; }
interface WidgetConfig { id:string; label:string; visible:boolean; }

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id:'kpi-ingresos', label:'KPI Ingresos', visible:true },
  { id:'kpi-pedidos', label:'KPI Pedidos', visible:true },
  { id:'kpi-ticket', label:'KPI Ticket Promedio', visible:true },
  { id:'chart-tiempo', label:'Gráfico Temporal', visible:true },
  { id:'chart-categoria', label:'Gráfico Categorías', visible:true },
];

export default function RealTimeDashboard({ onLogout }: { onLogout?: () => void }) {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeChartType, setTimeChartType] = useState<'area'|'bar'|'line'>('area');
  const [categoryChartType, setCategoryChartType] = useState<'radar'|'pie'|'bar'>('radar');
  const [timeFilter, setTimeFilter] = useState<'all'|'today'|'7days'|'30days'|'custom'>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showTable, setShowTable] = useState(false);
  const [widgets, setWidgets] = useState<WidgetConfig[]>(DEFAULT_WIDGETS);
  const [showSettings, setShowSettings] = useState(false);
  const [itemsToShow, setItemsToShow] = useState(10);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => {
    const fetchVentas = async () => {
      try {
        const { data, error } = await supabase.from('ventas_cafeteria').select('*').order('created_at', { ascending: true });
        if (error) throw error;
        if (data) setVentas(data as Venta[]);
      } catch (e) { console.error('Error:', e); }
      finally { setLoading(false); }
    };
    fetchVentas();
    const channel = supabase.channel('realtime_ventas')
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'ventas_cafeteria' }, (payload) => {
        setVentas((prev) => [...prev, payload.new as Venta]);
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const filteredVentas = useMemo(() => {
    if (timeFilter === 'all') return ventas;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return ventas.filter((v) => {
      if (!v.created_at) return false;
      const d = new Date(v.created_at);
      if (timeFilter === 'today') return d >= today;
      if (timeFilter === '7days') { const s = new Date(today); s.setDate(s.getDate()-7); return d >= s; }
      if (timeFilter === '30days') { const s = new Date(today); s.setDate(s.getDate()-30); return d >= s; }
      if (timeFilter === 'custom') {
        if (!customStartDate && !customEndDate) return true;
        const s = customStartDate ? new Date(customStartDate) : new Date('2000-01-01');
        const e = customEndDate ? new Date(customEndDate) : new Date('2099-01-01');
        if (customEndDate) e.setHours(23,59,59,999);
        return d >= s && d <= e;
      }
      return true;
    });
  }, [ventas, timeFilter, customStartDate, customEndDate]);

  const totalIngresos = useMemo(() => filteredVentas.reduce((a,c) => a + Number(c.monto), 0), [filteredVentas]);
  const totalPedidos = filteredVentas.length;

  const semaforo = useMemo(() => {
    const v = totalIngresos;
    if (v >= 80) return { color:'emerald', bg:'bg-emerald-500/10', border:'border-emerald-500/20', text:'text-emerald-400', icon:<CheckCircle2 className="h-6 w-6 text-emerald-400"/>, label:'Óptimo', msg:`¡Excelente! Superando la meta de $80.` };
    if (v >= 40) return { color:'yellow', bg:'bg-yellow-500/10', border:'border-yellow-500/20', text:'text-yellow-400', icon:<MinusCircle className="h-6 w-6 text-yellow-400"/>, label:'Precaución', msg:`Faltan $${(80-v).toFixed(2)} para la meta óptima ($80).` };
    return { color:'red', bg:'bg-red-500/10', border:'border-red-500/20', text:'text-red-400', icon:<AlertCircle className="h-6 w-6 text-red-400"/>, label:'Crítico', msg:`¡Crítico! $${(40-v).toFixed(2)} por debajo del umbral mínimo ($40).` };
  }, [totalIngresos]);

  const ventasRecientes = useMemo(() => {
    const r = filteredVentas.slice(-30);
    return r.map((v,i) => {
      let t = `P-${filteredVentas.length - r.length + i + 1}`;
      if (v.created_at) { const d = new Date(v.created_at); t = timeFilter==='today' ? `${d.getHours()}:${d.getMinutes().toString().padStart(2,'0')}` : `${d.getDate()}/${d.getMonth()+1} ${d.getHours()}:${d.getMinutes().toString().padStart(2,'0')}`; }
      return { time:t, monto:Number(v.monto), producto:v.nombre_producto };
    });
  }, [filteredVentas, timeFilter]);

  const ventasPorCategoria = useMemo(() => {
    const g: Record<string,number> = {}; let mx = 0;
    filteredVentas.forEach(v => { const m = Number(v.monto); g[v.categoria_producto] = (g[v.categoria_producto]||0)+m; if(g[v.categoria_producto]>mx) mx=g[v.categoria_producto]; });
    return Object.keys(g).map(k => ({ subject:k, ingresos:g[k], fullMark:mx })).sort((a,b) => b.ingresos-a.ingresos);
  }, [filteredVentas]);

  const hideWidget = useCallback((id: string) => {
    setWidgets(prev => {
      const next = prev.map(w => w.id === id ? { ...w, visible: false } : w);
      // Auto-abrir el panel de configuración cuando se oculta un widget
      if (next.some(w => !w.visible)) setShowSettings(true);
      return next;
    });
  }, []);

  const toggleWidget = useCallback((id: string) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, visible: !w.visible } : w));
  }, []);

  const restoreAll = useCallback(() => {
    setWidgets(prev => prev.map(w => ({ ...w, visible: true })));
  }, []);

  const hiddenCount = widgets.filter(w => !w.visible).length;

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setWidgets(prev => {
        const oldIdx = prev.findIndex(w => w.id === active.id);
        const newIdx = prev.findIndex(w => w.id === over.id);
        return arrayMove(prev, oldIdx, newIdx);
      });
    }
  }, []);

  // Función ETL: Limpiar, normalizar y estandarizar datos
  const cleanAndNormalizeData = (text: string, fieldType: 'text' | 'category' | 'payment' = 'text'): string => {
    if (!text) return '';
    
    // Paso 1: Decodificar caracteres UTF-8 corruptos
    let corrected = text
      .replace(/Ã©/g, 'é').replace(/Ã¡/g, 'á').replace(/Ã­/g, 'í')
      .replace(/Ã³/g, 'ó').replace(/Ã¹/g, 'ú').replace(/Ã±/g, 'ñ')
      .replace(/Ã‰/g, 'É').replace(/Ã'/g, 'Á').replace(/Â /g, ' ')
      .replace(/â€"/g, '–').replace(/â€œ/g, '"').replace(/â€/g, '"');

    // Paso 2: Normalizar espacios en blanco
    corrected = corrected
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/[\n\r\t]/g, '');

    // Paso 3: Remover caracteres especiales innecesarios pero mantener acentos
    corrected = corrected.replace(/[^\w\s\áéíóúñ\-]/g, '');

    // Paso 4: Aplicar capitalización según tipo de campo
    if (fieldType === 'category' || fieldType === 'payment') {
      // Mayúscula en cada palabra para categorías y métodos de pago
      corrected = corrected
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    } else {
      // Capitalizar primera letra para productos
      corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1).toLowerCase();
    }

    return corrected;
  };

  const exportToCSV = () => {
    if (!filteredVentas.length) return;
    
    // Función para escapar valores CSV
    const escapeCSV = (value: any): string => {
      if (value === null || value === undefined) return '';
      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    };

    // Headers normalizados
    const headers = ['ID', 'Producto', 'Categoria', 'Monto', 'Fecha', 'Hora', 'Metodo_Pago'];
    
    // Filas de datos normalizados con proceso ETL
    const rows = filteredVentas.map(v => {
      const d = new Date(v.created_at);
      const fecha = d.toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
      const hora = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      // Aplicar ETL con tipos de campo específicos
      const productName = cleanAndNormalizeData(v.nombre_producto, 'text');
      const category = cleanAndNormalizeData(v.categoria_producto, 'category');
      const paymentMethod = cleanAndNormalizeData(v.metodo_pago || 'N/A', 'payment');
      const monto = parseFloat(v.monto.toString()).toFixed(2);
      
      return [
        escapeCSV(v.id),
        escapeCSV(productName),
        escapeCSV(category),
        escapeCSV(monto),
        escapeCSV(fecha),
        escapeCSV(hora),
        escapeCSV(paymentMethod)
      ].join(',');
    });

    // Crear contenido CSV con BOM para UTF-8 y Excel
    const BOM = '\uFEFF';
    const csvContent = BOM + [headers.join(','), ...rows].join('\n');
    
    // Descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Reporte_Ventas_${timeFilter}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isVisible = (id: string) => widgets.find(w => w.id === id)?.visible ?? true;
  const visibleWidgetIds = widgets.filter(w => w.visible).map(w => w.id);
  const kpiWidgets = widgets.filter(w => w.id.startsWith('kpi-'));
  const chartWidgets = widgets.filter(w => w.id.startsWith('chart-'));

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-zinc-950 text-white">
      <div className="flex flex-col items-center gap-4"><Activity className="h-10 w-10 animate-spin text-blue-500"/><p className="text-zinc-400">Cargando...</p></div>
    </div>
  );

  // Renderers for each widget
  const renderWidget = (id: string) => {
    switch (id) {
      case 'kpi-ingresos':
        return (
          <div className={`bg-zinc-900 border rounded-xl p-6 relative overflow-hidden group transition-colors duration-500 ${semaforo.border} h-full`}>
            <div className="flex items-center justify-between mb-2">
              <div><p className="text-sm font-medium text-zinc-400 mb-1">Ingresos ({timeFilter==='all'?'Totales':'Filtrados'})</p>
                <h2 className={`text-3xl font-bold tracking-tight ${semaforo.text}`}>${totalIngresos.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</h2></div>
              <div className={`h-12 w-12 rounded-full flex items-center justify-center border ${semaforo.bg} ${semaforo.border}`}>{semaforo.icon}</div>
            </div>
            <div className={`mt-3 p-3 rounded-lg border text-sm ${semaforo.bg} ${semaforo.border} ${semaforo.text}`}>
              <div className="flex items-start gap-2"><TrendingUp className="h-4 w-4 mt-0.5 shrink-0"/><span>{semaforo.msg}</span></div>
            </div>
          </div>
        );
      case 'kpi-pedidos':
        return (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 relative overflow-hidden group h-full">
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-zinc-400 mb-1">Volumen de Pedidos</p><h2 className="text-3xl font-bold text-white tracking-tight">{totalPedidos.toLocaleString('en-US')}</h2></div>
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20"><ShoppingCart className="h-6 w-6 text-blue-400"/></div>
            </div>
            <div className="mt-4 text-sm text-zinc-400">Periodo seleccionado.</div>
          </div>
        );
      case 'kpi-ticket':
        return (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 relative overflow-hidden group h-full">
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-zinc-400 mb-1">Ticket Promedio</p><h2 className="text-3xl font-bold text-white tracking-tight">${totalPedidos>0?(totalIngresos/totalPedidos).toFixed(2):'0.00'}</h2></div>
              <div className="h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/20"><DollarSign className="h-6 w-6 text-purple-400"/></div>
            </div>
            <div className="mt-4 text-sm text-zinc-400">Promedio por transacción.</div>
          </div>
        );
      case 'chart-tiempo':
        return (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 h-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h3 className="text-lg font-semibold text-white">Evolución de Ingresos</h3>
              <div className="flex bg-zinc-950 border border-zinc-800 rounded-lg p-1">
                {(['area','line','bar'] as const).map(t => (
                  <button key={t} onClick={() => setTimeChartType(t)} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${timeChartType===t?'bg-zinc-800 text-white':'text-zinc-400 hover:text-white'}`}>
                    {t==='area'?'Área':t==='line'?'Línea':'Barras'}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-[350px] w-full"><TimeChart type={timeChartType} data={ventasRecientes}/></div>
          </div>
        );
      case 'chart-categoria':
        return (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 h-full flex flex-col">
            <div className="flex sm:items-center justify-between gap-2 mb-4">
              <div><h3 className="text-lg font-semibold text-white">Análisis por Categoría</h3><p className="text-xs text-zinc-400">Distribución de ingresos</p></div>
              <div className="flex bg-zinc-950 border border-zinc-800 rounded-lg p-1 shrink-0">
                <button onClick={() => setCategoryChartType('radar')} className={`p-1.5 rounded-md transition-colors ${categoryChartType==='radar'?'bg-zinc-800 text-white':'text-zinc-500 hover:text-white'}`} title="Radar"><ActivityIcon className="h-4 w-4"/></button>
                <button onClick={() => setCategoryChartType('pie')} className={`p-1.5 rounded-md transition-colors ${categoryChartType==='pie'?'bg-zinc-800 text-white':'text-zinc-500 hover:text-white'}`} title="Pastel"><PieChartIcon className="h-4 w-4"/></button>
                <button onClick={() => setCategoryChartType('bar')} className={`p-1.5 rounded-md transition-colors ${categoryChartType==='bar'?'bg-zinc-800 text-white':'text-zinc-500 hover:text-white'}`} title="Barras"><BarChart2 className="h-4 w-4"/></button>
              </div>
            </div>
            <div className="flex-1 w-full min-h-[300px]"><CategoryChart type={categoryChartType} data={ventasPorCategoria}/></div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-6 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              Dashboard Live
              <span className={`flex items-center gap-2 px-3 py-1 rounded-full border bg-zinc-900 border-zinc-800`}>
                <span className={`h-2.5 w-2.5 rounded-full bg-${semaforo.color}-500 animate-pulse`}></span>
                <span className={`text-xs font-semibold uppercase tracking-wider ${semaforo.text}`}>{semaforo.label}</span>
              </span>
            </h1>
            <p className="text-zinc-400 mt-1">Dashboard interactivo · Arrastra widgets para reordenar</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* Settings Toggle */}
            <button onClick={() => setShowSettings(!showSettings)} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors relative ${showSettings ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'}`}>
              <Settings2 className="h-4 w-4"/> Personalizar Vista
              {hiddenCount > 0 && <span className="absolute -top-1.5 -right-1.5 h-5 w-5 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">{hiddenCount}</span>}
            </button>
            {/* Logout Button */}
            {onLogout && (
              <button onClick={onLogout} className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20">
                <LogOut className="h-4 w-4"/> Cerrar Sesión
              </button>
            )}
            {/* Time Filters */}
            <div className="flex items-center gap-2 bg-zinc-900/50 p-1.5 rounded-xl border border-zinc-800/50">
              <Calendar className="h-4 w-4 text-zinc-400 ml-1"/>
              <div className="flex bg-zinc-950 border border-zinc-800 rounded-lg p-1">
                {([['today','Hoy'],['7days','7D'],['30days','30D'],['all','Todo']] as const).map(([k,l]) => (
                  <button key={k} onClick={() => { setTimeFilter(k as any); setItemsToShow(10); if(k==='all'){setCustomStartDate('');setCustomEndDate('');} }} className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${timeFilter===k?'bg-zinc-800 text-white':'text-zinc-400 hover:text-white'}`}>{l}</button>
                ))}
              </div>
              <input type="date" value={customStartDate} onChange={e=>{setCustomStartDate(e.target.value);setTimeFilter('custom');setItemsToShow(10);}} className="bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-md text-xs px-2 py-1 outline-none" style={{colorScheme:'dark'}}/>
              <span className="text-zinc-600">-</span>
              <input type="date" value={customEndDate} onChange={e=>{setCustomEndDate(e.target.value);setTimeFilter('custom');setItemsToShow(10);}} className="bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-md text-xs px-2 py-1 outline-none" style={{colorScheme:'dark'}}/>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        {(showSettings || hiddenCount > 0) && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-white">Widgets visibles ({widgets.length - hiddenCount}/{widgets.length})</h4>
              {hiddenCount > 0 && (
                <button onClick={restoreAll} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-medium hover:bg-blue-500/20 transition-colors">
                  <Eye className="h-3.5 w-3.5"/> Restaurar Todos
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {widgets.map(w => (
                <button key={w.id} onClick={() => toggleWidget(w.id)} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${w.visible ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300'}`}>
                  {w.visible ? <Eye className="h-3.5 w-3.5"/> : <EyeOff className="h-3.5 w-3.5"/>}
                  {w.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Draggable KPIs */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={kpiWidgets.filter(w=>w.visible).map(w=>w.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {kpiWidgets.filter(w=>w.visible).map(w => (
                <SortableWidget key={w.id} id={w.id} onHide={hideWidget}>{renderWidget(w.id)}</SortableWidget>
              ))}
            </div>
          </SortableContext>

          {/* Draggable Charts */}
          <SortableContext items={chartWidgets.filter(w=>w.visible).map(w=>w.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              {chartWidgets.filter(w=>w.visible).map(w => (
                <SortableWidget key={w.id} id={w.id} onHide={hideWidget} className={w.id==='chart-tiempo'?'lg:col-span-2':'lg:col-span-1'}>
                  {renderWidget(w.id)}
                </SortableWidget>
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {/* Telemetry Intelligence Section */}
        <div className="mt-12 pt-8 border-t border-zinc-800/80">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Zap className="h-5 w-5 text-amber-400" />
              Inteligencia de Telemetría
            </h3>
            <p className="text-sm text-zinc-400 mt-1">Análisis de comportamiento de usuario y embudo de conversión</p>
          </div>
          <TelemetryInsights />
        </div>

        {/* Data Table Section */}
        <div className="mt-12 pt-8 border-t border-zinc-800/80">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2"><TableIcon className="h-5 w-5 text-blue-400"/>Detalle de Operaciones</h3>
              <p className="text-sm text-zinc-400 mt-1">Registros crudos filtrados</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => setShowTable(!showTable)} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-sm font-medium text-zinc-300 rounded-lg transition-colors">
                {showTable ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}{showTable?'Ocultar Tabla':'Ver Tabla'}
              </button>
              <button onClick={exportToCSV} disabled={!filteredVentas.length} className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                <Download className="h-4 w-4"/>Exportar CSV
              </button>
            </div>
          </div>
          {showTable && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-zinc-950/80 text-zinc-400 uppercase text-xs">
                    <tr><th className="px-6 py-4">Producto</th><th className="px-6 py-4">Categoría</th><th className="px-6 py-4">Monto</th><th className="px-6 py-4">Fecha</th></tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {filteredVentas.slice().reverse().slice(0, itemsToShow).map(v => (
                      <tr key={v.id} className="hover:bg-zinc-800/40 transition-colors">
                        <td className="px-6 py-4 text-zinc-300 font-medium">{v.nombre_producto}</td>
                        <td className="px-6 py-4"><span className="bg-zinc-800 text-zinc-400 border border-zinc-700/50 px-2.5 py-1 rounded-md text-xs">{v.categoria_producto}</span></td>
                        <td className="px-6 py-4 text-emerald-400 font-semibold">${Number(v.monto).toFixed(2)}</td>
                        <td className="px-6 py-4 text-zinc-500 text-xs">{new Date(v.created_at).toLocaleString('es-ES',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}</td>
                      </tr>
                    ))}
                    {!filteredVentas.length && <tr><td colSpan={4} className="px-6 py-12 text-center text-zinc-500">Sin datos en este periodo.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="bg-zinc-950/50 border-t border-zinc-800 px-6 py-4 flex items-center justify-between">
                <div className="text-xs text-zinc-500">Mostrando {Math.min(itemsToShow, filteredVentas.length)} de {filteredVentas.length} registros</div>
                {itemsToShow < filteredVentas.length && (
                  <button onClick={() => setItemsToShow(prev => prev + 10)} className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs font-medium rounded-lg transition-colors">
                    Ver más
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
