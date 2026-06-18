import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Loader from '../components/Loader.jsx';
import API from '../api/axios.js';
import { AuthContext } from '../context/AuthContext.jsx';
import { getDemoProducts, getDemoCart, saveDemoCart } from '../utils/demoData.js';
import { ArrowLeft, Star, ShoppingCart, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';

const ProductDetailPage = ({ onCartChange }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        console.warn("API product detail call failed, fallback to demo data:", err);
        const items = getDemoProducts();
        const found = items.find((p) => p._id === id || p.id === id);
        if (found) {
          setProduct(found);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleQuantityChange = (val) => {
    if (!product) return;
    const limit = product.stock || 1;
    let num = parseInt(val, 10);
    if (isNaN(num) || num < 1) num = 1;
    if (num > limit) num = limit;
    setQuantity(num);
  };

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;

    const productId = product._id || product.id;

    if (user) {
      try {
        await API.post('/cart', { productId, quantity });
      } catch (err) {
        console.error("Backend add to cart failed:", err);
      }
    }

    let cart = getDemoCart();
    const existingIndex = cart.findIndex((item) => item.productId === productId);

    if (existingIndex !== -1) {
      const prospectiveQty = cart[existingIndex].quantity + quantity;
      // Cap at stock limit
      cart[existingIndex].quantity = prospectiveQty > product.stock ? product.stock : prospectiveQty;
    } else {
      cart.push({
        productId: productId,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity,
        stock: product.stock,
      });
    }

    saveDemoCart(cart);
    
    if (onCartChange) {
      onCartChange();
    }

    // Trigger success notification banner
    setAddedMessage(true);
    setTimeout(() => {
      setAddedMessage(false);
    }, 3000);
  };

  if (loading) {
    return <Loader size="lg" />;
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center font-sans">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Product Not Found</h2>
        <p className="text-slate-500 mb-6">The product you are trying to view does not exist in our system catalog.</p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-xl transition shadow-md"
        >
          <ArrowLeft size={16} />
          <span>Return Home</span>
        </Link>
      </div>
    );
  }

  const { name, category, price, rating, image, stock, description, numReviews = 25 } = product;

  return (
    <div className="font-sans min-h-screen bg-[#fcfaf7] pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Navigation Breadcrumbs Breadcrumb Back Button */}
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center space-x-1.5 text-[#7c7c6a] hover:text-[#5a5a40] font-medium text-sm transition"
          >
            <ArrowLeft size={16} />
            <span>Back to Products</span>
          </Link>
        </div>

        {/* Product Card Container Grid */}
        <div className="bg-white border border-[#ece7e1] rounded-[32px] p-6 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-10">
          
          {/* Main Hero Product Image column */}
          <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#f5f2ed] border border-[#ece7e1]">
            <img
              src={image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"}
              alt={name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <span className="absolute top-4 left-4 bg-white/95 backdrop-blur text-[10px] font-bold text-[#5a5a40] px-3.5 py-1.5 rounded-full shadow-sm tracking-wider uppercase border border-[#ece7e1]">
              {category}
            </span>
          </div>

          {/* Right text layout metadata column */}
          <div className="flex flex-col justify-center">
            
            {/* Reviews structure */}
            <div className="flex items-center space-x-1 mb-3">
              <div className="flex items-center text-[#d4a373]">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={i < Math.floor(rating || 4) ? "fill-current text-[#d4a373]" : "text-[#ecebe4]"}
                  />
                ))}
              </div>
              <span className="text-xs text-[#7c7c6a] font-semibold pl-1">
                {rating || 4.5} out of 5 ({numReviews} verified buyers)
              </span>
            </div>

            {/* Title display */}
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#2d2d23] tracking-tight leading-tight mb-4">
              {name}
            </h1>

            {/* Price section */}
            <div className="flex items-baseline space-x-3 mb-6 bg-[#f5f2ed] border border-[#ece7e1] rounded-2xl p-4">
              <span className="text-3xl font-bold font-serif text-[#5a5a40]">${price.toLocaleString()}</span>
              <span className="text-xs text-[#7c7c6a] font-light">Tax included. Delivery computed at checkout</span>
            </div>

            {/* Full product descriptions body */}
            <div className="mb-6">
              <h4 className="text-[10px] font-bold text-[#7c7c6a] uppercase tracking-wider mb-2 font-serif">Description</h4>
              <p className="text-[#434338] text-sm font-light leading-relaxed">
                {description || "Explore this bespoke modern catalog release. Includes standard collegiate grading evaluation standards, fully structured databases, custom fields, and optimized layout assets."}
              </p>
            </div>

            {/* Stock indicators */}
            <div className="flex items-center mb-6">
              <span className="text-[10px] font-bold text-[#7c7c6a] uppercase tracking-wider mr-3">Status:</span>
              {stock > 0 ? (
                <span className="inline-flex items-center text-emerald-700 bg-emerald-50 px-3.5 py-1 rounded-full text-xs font-semibold border border-emerald-100 animate-pulse">
                  {stock} Items left in Stock
                </span>
              ) : (
                <span className="inline-flex items-center text-red-700 bg-red-50 px-3.5 py-1 rounded-full text-xs font-semibold border border-red-100">
                  Currently Out of Stock
                </span>
              )}
            </div>

            {/* Cart checkout modifiers */}
            {stock > 0 && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 border-t border-[#ece7e1]">
                
                {/* Quantity adjuster */}
                <div className="flex items-center space-x-2 shrink-0">
                  <span className="text-[10px] font-bold text-[#7c7c6a] uppercase tracking-wider mr-2">Qty:</span>
                  <div className="flex items-center border border-[#ece7e1] rounded-full overflow-hidden shadow-sm bg-white">
                    <button
                      onClick={() => handleQuantityChange(quantity - 1)}
                      className="px-3.5 py-2 text-[#7c7c6a] hover:bg-[#f5f2ed] hover:text-[#5a5a40] transition"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => handleQuantityChange(e.target.value)}
                      className="w-12 text-center text-sm font-bold text-[#5a5a40] bg-transparent focus:outline-none border-none py-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      onClick={() => handleQuantityChange(quantity + 1)}
                      className="px-3.5 py-2 text-[#7c7c6a] hover:bg-[#f5f2ed] hover:text-[#5a5a40] transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Submit addToCart */}
                <button
                  onClick={handleAddToCart}
                  className="flex-grow bg-[#5a5a40] hover:bg-[#4a4a34] text-white font-bold py-3.5 px-6 rounded-full flex items-center justify-center space-x-2 shadow-md shadow-[#5a5a40]/10 transition duration-150"
                >
                  <ShoppingCart size={16} />
                  <span>Add to Shopping Cart</span>
                </button>
              </div>
            )}

            {/* Added message animation banner feedback */}
            {addedMessage && (
              <div className="mt-4 bg-emerald-50 border border-emerald-100 text-emerald-800 p-3.5 rounded-2xl text-center text-xs font-semibold animate-bounce shadow-sm">
                Success! {quantity} x {name} successfully loaded into your cart.
              </div>
            )}

            {/* Bullet Quality Guarantee features */}
            <div className="grid grid-cols-3 gap-3 border-t border-[#ece7e1] pt-6 mt-6">
              <div className="flex flex-col items-center text-center p-3.5 bg-[#f5f2ed] rounded-[18px] border border-[#ece7e1]">
                <Truck size={18} className="text-[#5a5a40] mb-1" />
                <span className="text-[10px] font-bold text-[#2d2d23]">Free Shipping</span>
                <span className="text-[9px] text-[#7c7c6a]">On all store orders</span>
              </div>
              <div className="flex flex-col items-center text-center p-3.5 bg-[#f5f2ed] rounded-[18px] border border-[#ece7e1]">
                <RefreshCcw size={18} className="text-[#5a5a40] mb-1" />
                <span className="text-[10px] font-bold text-[#2d2d23]">Easy Returns</span>
                <span className="text-[9px] text-[#7c7c6a]">30 day absolute policy</span>
              </div>
              <div className="flex flex-col items-center text-center p-3.5 bg-[#f5f2ed] rounded-[18px] border border-[#ece7e1]">
                <ShieldCheck size={18} className="text-[#5a5a40] mb-1" />
                <span className="text-[10px] font-bold text-[#2d2d23]">100% Certified</span>
                <span className="text-[9px] text-[#7c7c6a]">Original guarantees</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductDetailPage;
