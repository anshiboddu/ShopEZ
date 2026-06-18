import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { ShoppingBag, Mail, Lock, AlertCircle, ArrowRight, ShieldAlert } from 'lucide-react';

const LoginPage = () => {
  const { login, error, user } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    if (!email || !password) {
      setFormError('Please enter both your email and password.');
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await login(email, password);
      if (result.success) {
        if (result.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      // Errors are handled by the Context and printed below
      setFormError(err.message || 'Authenticating crashed. Please evaluate details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Instantly apply default demo logins for the reviewer's convenience
  const applyAutofill = (type) => {
    if (type === 'admin') {
      setEmail('admin@shopez.com');
      setPassword('admin123');
    } else {
      setEmail('user@shopez.com');
      setPassword('user123');
    }
  };

  return (
    <div className="font-sans min-h-screen bg-[#fcfaf7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        
        {/* Brand logo banner */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center space-x-2">
            <div className="bg-[#5a5a40] text-white p-2.5 rounded-2xl shadow-sm">
              <ShoppingBag size={20} className="stroke-[2.5]" />
            </div>
            <span className="text-2xl font-bold font-serif text-[#2d2d23] tracking-tight">
              Shop<span className="text-[#5a5a40]">EZ</span>
            </span>
          </div>
        </div>

        <h2 className="text-center text-3xl font-bold font-serif text-[#2d2d23] tracking-tight">
          Welcome back
        </h2>
        <p className="mt-1.5 text-center text-sm text-[#7c7c6a] font-light">
          Sign into your customer account or administrator console
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 border border-[#ece7e1] rounded-[32px] shadow-sm space-y-6">
          
          {/* Quick-select Demo logins banner */}
          <div className="p-4 bg-[#f5f2ed] border border-[#ece7e1] rounded-2xl">
            <h4 className="text-xs font-bold text-[#5a5a40] tracking-wide uppercase mb-2 flex items-center space-x-1.5 font-serif">
              <ShieldAlert size={14} />
              <span>Preview Demo Accounts:</span>
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => applyAutofill('user')}
                className="bg-white hover:bg-[#fcfaf7] hover:border-[#5a5a40] text-[#7c7c6a] hover:text-[#5a5a40] text-[10px] sm:text-xs font-medium py-2 px-3 border border-[#ece7e1] rounded-xl transition shadow-sm text-left leading-normal cursor-pointer"
              >
                <span className="font-bold text-[#5a5a40] block">Customer</span>
                <span>user@shopez.com / user123</span>
              </button>
              <button
                type="button"
                onClick={() => applyAutofill('admin')}
                className="bg-white hover:bg-[#fcfaf7] hover:border-[#5a5a40] text-[#7c7c6a] hover:text-[#5a5a40] text-[10px] sm:text-xs font-medium py-2 px-3 border border-[#ece7e1] rounded-xl transition shadow-sm text-left leading-normal cursor-pointer"
              >
                <span className="font-bold text-[#d4a373] block">Admin</span>
                <span>admin@shopez.com / admin123</span>
              </button>
            </div>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            
            {/* General form errors validation bar */}
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl flex items-start space-x-2 text-xs font-medium animate-pulse">
                <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Email input field */}
            <div>
              <label htmlFor="email" className="block text-[10px] font-bold text-[#7c7c6a] uppercase tracking-wider mb-1.5 select-none font-serif">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7c6a]" size={16} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="name@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#f5f2ed] border border-none focus:ring-2 focus:ring-[#5a5a3f] focus:outline-none rounded-full text-sm placeholder-[#7c7c6a] text-[#2d2d23]"
                />
              </div>
            </div>

            {/* Password input field */}
            <div>
              <label htmlFor="password" className="block text-[10px] font-bold text-[#7c7c6a] uppercase tracking-wider mb-1.5 select-none font-serif">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7c6a]" size={16} />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#f5f2ed] border border-none focus:ring-2 focus:ring-[#5a5a3f] focus:outline-none rounded-full text-sm placeholder-[#7c7c6a] text-[#2d2d23]"
                />
              </div>
            </div>

            {/* Submit button trigger */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center space-x-2 bg-[#d4a373] hover:bg-[#c39462] text-white font-bold py-3.5 px-4 rounded-full shadow-lg shadow-[#d4a373]/25 uppercase tracking-wider text-[11px] transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>{isSubmitting ? 'Verifying Credentials...' : 'Sign In'}</span>
              {!isSubmitting && <ArrowRight size={14} />}
            </button>

          </form>

          {/* Registration toggler redirect */}
          <div className="text-center pt-3.5 border-t border-[#ece7e1]">
            <span className="text-xs text-[#7c7c6a] font-light font-sans">New to our marketplace? </span>
            <Link to="/register" className="text-xs font-bold text-[#5a5a40] hover:text-[#2d2d23] transition underline font-serif">
              Create an account
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;
