import { Product } from "@/types";

export const products: Product[] = [
  // ☕ Cafés Calientes
  {
    id: "cafe-latte",
    nombre: "Latte",
    precio: 4.50,
    categoria: "Cafés Calientes",
    emoji: "☕",
    descripcion: "Espresso suave con leche vaporizada y una capa de espuma cremosa",
  },
  {
    id: "cafe-espresso",
    nombre: "Espresso",
    precio: 2.75,
    categoria: "Cafés Calientes",
    emoji: "⚡",
    descripcion: "Café concentrado puro, intenso y aromático",
  },
  {
    id: "cafe-cappuccino",
    nombre: "Cappuccino",
    precio: 4.25,
    categoria: "Cafés Calientes",
    emoji: "🤎",
    descripcion: "Equilibrio perfecto de espresso, leche vaporizada y espuma densa",
  },

  // 🧊 Bebidas Frías
  {
    id: "frio-frappuccino",
    nombre: "Frappuccino",
    precio: 5.50,
    categoria: "Bebidas Frías",
    emoji: "🧊",
    descripcion: "Mezcla helada de café, leche y hielo con crema batida",
  },
  {
    id: "frio-ice-latte",
    nombre: "Ice Latte",
    precio: 4.75,
    categoria: "Bebidas Frías",
    emoji: "🥶",
    descripcion: "Latte helado refrescante con doble shot de espresso",
  },
  {
    id: "frio-smoothie",
    nombre: "Smoothie de Frutas",
    precio: 5.25,
    categoria: "Bebidas Frías",
    emoji: "🍓",
    descripcion: "Mezcla tropical de frutas frescas con yogur natural",
  },

  // 🥐 Panadería
  {
    id: "pan-croissant",
    nombre: "Croissant",
    precio: 3.25,
    categoria: "Panadería",
    emoji: "🥐",
    descripcion: "Croissant de mantequilla artesanal, crujiente y hojaldrado",
  },
  {
    id: "pan-muffin",
    nombre: "Muffin de Chocolate",
    precio: 3.50,
    categoria: "Panadería",
    emoji: "🧁",
    descripcion: "Muffin esponjoso con chips de chocolate belga",
  },
  {
    id: "pan-bagel",
    nombre: "Bagel",
    precio: 3.00,
    categoria: "Panadería",
    emoji: "🥯",
    descripcion: "Bagel artesanal tostado con queso crema",
  },
];

export const categorias = [
  { nombre: "Todos" as const, emoji: "🍽️" },
  { nombre: "Cafés Calientes" as const, emoji: "☕" },
  { nombre: "Bebidas Frías" as const, emoji: "🧊" },
  { nombre: "Panadería" as const, emoji: "🥐" },
];
