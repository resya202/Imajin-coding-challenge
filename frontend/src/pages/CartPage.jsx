// src/pages/CartPage.jsx
import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setCountFromItems, refreshCart } = useCart();

  const loadCart = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/cart');
      setCartItems(data);
      setSelectedIds(data.map((item) => item.id)); // default select all
      setCountFromItems(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRemove = async (id) => {
    try {
      await apiFetch(`/cart/${id}`, { method: 'DELETE' });

      const updated = cartItems.filter((item) => item.id !== id);
      setCartItems(updated);
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      setCountFromItems(updated);
      await refreshCart();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCheckout = async () => {
    try {
      if (!selectedIds.length) {
        if (!window.confirm('No item selected. Checkout all items?')) return;
      }
      await apiFetch('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          cartItemIds: selectedIds.length ? selectedIds : undefined,
        }),
      });
      alert('Checkout successful');
      await loadCart();
      await refreshCart();
    } catch (err) {
      alert(err.message);
    }
  };

  const total = cartItems
    .filter((ci) => selectedIds.includes(ci.id))
    .reduce((sum, ci) => sum + ci.product.price * ci.quantity, 0);

  return (
    <div className="page">
      <h1>Cart</h1>
      {loading && <p>Loading...</p>}
      {!loading && cartItems.length === 0 && <p>Your cart is empty.</p>}

      {cartItems.length > 0 && (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th>Select</th>
                <th>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Subtotal</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((ci) => (
                <tr key={ci.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(ci.id)}
                      onChange={() => toggleSelect(ci.id)}
                    />
                  </td>
                  <td>{ci.product.name}</td>
                  <td>Rp {ci.product.price}</td>
                  <td>{ci.quantity}</td>
                  <td>Rp {ci.product.price * ci.quantity}</td>
                  <td>
                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => handleRemove(ci.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="cart-summary">
            <p>
              Selected total: <strong>Rp {total}</strong>
            </p>
            <button onClick={handleCheckout}>Checkout</button>
          </div>
        </>
      )}
    </div>
  );
}
