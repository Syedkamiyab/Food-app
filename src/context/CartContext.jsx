import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  // Load initial cart state from localStorage
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('biterush_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Sync cart with localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('biterush_cart', JSON.stringify(cart));
  }, [cart]);

  // Add Item to Cart
  const addToCart = (item) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((i) => i.id === item.id);
      if (existingItem) {
        return prevCart.map((i) => 
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      // Add new item with quantity 1
      return [...prevCart, { ...item, quantity: 1 }];
    });
  };

  // Completely Remove Item from Cart
  const removeFromCart = (itemId) => {
    setCart((prevCart) => prevCart.filter((i) => i.id !== itemId));
  };

  // Update Item Quantity (amount can be +1 or -1)
  const updateQuantity = (itemId, amount) => {
    setCart((prevCart) => {
      return prevCart.map((i) => {
        if (i.id === itemId) {
          const newQty = i.quantity + amount;
          return newQty <= 0 ? null : { ...i, quantity: newQty };
        }
        return i;
      }).filter(Boolean); // Filters out any null entries (quantity <= 0)
    });
  };

  // Clear Cart
  const clearCart = () => {
    setCart([]);
  };

  const toggleCart = () => setIsCartOpen(!isCartOpen);
  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Derived Utilities
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{
      cart,
      isCartOpen,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleCart,
      openCart,
      closeCart,
      cartCount,
      cartTotal
    }}>
      {children}
    </CartContext.Provider>
  );
}

// Hook helper for easy consumption
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
