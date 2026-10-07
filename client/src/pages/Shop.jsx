import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Filter, X } from 'lucide-react';
import ProduceCard from '../components/customer/ProduceCard';
import api from '../services/api';
import { getStoredFarmerProducts, defaultTamilNaduFarmerProducts } from '../utils/productStorage';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const isOrganicOnly = searchParams.get('organic') === 'true';
  const sortBy = searchParams.get('sort') || 'newest';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (selectedCategory) queryParams.append('category', selectedCategory);
        if (searchQuery) queryParams.append('search', searchQuery);
        if (isOrganicOnly) queryParams.append('organic', 'true');
        if (sortBy) queryParams.append('sort', sortBy);

        const [prodRes, catRes] = await Promise.all([
          api.get(`/products?${queryParams.toString()}`),
          api.get('/admin/categories')
        ]);

        const localProducts = getStoredFarmerProducts();
        if (prodRes.data?.success && Array.isArray(prodRes.data?.data?.products) && prodRes.data.data.products.length > 0) {
          // Merge server products with local farmer hub products
          const serverProds = prodRes.data.data.products;
          const merged = [...serverProds];
          localProducts.forEach(lp => {
            if (!merged.some(p => p._id === lp._id || p.title === lp.title)) {
              merged.push(lp);
            }
          });
          setProducts(merged);
        } else {
          setProducts(localProducts && localProducts.length > 0 ? localProducts : defaultTamilNaduFarmerProducts);
        }
        
        if (catRes.data?.success) setCategories(catRes.data.data.categories);
      } catch (err) {
        const localProducts = getStoredFarmerProducts();
        setProducts(localProducts && localProducts.length > 0 ? localProducts : defaultTamilNaduFarmerProducts);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCategory, searchQuery, isOrganicOnly, sortBy]);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Farm Produce Marketplace</h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Showing {products.length} fresh harvests available for pre-booking and instant delivery.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Organic Filter Toggle */}
          <button
            onClick={() => updateFilter('organic', isOrganicOnly ? '' : 'true')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              isOrganicOnly
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            🌿 Organic Only
          </button>

          {/* Sort Selector */}
          <select
            value={sortBy}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="newest">Sort by Newest Harvest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => updateFilter('category', '')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            !selectedCategory
              ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Produce
        </button>
        {categories.map((c) => (
          <button
            key={c._id || c.slug}
            onClick={() => updateFilter('category', c.slug)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === c.slug
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-slate-200 h-80 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Filter className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Produce Listings Found</h3>
          <p className="text-xs text-slate-500">
            Try adjusting your search query, clearing category filters, or turning off the organic filter.
          </p>
          <button
            onClick={() => setSearchParams({})}
            className="inline-block mt-2 px-4 py-2 bg-brand-600 text-white font-bold text-xs rounded-xl shadow-sm"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProduceCard key={product._id} product={product} />
          ))}
        </div>
      )}

    </div>
  );
};

const demoShopProducts = defaultTamilNaduFarmerProducts;

export default Shop;
