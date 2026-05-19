"use client";

import { useEffect, useState } from "react";
import { Coffee, Clock } from "lucide-react";

export default function Header() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="relative flex items-center justify-between p-6 bg-stone-900/40 backdrop-blur-md border-b border-stone-800/80 sticky top-0 z-40">
      {/* Background glowing aura */}
      <div className="absolute top-0 left-1/4 w-96 h-10 bg-amber-500/10 blur-3xl -z-10 rounded-full" />
      
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-tr from-amber-600 to-amber-400 rounded-2xl shadow-lg shadow-amber-900/30 animate-pulse-slow">
          <Coffee className="w-6 h-6 text-stone-950 stroke-[2.5]" />
        </div>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-amber-100 via-amber-200 to-orange-100 bg-clip-text text-transparent tracking-wide">
            CAFÉ DE LA CASA
          </h1>
          <p className="text-xs text-amber-500/70 font-semibold tracking-wider uppercase">
            Cafetería Express & Experiencia
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-2 bg-stone-850/80 backdrop-blur-sm border border-stone-800 rounded-xl shadow-inner">
        <Clock className="w-4 h-4 text-amber-400" />
        <span className="text-sm font-mono text-stone-200 font-semibold min-w-[70px]">
          {time || "--:--:--"}
        </span>
      </div>
    </header>
  );
}
