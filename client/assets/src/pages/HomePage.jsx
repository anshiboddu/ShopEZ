import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import API from '../api/axios.js';
import { getDemoProducts } from '../utils/demoData.js';
import { ShoppingBag, Sparkles, SlidersHorizontal, Search } from 'lucide-react';

const HomePage = ({ onCartChange }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search, category, sort states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('Featured');

  // Load products list on mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const { data } = await API.get('/products');
        setProducts(data);
        setFilteredProducts(data);
      } catch (err) {
        console.warn("API products call failed, fallback to demo data:", err);
        const items = getDemoProducts();
        setProducts(items);
        setFilteredProducts(items);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Sync products when filters change
  useEffect(() => {
    let result = [...products];

    // Search query filter
    if (searchQuery.trim() !== '') {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      result = result.filter((p) => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Sorting algorithm
    if (sortBy === 'PriceLowHigh') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'PriceHighLow') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'Rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    setFilteredProducts(result);
  }, [searchQuery, selectedCategory, sortBy, products]);

  const categories = ['All', 'Electronics', 'Footwear', 'Accessories', 'Fashion', 'Furniture'];

  return (
    <div className="font-sans min-h-screen bg-[#fcfaf7] pb-12">
      
      {/* Visual Elegant Hero Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mb-4">
        <section className="bg-[#ecebe4] rounded-[32px] overflow-hidden flex flex-col md:flex-row relative shadow-sm min-h-[320px]">
          <div className="flex-1 flex flex-col justify-center p-8 sm:p-12 z-10">
            <span className="text-[#5a5a40] font-semibold tracking-widest text-[#5a5a40] text-xs uppercase mb-3">
              New Collection 2024
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif leading-tight text-[#2d2d23] mb-4">
              Essential Comforts <br/>for Daily Life
            </h1>
            <p className="text-sm text-[#7c7c6a] max-w-lg font-light mb-6 leading-relaxed">
              Experience lightning fast checkout speeds, immersive admin controls, and flawless curated essentials for your home on the ShopEZ collegiate capstone.
            </p>
            <a
              href="#catalog"
              className="w-fit px-8 py-3 bg-[#d4a373] text-white rounded-full font-medium hover:bg-[#c39462] transition-colors shadow-lg shadow-[#d4a373]/20 text-sm"
            >
              Explore Shop
            </a>
          </div>
          
          {/* Aesthetic Decor container */}
          <div className="hidden md:flex w-1/3 bg-[#d9d9cf] items-center justify-center relative p-6">
            <div className="w-48 h-64 bg-[#fcfaf7] rounded-full flex flex-col items-center justify-center p-6 text-center transform translate-y-8 rotate-12 shadow-xl shrink-0">
              <div className="w-20 h-20 bg-[#ecebe4] rounded-full mb-4 flex items-center justify-center text-[#5a5a40]">
                <Sparkles size={28} />
              </div>
              <div className="h-2 w-16 bg-[#ecebe4] rounded mb-2"></div>
              <div className="h-2 w-10 bg-[#ecebe4] rounded opacity-60"></div>
            </div>
            {/* Absolute badge */}
            <span className="absolute top-4 right-4 bg-white/70 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold text-[#5a5a40] uppercase tracking-wider border border-[#ece7e1]">
              15% Off Organic Essentials
            </span>
          </div>
        </section>
      </div>

      {/* Main Catalog Area */}
      <main id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        
        {/* Search, Categorization and Filtering Bar */}
        <div className="bg-white border border-[#ece7e1] rounded-[24px] p-4 sm:p-5 shadow-sm mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Search bar inside container */}
          <div className="relative flex-grow max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7c6a]" size={16} />
            <input
              type="text"
              placeholder="Search organic goods, minimalist furniture..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-none bg-[#f5f2ed] text-[#2d2d23] placeholder-[#7c7c6a] focus:ring-2 focus:ring-[#5a5a40] focus:outline-none text-sm font-sans"
            />
          </div>

          {/* Filtering operations action controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2 text-[11px] font-bold text-[#7c7c6a] uppercase tracking-wider">
              <SlidersHorizontal size={12} />
              <span>Sort By:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-[#ece7e1] bg-white px-4 py-2 rounded-full text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#5a5a40] hover:bg-[#f5f2ed] text-[#424237] transition cursor-pointer"
            >
              <option value="Featured">Featured</option>
              <option value="PriceLowHigh">Price: Low to High</option>
              <option value="PriceHighLow">Price: High to Low</option>
              <option value="Rating">Top Rated</option>
            </select>
          </div>

        </div>

        {/* Category Pill Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-8 select-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs font-semibold transition duration-200 cursor-pointer border ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? 'bg-[#5a5a40] border-[#5a5a40] text-white shadow-md shadow-[#5a5a40]/20'
                  : 'bg-white border-[#ece7e1] hover:border-[#7c7c6a] text-[#7c7c6a] hover:text-[#5a5a40]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Catalog Showcase list */}
        {loading ? (
          <Loader size="lg" />
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#ece7e1] rounded-[24px] flex flex-col items-center justify-center p-12 text-center shadow-sm">
            <div className="bg-[#f5f2ed] text-[#5a5a5a] p-4 rounded-full mb-4">
              <ShoppingBag size={32} />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2d2d23] mb-1">No products match your terms</h3>
            <p className="text-sm text-[#7c7c6a] max-w-sm leading-relaxed">
              We couldn't locate anything. Try cleaning your filters or adjusting your search phrase.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filteredProducts.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                onCartChange={onCartChange}
              />
            ))}
          </div>
        )}

      </main>

    </div>
  );
};

export default HomePage;
