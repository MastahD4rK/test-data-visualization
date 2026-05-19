export type Categoria = "Cafés Calientes" | "Bebidas Frías" | "Panadería";

export interface Product {
  id: string;
  nombre: string;
  precio: number;
  categoria: Categoria;
  emoji: string;
  descripcion: string;
}

export interface CartItem extends Product {
  cantidad: number;
}

export type CartAction =
  | { type: "ADD_ITEM"; product: Product }
  | { type: "REMOVE_ITEM"; productId: string }
  | { type: "UPDATE_QUANTITY"; productId: string; cantidad: number }
  | { type: "CLEAR_CART" };

export interface CartState {
  items: CartItem[];
}

export interface VentaRegistro {
  id_ticket: string;
  categoria_producto: string;
  nombre_producto: string;
  monto: number;
  metodo_pago: string;
}
