"use client";

import { categorias } from "@/data/products";
import { Categoria } from "@/types";

import { trackEvent } from "@/lib/telemetry";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface CategoryTabsProps {
  selectedCategory: Categoria | "Todos";
  onSelectCategory: (category: Categoria | "Todos") => void;
}

export default function CategoryTabs({
  selectedCategory,
  onSelectCategory,
}: CategoryTabsProps) {
  const handleSelect = (value: string) => {
    const catName = value as Categoria | "Todos";
    onSelectCategory(catName);
    trackEvent("view_category", catName);
  };

  return (
    <Tabs
      value={selectedCategory}
      onValueChange={handleSelect}
      className="w-full"
    >
      <TabsList className="flex gap-2 overflow-x-auto pb-2 scrollbar-none bg-transparent border-none p-0 w-full justify-start h-auto">
        {categorias.map((cat) => {
          const isSelected = selectedCategory === cat.nombre;
          return (
            <TabsTrigger
              key={cat.nombre}
              value={cat.nombre}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 whitespace-nowrap border ${
                isSelected
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 border-amber-400 shadow-lg shadow-amber-950/20 scale-[1.03] font-bold"
                  : "bg-stone-900/60 text-stone-400 border-stone-850 hover:bg-stone-850 hover:text-stone-250 hover:border-stone-800"
              }`}
            >
              <span className={`text-base ${isSelected ? "animate-bounce-subtle" : ""}`}>
                {cat.emoji}
              </span>
              <span>{cat.nombre}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
