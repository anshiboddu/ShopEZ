import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { ShoppingBag, Laptop, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  const { isDemoMode } = useContext(AuthContext);

  return (
    <footer className="bg-white border-t border-[#ece7e1] text-[#434338] font-sans mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo Column */}
          <div className="space-y-4 col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2">
              <div className="bg-[#5a5a40] text-white p-1.5 rounded-lg">
                <ShoppingBag size={18} />
              </div>
              <span className="text-xl font-serif font-bold text-[#5a5a40] tracking-tight">
                ShopEZ
              </span>
            </div>
            <p className="text-sm text-[#7c7c6a] max-w-sm font-light leading-relaxed">
              ShopEZ is a robust student e-commerce platform featuring active state management, beautiful item catalogs, real-time checkout simulation, and fully functional back-office administration. Handpicked for comfort and modern living.
            </p>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 className="text-[#2d2d23] text-xs font-bold tracking-widest uppercase mb-4 font-serif">Quick Links</h4>
            <ul className="space-y-2.5 text-sm font-light">
              <li>
                <a href="/" className="text-[#7c7c6a] hover:text-[#5a5a40] transition duration-150">Home Products</a>
              </li>
              <li>
                <a href="/cart" className="text-[#7c7c6a] hover:text-[#5a5a40] transition duration-150">My Shopping Cart</a>
              </li>
              <li>
                <a href="/my-orders" className="text-[#7c7c6a] hover:text-[#5a5a40] transition duration-150">Order Status History</a>
              </li>
              <li>
                <a href="/login" className="text-[#7c7c6a] hover:text-[#5a5a40] transition duration-150">Sign In Access</a>
              </li>
            </ul>
          </div>

          {/* Status Overlay Info */}
          <div>
            <h4 className="text-[#2d2d23] text-xs font-bold tracking-widest uppercase mb-4 font-serif">Platform Status</h4>
            <div className="space-y-3">
              <div className="bg-[#f5f2ed] border border-[#ece7e1] rounded-xl p-3 text-xs leading-relaxed flex items-start space-x-2 md:max-w-[240px]">
                <Laptop size={16} className="text-[#7c7c6a] mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-[#2d2d23] block">API Environment</span>
                  <span className="text-[11px] text-[#5a5a40] font-mono">http://localhost:5001</span>
                </div>
              </div>

              <div className="bg-[#f5f2ed] border border-[#ece7e1] rounded-xl p-3 text-xs leading-relaxed flex items-start space-x-2 md:max-w-[240px]">
                <ShieldCheck size={16} className="text-[#d4a373] mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-[#2d2d23] block">Sandbox Status</span>
                  <span className="text-[11px] text-[#5a5a40] font-medium">
                    Live Demo Database Active!
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#ece7e1] mt-10 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-[#7c7c6a] font-light">
          <p className="text-[#9a9a8c]">
            &copy; {new Date().getFullYear()} ShopEZ. Built for Modern Living.
          </p>
          <p className="flex items-center space-x-1 mt-2 md:mt-0 text-[#9a9a8c]">
            <span>Crafted with precision</span>
            <Heart size={10} className="text-[#d4a373] fill-[#d4a373]" />
            <span>using React and Tailwind CSS v4</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
