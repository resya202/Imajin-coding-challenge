// src/pages/HomePage.jsx
import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (sort) params.set('sort', sort);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);

      const qs = params.toString();
      const data = await apiFetch(`/products${qs ? `?${qs}` : ''}`);
      setProducts(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    loadProducts();
  };

  return (
    <div className="page">
      <div className="filter-section">
        <div className="filters-panel">
          <div className="filters-header">
            <div>
              <h1>Products</h1>
              <p>Browse and filter items from the marketplace.</p>
            </div>
          </div>

          <form className="filters-grid" onSubmit={handleSubmit}>
            <div className="filter-field">
              <label>Search</label>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product..."
              />
            </div>

            <div className="filter-field">
              <label>Sort by</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>

            <div className="filter-field">
              <label>Min price</label>
              <input
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="e.g. 100000"
              />
            </div>

            <div className="filter-field">
              <label>Max price</label>
              <input
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="e.g. 1000000"
              />
            </div>

            <div className="filter-actions">
              <button type="submit" className="filters-button">
                Search
              </button>
            </div>
          </form>
        </div>
      </div>

      {loading && <p>Loading...</p>}

      <div className="products-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
        {!loading && products.length === 0 && <p>No products found.</p>}
      </div>
    </div>
  );
}
