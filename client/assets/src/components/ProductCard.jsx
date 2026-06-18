import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart } from 'lucide-react';
import API from '../api/axios.js';
import { AuthContext } from '../context/AuthContext.jsx';
import { getDemoCart, saveDemoCart } from '../utils/demoData.js';

const ProductCard = ({ product, onCartChange }) => {
  const { user } = useContext(AuthContext);
  const { name, category, price, rating, image, stock, numReviews = 25 } = product;
  const pId = product._id || product.id || '';

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Prevent navigating to detail page on clicking Add to Cart
    e.stopPropagation();

    if (stock <= 0) return;

    if (user) {
      try {
        await API.post('/cart', { productId: pId, quantity: 1 });
      } catch (err) {
        console.error("Backend add to cart failed from ProductCard:", err);
      }
    }

    let cart = getDemoCart();
    const existingIndex = cart.findIndex((item) => item.productId === pId);

    if (existingIndex !== -1) {
      // Check stock limit
      if (cart[existingIndex].quantity < stock) {
        cart[existingIndex].quantity += 1;
      }
    } else {
      cart.push({
        productId: pId,
        name: name,
        price: price,
        image: image,
        quantity: 1,
        stock: stock,
      });
    }

    saveDemoCart(cart);
    
    // Trigger callback to refresh the Nav cart count
    if (onCartChange) {
      onCartChange();
    }
  };

  return (
    <div className="bg-white border border-[#ece7e1] rounded-[24px] overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col h-full group font-sans">
      
      {/* Image Container with Hover Zoom */}
      <Link to={`/product/${pId}`} className="relative block aspect-[4/3] overflow-hidden bg-[#f5f2ed] shrink-0">
        <img
          src={image || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600"}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-[10px] font-bold text-[#5a5a40] px-3 py-1 rounded-full shadow-sm uppercase tracking-wider border border-[#ece7e1]">
          {category}
        </span>
        {stock <= 0 && (
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-red-700/90 text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Content wrapper */}
      <div className="p-5 flex flex-col flex-grow">
        
        {/* Star reviews */}
        <div className="flex items-center space-x-1.5 mb-2">
          <div className="flex items-center text-[#d4a373]">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={12}
                className={i < Math.floor(rating || 4) ? "fill-current text-[#d4a373]" : "text-[#ecebe4]"}
              />
            ))}
          </div>
          <span className="text-[11px] text-[#7c7c6a] font-medium">
            ({numReviews})
          </span>
        </div>

        {/* Title links */}
        <Link to={`/product/${pId}`} className="block hover:text-[#5a5a40] transition duration-150 mb-2 flex-grow">
          <h3 className="text-sm font-medium text-[#2d2d23] font-serif leading-snug line-clamp-2">
            {name}
          </h3>
        </Link>

        {/* Price and Action Button */}
        <div className="flex items-center justify-between pt-3 mt-auto border-t border-[#ece7e1]">
          <div className="flex flex-col">
            <span className="text-[10px] text-[#7c7c6a] uppercase tracking-wider font-medium">Price</span>
            <span className="text-lg font-serif font-bold text-[#5a5a40]">
              ${price.toLocaleString()}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={stock <= 0}
            className={`flex items-center justify-center p-2.5 rounded-full transition-all duration-250 ${
              stock > 0
                ? "bg-[#5a5a40] text-white hover:bg-[#4a4a34] shadow-md shadow-[#5a5a40]/10"
                : "bg-[#ecebe4] text-[#7c7c6a] cursor-not-allowed"
            }`}
            title={stock > 0 ? "Add to Cart" : "Out of Stock"}
          >
            <ShoppingCart size={14} />
          </button>
        </div>

      </div>

    </div>
  );
};

export default ProductCard;
