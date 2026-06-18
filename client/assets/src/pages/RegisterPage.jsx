import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { ShoppingBag, User, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

const RegisterPage = () => {
  const { register, error, user } = useContext(AuthContext);
  const [name, setName] = useState('');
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

    if (!name || !email || !password) {
      setFormError('Please fill in checkmarks on all fields.');
      setIsSubmitting(false);
      return;
    }

    if (password.length < 6) {
      setFormError('Your password should contain at least 6 characters.');
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await register(name, email, password);
      if (result.success) {
        navigate('/');
      }
    } catch (err) {
      setFormError(err.message || 'Registration has aborted. Please evaluate values.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="font-sans min-h-screen bg-slate-50/50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        
        {/* Logo banner */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-2 rounded-xl shadow">
              <ShoppingBag size={22} className="stroke-[2.5]" />
            </div>
            <span className="text-2xl font-black text-slate-800 tracking-tight">
              Shop<span className="text-indigo-600">EZ</span>
            </span>
          </div>
        </div>

        <h2 className="text-center text-3xl font-extrabold text-slate-850 tracking-tight">
          Create account
        </h2>
        <p className="mt-1.5 text-center text-sm text-slate-400 font-light">
          Join ShopEZ to unlock high speed MERN test purchases
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 border border-slate-100 rounded-3xl shadow-sm space-y-6">
          
          <form className="space-y-5" onSubmit={handleSubmit}>
            
            {/* Form Validation Indicator */}
            {formError && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl flex items-start space-x-2 text-xs font-medium">
                <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Full Name field */}
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 select-none">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  id="name"
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400 font-sans tracking-tight"
                />
              </div>
            </div>

            {/* Email field */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 select-none">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="name@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400 font-sans tracking-tight"
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 select-none">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 rounded-xl text-sm placeholder-slate-400 font-sans tracking-tight"
                />
              </div>
            </div>

            {/* Submit registry */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-slate-900 text-white font-bold py-3 px-4 rounded-xl shadow-md uppercase tracking-wider text-xs transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>{isSubmitting ? 'Generating Account...' : 'Register'}</span>
              {!isSubmitting && <ArrowRight size={14} />}
            </button>

          </form>

          {/* Toggle login direct check block */}
          <div className="text-center pt-2 border-t border-slate-100">
            <span className="text-xs text-slate-400 font-light">Already have a customer account? </span>
            <Link to="/login" className="text-xs font-bold text-indigo-600 hover:text-slate-900 transition underline">
              Sign In instead
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
