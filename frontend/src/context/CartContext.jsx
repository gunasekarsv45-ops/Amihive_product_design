import React, { createContext, useContext } from "react";

// Base product pricing is dynamically computed from live API cart items and product catalog
export const BASE_PRICES = {};

const CartContext = createContext(null);

export function CartProvider({
  children,
  amounts = { subtotal: 0, total: 0 },
  quantities = {},
  items = [],
  cart = null,
}) {
  return (
    <CartContext.Provider
      value={{
        amounts,
        quantities,
        items,
        cart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    return {
      amounts: { subtotal: 0, total: 0 },
      quantities: {},
      items: [],
      cart: null,
    };
  }
  return context;
}

export default CartContext;
