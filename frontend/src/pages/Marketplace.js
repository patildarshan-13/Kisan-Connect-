import React, { useState, useEffect } from 'react';
import { apiClient } from '../context/AuthContext';
import { Store, Search, Plus, X, ShoppingCart, Filter, Loader2, Package, Tag } from 'lucide-react';

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(null);
  const [addForm, setAddForm] = useState({ name: '', description: '', price: '', category: 'Vegetables', quantity: '', unit: 'kg', image_url: '' });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');

  const categories = ['All', 'Vegetables', 'Fruits', 'Grains', 'Supplies'];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (search) params.search = search;
      const { data } = await apiClient.get('/api/products', { params });
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddError('');
    try {
      await apiClient.post('/api/products', {
        ...addForm,
        price: parseFloat(addForm.price),
        quantity: parseInt(addForm.quantity),
      });
      setShowAdd(false);
      setAddForm({ name: '', description: '', price: '', category: 'Vegetables', quantity: '', unit: 'kg', image_url: '' });
      fetchProducts();
    } catch (err) {
      setAddError(err.response?.data?.detail || 'Failed to add product');
    } finally {
      setAddLoading(false);
    }
  };

  const handleBuy = async (productId) => {
    setCheckoutLoading(productId);
    try {
      const { data } = await apiClient.post('/api/payments/checkout', {
        product_id: productId,
        quantity: 1,
        origin_url: window.location.origin,
      });
      if (data.url) window.location.href = data.url;
    } catch (err) {
      alert(err.response?.data?.detail || 'Checkout failed');
    } finally {
      setCheckoutLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-12 px-6 md:px-12" data-testid="marketplace-page">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 mb-3">
              <Store className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-semibold text-blue-600 tracking-[0.15em] uppercase">Marketplace</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#1B2624]">Farm Marketplace</h1>
            <p className="mt-1 text-[#5C6B68] font-medium">Buy fresh produce directly from farmers.</p>
          </div>
          <button onClick={() => setShowAdd(true)} data-testid="add-product-button"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <form onSubmit={handleSearch} className="flex-1 relative" data-testid="marketplace-search-form">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6B68]" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              data-testid="marketplace-search-input"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-white text-sm font-medium text-[#1B2624] placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="Search products..." />
          </form>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map(c => (
              <button key={c} onClick={() => setCategory(c)} data-testid={`category-${c.toLowerCase()}`}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                  category === c ? 'bg-primary text-white' : 'bg-white border border-border text-[#5C6B68] hover:border-primary hover:text-primary'
                }`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-border" data-testid="no-products">
            <Package className="w-14 h-14 text-[#5C6B68]/30 mx-auto mb-4" />
            <p className="text-[#5C6B68] font-medium">No products found. Try a different search or category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="products-grid">
            {products.map(p => (
              <div key={p._id} data-testid={`product-card-${p._id}`}
                className="bg-white rounded-2xl border border-border overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group">
                <div className="aspect-[4/3] overflow-hidden bg-background">
                  <img src={p.image_url || 'https://images.unsplash.com/photo-1458917524587-d3236cc8c2c8?crop=entropy&cs=srgb&fm=jpg&q=85'}
                    alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-heading font-semibold text-[#1B2624] line-clamp-1">{p.name}</h3>
                    <span className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {p.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C6B68] line-clamp-2 mb-3">{p.description}</p>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="font-heading text-xl font-bold text-[#1B2624]">Rs {p.price}</span>
                      <span className="text-xs text-[#5C6B68] ml-1">/{p.unit}</span>
                    </div>
                    <span className="text-xs text-[#5C6B68]">{p.quantity} {p.unit} available</span>
                  </div>
                  <button onClick={() => handleBuy(p._id)} disabled={checkoutLoading === p._id}
                    data-testid={`buy-${p._id}`}
                    className="w-full py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60">
                    {checkoutLoading === p._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
                    {checkoutLoading === p._id ? 'Processing...' : 'Buy Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Product Modal */}
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" data-testid="add-product-modal">
            <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-xl font-bold text-[#1B2624]">Add Product</h2>
                <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-lg hover:bg-background transition-colors" data-testid="close-add-modal">
                  <X className="w-5 h-5 text-[#5C6B68]" />
                </button>
              </div>
              {addError && <div className="mb-4 p-3 rounded-xl bg-danger/10 text-danger text-sm font-medium">{addError}</div>}
              <form onSubmit={handleAddProduct} className="space-y-4" data-testid="add-product-form">
                <div>
                  <label className="block text-sm font-semibold text-[#1B2624] mb-1">Product Name</label>
                  <input type="text" value={addForm.name} onChange={e => setAddForm(p => ({ ...p, name: e.target.value }))} required
                    data-testid="add-product-name" className="w-full px-4 py-3 rounded-xl border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" placeholder="e.g. Fresh Tomatoes" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1B2624] mb-1">Description</label>
                  <textarea value={addForm.description} onChange={e => setAddForm(p => ({ ...p, description: e.target.value }))} required rows={3}
                    data-testid="add-product-description" className="w-full px-4 py-3 rounded-xl border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none" placeholder="Describe your product" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1B2624] mb-1">Price (Rs)</label>
                    <input type="number" step="0.01" value={addForm.price} onChange={e => setAddForm(p => ({ ...p, price: e.target.value }))} required
                      data-testid="add-product-price" className="w-full px-4 py-3 rounded-xl border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" placeholder="45.00" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1B2624] mb-1">Category</label>
                    <select value={addForm.category} onChange={e => setAddForm(p => ({ ...p, category: e.target.value }))}
                      data-testid="add-product-category" className="w-full px-4 py-3 rounded-xl border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary appearance-none">
                      {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#1B2624] mb-1">Quantity</label>
                    <input type="number" value={addForm.quantity} onChange={e => setAddForm(p => ({ ...p, quantity: e.target.value }))} required
                      data-testid="add-product-quantity" className="w-full px-4 py-3 rounded-xl border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" placeholder="100" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#1B2624] mb-1">Unit</label>
                    <select value={addForm.unit} onChange={e => setAddForm(p => ({ ...p, unit: e.target.value }))}
                      data-testid="add-product-unit" className="w-full px-4 py-3 rounded-xl border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary appearance-none">
                      {['kg', 'dozen', 'piece', 'bag', 'litre'].map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1B2624] mb-1">Image URL (Optional)</label>
                  <input type="url" value={addForm.image_url} onChange={e => setAddForm(p => ({ ...p, image_url: e.target.value }))}
                    data-testid="add-product-image" className="w-full px-4 py-3 rounded-xl border border-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" placeholder="https://..." />
                </div>
                <button type="submit" disabled={addLoading} data-testid="submit-add-product"
                  className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                  {addLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  {addLoading ? 'Adding...' : 'Add Product'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
