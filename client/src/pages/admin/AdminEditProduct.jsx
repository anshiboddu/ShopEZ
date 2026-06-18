import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import API from '../../api/axios.js';
import { getDemoProducts, saveDemoProducts } from '../../utils/demoData.js';
import { Edit3, ArrowLeft, Image, Save, AlertCircle } from 'lucide-react';
import Loader from '../../components/Loader.jsx';

const AdminEditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // States of product fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/products/${id}`);
        setName(data.name);
        setCategory(data.category);
        setPrice(data.price.toString());
        setStock(data.stock.toString());
        setImage(data.image || '');
        setDescription(data.description || '');
      } catch (err) {
        console.warn("API load product failed, using fallback:", err);
        const list = getDemoProducts();
        const found = list.find((p) => p._id === id || p.id === id);

        if (found) {
          setName(found.name);
          setCategory(found.category);
          setPrice(found.price.toString());
          setStock(found.stock.toString());
          setImage(found.image || '');
          setDescription(found.description || '');
        } else {
          setError('Product not found in Local Database.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Pre-flight checks
    if (!name || !price || !stock || !description) {
      setError('Please populate all required fields.');
      return;
    }

    const pNum = parseFloat(price);
    const sNum = parseInt(stock, 10);

    if (isNaN(pNum) || pNum <= 0) {
      setError('Price value must be a valid number greater than zero.');
      return;
    }

    if (isNaN(sNum) || sNum < 0) {
      setError('Stock availability must be a valid integer greater than or equal to zero.');
      return;
    }

    // Default image if empty
    const imgUrl = image.trim() !== '' ? image.trim() : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

    try {
      const payload = {
        name: name.trim(),
        category: category,
        price: pNum,
        stock: sNum,
        image: imgUrl,
        description: description.trim(),
      };

      try {
        await API.put(`/products/${id}`, payload);
      } catch (err) {
        console.error("API product edit put failed:", err);
      }

      // Local Sync / Fallback Update
      const products = getDemoProducts();
      const updated = products.map((p) => {
        if (p._id === id || p.id === id) {
          return {
            ...p,
            ...payload
          };
        }
        return p;
      });

      saveDemoProducts(updated);

      // Redirect straight back to Inventory management List page
      navigate('/admin/products');
    } catch (err) {
      console.error(err);
      setError('Crashed saving parameters. Please evaluate.');
    }
  };

  const categories = ['Electronics', 'Footwear', 'Accessories', 'Fashion', 'Furniture'];

  if (loading) {
    return <Loader size="lg" />;
  }

  return (
    <div className="font-sans min-h-screen bg-slate-50/50 pb-16 pt-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to="/admin/products"
            className="inline-flex items-center space-x-1.5 text-slate-500 hover:text-indigo-600 font-medium text-sm transition"
          >
            <ArrowLeft size={16} />
            <span>Cancel and Return to Catalog</span>
          </Link>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2.5 mb-8">
          <Edit3 size={26} className="text-indigo-600" />
          <span>Edit Product Specification</span>
        </h1>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-850 p-4 rounded-xl flex items-start space-x-2 text-xs font-semibold">
              <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* Title / Name */}
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Product Title / Name *
              </label>
              <input
                type="text"
                required
                placeholder="Product title"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-205 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400 font-sans tracking-tight"
              />
            </div>

            {/* Category selection */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Category Selection *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-205 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-650 rounded-xl text-sm font-semibold hover:bg-slate-50 transition cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Price column */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Unit Cost Price Tag *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">$</span>
                <input
                  type="number"
                  required
                  step="0.01"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 border border-slate-205 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
            </div>

            {/* Inventory count */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Stock Inventory Count *
              </label>
              <input
                type="number"
                required
                placeholder="25"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-205 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>

            {/* Image URL path */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Display Image URL</span>
                <span className="text-[9px] text-slate-404 font-normal lowercase italic">Unsplash/direct URLs preferred</span>
              </label>
              <div className="relative">
                <Image className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-404" size={16} />
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-205 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm"
                />
              </div>
            </div>

            {/* Full product description detailed */}
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Product Description Review *
              </label>
              <textarea
                required
                rows={4}
                placeholder="Specifications breakdown description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-205 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400 font-sans tracking-tight"
              />
            </div>

          </div>

          {/* Form Actions Submit Button */}
          <div className="border-t border-slate-100 pt-6 mt-4 flex items-center space-x-3 justify-end">
            <Link
              to="/admin/products"
              className="px-5 py-3 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold rounded-xl transition text-xs uppercase"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-slate-900 text-white font-bold py-3 px-6 rounded-xl shadow uppercase tracking-wider text-xs transition duration-150 cursor-pointer"
            >
              <Save size={14} />
              <span>Update Specifications</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default AdminEditProduct;
