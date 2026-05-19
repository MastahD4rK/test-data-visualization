'use client';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899'];
const ttStyle = { backgroundColor:'#18181b', borderColor:'#27272a', borderRadius:'8px', color:'#f4f4f5' };

export function TimeChart({ type, data }: { type: 'area'|'bar'|'line'; data: any[] }) {
  if (!data.length) return <div className="flex h-full items-center justify-center text-zinc-500">Sin datos.</div>;
  const common = { margin: { top:10, right:10, left:-20, bottom:0 } };
  const xProps = { dataKey:"time", stroke:"#a1a1aa", fontSize:12, tickLine:false, axisLine:false };
  const yProps = { stroke:"#a1a1aa", fontSize:12, tickLine:false, axisLine:false, tickFormatter:(v:number)=>`$${v}` };
  const fmt = (v: any, _n: any, p: any) => [`$${typeof v === 'number' ? v.toFixed(2) : '0.00'} (${p.payload.producto})`,'Ingreso'];

  return (
    <ResponsiveContainer width="100%" height="100%">
      {type === 'area' ? (
        <AreaChart data={data} {...common}>
          <defs><linearGradient id="cM" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false}/>
          <XAxis {...xProps}/><YAxis {...yProps}/>
          <RechartsTooltip contentStyle={ttStyle} itemStyle={{color:'#60a5fa'}} formatter={fmt}/>
          <Area type="monotone" dataKey="monto" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#cM)" animationDuration={500}/>
        </AreaChart>
      ) : type === 'line' ? (
        <LineChart data={data} {...common}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false}/>
          <XAxis {...xProps}/><YAxis {...yProps}/>
          <RechartsTooltip contentStyle={ttStyle} itemStyle={{color:'#60a5fa'}} formatter={fmt}/>
          <Line type="monotone" dataKey="monto" stroke="#3b82f6" strokeWidth={3} dot={{r:4,fill:'#18181b',strokeWidth:2}} animationDuration={500}/>
        </LineChart>
      ) : (
        <BarChart data={data} {...common}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false}/>
          <XAxis {...xProps}/><YAxis {...yProps}/>
          <RechartsTooltip cursor={{fill:'#27272a'}} contentStyle={ttStyle} itemStyle={{color:'#60a5fa'}} formatter={fmt}/>
          <Bar dataKey="monto" fill="#3b82f6" radius={[4,4,0,0]} animationDuration={500}/>
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}

export function CategoryChart({ type, data }: { type: 'radar'|'pie'|'bar'; data: any[] }) {
  if (!data.length) return <div className="flex h-full items-center justify-center text-zinc-500">Sin datos.</div>;
  const fmt = (v: any) => [`$${typeof v === 'number' ? v.toFixed(2) : '0.00'}`,'Ingresos'];

  return (
    <ResponsiveContainer width="100%" height="100%">
      {type === 'radar' ? (
        <RadarChart cx="50%" cy="50%" outerRadius="65%" data={data}>
          <PolarGrid stroke="#27272a"/>
          <PolarAngleAxis dataKey="subject" tick={{fill:'#a1a1aa',fontSize:11}}/>
          <Radar name="Ingresos" dataKey="ingresos" stroke="#10b981" strokeWidth={2} fill="#10b981" fillOpacity={0.3} animationDuration={500}/>
          <RechartsTooltip contentStyle={ttStyle} itemStyle={{color:'#10b981'}} formatter={fmt}/>
        </RadarChart>
      ) : type === 'pie' ? (
        <PieChart>
          <Pie data={data} cx="50%" cy="45%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="ingresos" nameKey="subject" animationDuration={500} stroke="none">
            {data.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
          </Pie>
          <RechartsTooltip contentStyle={ttStyle} itemStyle={{color:'#fff'}} formatter={fmt}/>
          <Legend verticalAlign="bottom" height={36} iconType="circle" formatter={(v) => <span className="text-zinc-400 text-sm ml-1">{v}</span>}/>
        </PieChart>
      ) : (
        <BarChart data={data} layout="vertical" margin={{top:10,right:10,left:10,bottom:0}}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false}/>
          <XAxis type="number" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v)=>`$${v}`}/>
          <YAxis dataKey="subject" type="category" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} width={80}/>
          <RechartsTooltip cursor={{fill:'#27272a'}} contentStyle={ttStyle} itemStyle={{color:'#10b981'}} formatter={fmt}/>
          <Bar dataKey="ingresos" radius={[0,4,4,0]} animationDuration={500}>
            {data.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
          </Bar>
        </BarChart>
      )}
    </ResponsiveContainer>
  );
}
