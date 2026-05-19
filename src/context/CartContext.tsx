"use client";

import {
  createContext,
  useContext,
  useReducer,
  useMemo,
  type ReactNode,
} from "react";
import { CartItem, CartAction, CartState, Product } from "@/types";

const initialState: CartState = {
  items: [],
};

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingIndex = state.items.findIndex(
        (item) => item.id === action.product.id
      );

      if (existingIndex >= 0) {
        const updatedItems = [...state.items];
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          cantidad: updatedItems[existingIndex].cantidad + 1,
        };
        return { items: updatedItems };
      }

      return {
        items: [...state.items, { ...action.product, cantidad: 1 }],
      };
    }

    case "REMOVE_ITEM":
      return {
        items: state.items.filter((item) => item.id !== action.productId),
      };

    case "UPDATE_QUANTITY": {
      if (action.cantidad <= 0) {
        return {
          items: state.items.filter((item) => item.id !== action.productId),
        };
      }

      return {
        items: state.items.map((item) =>
          item.id === action.productId
            ? { ...item, cantidad: action.cantidad }
            : item
        ),
      };
    }

    case "CLEAR_CART":
      return { items: [] };

    default:
      return state;
  }
}

interface CartContextType {
  items: CartItem[];
  dispatch: React.Dispatch<CartAction>;
  total: number;
  itemCount: number;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, cantidad: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const total = useMemo(
    () =>
      state.items.reduce(
        (sum, item) => sum + item.precio * item.cantidad,
        0
      ),
    [state.items]
  );

  const itemCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.cantidad, 0),
    [state.items]
  );

  const addItem = (product: Product) =>
    dispatch({ type: "ADD_ITEM", product });

  const removeItem = (productId: string) =>
    dispatch({ type: "REMOVE_ITEM", productId });

  const updateQuantity = (productId: string, cantidad: number) =>
    dispatch({ type: "UPDATE_QUANTITY", productId, cantidad });

  const clearCart = () => dispatch({ type: "CLEAR_CART" });

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        dispatch,
        total,
        itemCount,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
