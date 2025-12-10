// src/components/ProductCard.jsx
import React from 'react';
import { apiFetch } from '../api';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { refreshCart } = useCart();

  const handleAddToCart = async () => {
    try {
      await apiFetch('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      await refreshCart();
      alert('Added to cart');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      {product.category && (
        <p className="product-category">{product.category.name}</p>
      )}
      <p className="product-price">Rp {product.price}</p>
      <button onClick={handleAddToCart}>Add to cart</button>
    </div>
  );
}
