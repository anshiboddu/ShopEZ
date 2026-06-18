import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios.js';
import { getDemoProducts, saveDemoProducts } from '../../utils/demoData.js';
import { Package, Trash2, Edit, Plus, ArrowLeft, Search, Star } from 'lucide-react';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await API.get('/products');
        setProducts(data);
        setFilteredProducts(data);
      } catch (err) {
        console.warn("API products collection load failed, using local fallback:", err);
        const list = getDemoProducts();
        setProducts(list);
        setFilteredProducts(list);
      }
    };
    fetchProducts();
  }, []);

  // Update filtered list when search changes
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredProducts(products);
    } else {
      const q = searchQuery.toLowerCase();
      const filtered = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p._id && p._id.toLowerCase().includes(q)) ||
          (p.id && String(p.id).toLowerCase().includes(q))
      );
      setFilteredProducts(filtered);
    }
  }, [searchQuery, products]);

  const handleDelete = async (productId) => {
    if (window.confirm("Are you absolutely sure you want to delete this product from the ShopEZ database?")) {
      try {
        await API.delete(`/products/${productId}`);
      } catch (err) {
        console.error("API product deletion failed:", err);
      }
      const updated = products.filter((p) => (p._id !== productId && p.id !== productId));
      setProducts(updated);
      saveDemoProducts(updated);
    }
  };

  return (
    <div className="font-sans min-h-screen bg-slate-50/50 pb-16 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link Breadcrumbs */}
        <div className="mb-6">
          <Link
            to="/admin"
            className="inline-flex items-center space-x-1.5 text-slate-500 hover:text-indigo-600 font-medium text-sm transition"
          >
            <ArrowLeft size={16} />
            <span>Back to Admin Dashboard</span>
          </Link>
        </div>

        {/* Header Block Grid */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-4 border-b border-slate-200/50 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2.5">
              <Package size={26} className="text-indigo-600" />
              <span>Catalog & Product Administration</span>
            </h1>
            <p className="text-slate-400 font-light text-sm mt-1">
              Add catalog entries, rewrite specifications, adjust pricing limits, and clean inventory
            </p>
          </div>

          <Link
            to="/admin/products/add"
            className="inline-flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-5 rounded-2xl shadow transition cursor-pointer shrink-0"
          >
            <Plus size={18} />
            <span>Create Product</span>
          </Link>
        </div>

        {/* Filter Controls Row */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm mb-6 flex items-center">
          <div className="relative flex-grow max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search products by SKU, category or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 text-sm placeholder-slate-400"
            />
          </div>
        </div>

        {/* Products Table Wrapper */}
        <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 text-slate-405 font-medium">No products match your terms.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150 text-xs font-bold text-slate-500 uppercase tracking-wider select-none">
                    <th className="py-4 px-6">Product Details</th>
                    <th className="py-4 px-6">SKU / ID</th>
                    <th className="py-4 px-6">Category</th>
                    <th className="py-4 px-6 text-right">Price</th>
                    <th className="py-4 px-6 text-center">Stock</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredProducts.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/50 transition">
                      
                      {/* Image + Title */}
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-4">
                          <img
                            src={p.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                            alt={p.name}
                            className="w-11 h-11 object-cover rounded-xl bg-slate-50 shrink-0 border border-slate-100"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 max-w-xs md:max-w-sm">
                            <span className="font-bold text-slate-800 block truncate leading-tight mb-1">{p.name}</span>
                            <span className="text-[10px] text-slate-400 font-medium flex items-center space-x-0.5">
                              <Star size={10} className="fill-amber-400 text-amber-400/90" />
                              <span>{p.rating || 4.5} rating</span>
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* SKU / ID */}
                      <td className="py-4 px-6">
                        <span className="text-xs font-mono font-bold text-slate-400 uppercase bg-slate-100 px-2 py-1 rounded-lg select-all">
                          {p._id}
                        </span>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-6 text-slate-600 font-semibold">{p.category}</td>

                      {/* Price */}
                      <td className="py-4 px-6 text-right font-bold text-slate-800">${p.price.toLocaleString()}</td>

                      {/* Stock Status quantity */}
                      <td className="py-4 px-6 text-center">
                        {p.stock > 0 ? (
                          <span className="inline-flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                            {p.stock} units
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-xs font-semibold text-red-700 bg-red-50 px-2.5 py-1 rounded-full border border-red-105 animate-pulse">
                            Stock Empty
                          </span>
                        )}
                      </td>

                      {/* Editing delete trigger actions column */}
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center space-x-2">
                          <Link
                            to={`/admin/products/edit/${p._id}`}
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100/50 rounded-xl transition"
                            title="Edit specifications"
                          >
                            <Edit size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(p._id)}
                            className="p-2 text-slate-350 hover:text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100/50 rounded-xl transition cursor-pointer"
                            title="Delete Item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminProducts;
