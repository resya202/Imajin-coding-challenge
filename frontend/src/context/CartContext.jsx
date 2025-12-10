// src/context/CartContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, token } = useAuth();
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const computeCount = (items) =>
    items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  const refreshCart = async () => {
    if (!user || !token) {
      setCount(0);
      return;
    }
    try {
      setLoading(true);
      const items = await apiFetch('/cart');
      setCount(computeCount(items));
    } catch (err) {
      // 401 or others -> treat as empty cart
      setCount(0);
    } finally {
      setLoading(false);
    }
  };

  const setCountFromItems = (items) => {
    setCount(computeCount(items));
  };

  useEffect(() => {
    if (user && token) {
      refreshCart();
    } else {
      setCount(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, token]);

  const value = {
    count,
    loading,
    refreshCart,
    setCountFromItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}

