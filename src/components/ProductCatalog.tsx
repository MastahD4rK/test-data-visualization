"use client";

import { useState } from "react";
import { products } from "@/data/products";
import { Categoria } from "@/types";
import CategoryTabs from "./CategoryTabs";
import ProductCard from "./ProductCard";

export default function ProductCatalog() {
  const [selectedCategory, setSelectedCategory] = useState<Categoria | "Todos">("Todos");

  const filteredProducts = products.filter((product) => {
    if (selectedCategory === "Todos") return true;
    return product.categoria === selectedCategory;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold text-stone-100">Nuestro Menú</h2>
        <p className="text-xs text-stone-400">Selecciona tus productos favoritos para armar tu pedido</p>
      </div>

      <CategoryTabs
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
