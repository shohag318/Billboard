import React, { useState } from 'react';
import { useBillboard } from '../context/BillboardContext';
import { DISTRICTS } from '../data/initialOffers';
import { 
  X, 
  Store, 
  MapPin, 
  Mail, 
  Phone,
  Lock, 
  ArrowRight, 
  Layers,
  Zap
} from 'lucide-react';

export default function AuthModal() {
  const { 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    authModalMode, 
    setAuthModalMode, 
    pendingAction,
    managedLocations,
    login, 
    signup 
  } = useBillboard();

  const [authMethod, setAuthMethod] = useState('email'); // 'email' | 'phone'
  const [formData, setFormData] = useState({
    shopName: '',
    address: '',
    district: '',
    location: '',
    category: 'food',
    emailOrPhone: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});

  if (!isAuthModalOpen) return null;

  const isSignUp = authModalMode === 'signup';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }

    if (name === 'emailOrPhone') {
      const trimmed = value.trim();
      if (/^[+0-9]/.test(trimmed) && !trimmed.includes('@') && authMethod !== 'phone') {
        setAuthMethod('phone');
      } else if (trimmed.includes('@') && authMethod !== 'email') {
        setAuthMethod('email');
      }
    }
  };

  const validate = () => {
    const newErrors = {};
    const identifier = (formData.emailOrPhone || '').trim();

    if (!identifier) {
      newErrors.emailOrPhone = authMethod === 'email' 
        ? 'Email address is required' 
        : 'Phone number is required';
    } else if (authMethod === 'email') {
      const isEmail = /\S+@\S+\.\S+/.test(identifier);
      const isPhone = /^[+]?[\d\s\-()]{7,16}$/.test(identifier);
      if (!isEmail && !isPhone) {
        newErrors.emailOrPhone = 'Please enter a valid email address';
      }
    } else {
      const isPhone = /^[+]?[\d\s\-()]{7,16}$/.test(identifier);
      const isEmail = /\S+@\S+\.\S+/.test(identifier);
      if (!isPhone && !isEmail) {
        newErrors.emailOrPhone = 'Please enter a valid phone number (min 7 digits)';
      }
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (isSignUp && !formData.shopName.trim()) newErrors.shopName = 'Shop or business name is required';
    if (isSignUp && !formData.address.trim()) newErrors.address = 'Shop address is required';
    if (isSignUp && !formData.district.trim()) newErrors.district = 'District is required';
    if (isSignUp && !formData.location.trim()) newErrors.location = 'Shopping center name is required';
    if (isSignUp) {
      if (!formData.confirmPassword.trim()) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (formData.confirmPassword !== formData.password) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const identifier = formData.emailOrPhone.trim();
    const isEmail = identifier.includes('@');
    const userEmail = isEmail ? identifier : '';
    const userPhone = !isEmail ? identifier : '';

    if (isSignUp) {
      signup({
        id: `user-${Date.now()}`,
        shopName: formData.shopName,
        address: formData.address.trim(),
        district: formData.district,
        location: formData.location,
        category: formData.category,
        email: userEmail,
        phone: userPhone,
        createdAt: new Date().toISOString()
      });
    } else {
      login({
        id: `user-${Date.now()}`,
        shopName: '',
        email: userEmail,
        phone: userPhone,
        createdAt: new Date().toISOString()
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className={`relative w-full ${isSignUp ? 'max-w-3xl' : 'max-w-md'} rounded-3xl bg-white border border-[#DDE3DE] shadow-modal overflow-hidden my-6`}>
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5EAE6] bg-[#F5F6F3]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#0E7A53] text-white font-black">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#0F1B15]">
                {isSignUp ? 'Create shop account' : 'Shop owner login'}
              </h3>
              <p className="text-[11px] text-[#5F6B64]">
                {isSignUp ? 'Sign up to post offers on the board' : 'Sign in to manage your offers'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="p-2 rounded-xl text-[#5F6B64] hover:text-[#0F1B15] hover:bg-[#E5EAE6] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice when redirected from Post an Offer */}
        {pendingAction === 'post_offer' && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-3 flex items-center gap-2.5 text-xs text-[#0E7A53]">
            <Zap className="w-4 h-4 text-[#0E7A53] shrink-0 fill-[#0E7A53]" />
            <span>
              <strong>Sign up first</strong> to post your offer. Your offer form will open next.
            </span>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex border-b border-[#E5EAE6] bg-[#F5F6F3]">
          <button
            type="button"
            onClick={() => setAuthModalMode('signup')}
            className={`flex-1 py-3 text-xs font-bold transition border-b-2 ${
              isSignUp 
                ? 'border-[#0E7A53] text-[#0E7A53] bg-white' 
                : 'border-transparent text-[#5F6B64] hover:text-[#0F1B15]'
            }`}
          >
            Create Account (Sign Up)
          </button>
          <button
            type="button"
            onClick={() => setAuthModalMode('login')}
            className={`flex-1 py-3 text-xs font-bold transition border-b-2 ${
              !isSignUp 
                ? 'border-[#0E7A53] text-[#0E7A53] bg-white' 
                : 'border-transparent text-[#5F6B64] hover:text-[#0F1B15]'
            }`}
          >
            Log In
          </button>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="p-6 bg-white">
          <div className={isSignUp ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : 'space-y-4'}>
          
          {/* Sign Up Specific Fields */}
          {isSignUp && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1">
                  Shop / Business Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                  <input
                    type="text"
                    name="shopName"
                    value={formData.shopName}
                    onChange={handleChange}
                    placeholder="e.g. Crust & Crumb Bakery"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                      errors.shopName ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                    }`}
                  />
                </div>
                {errors.shopName && <p className="text-xs text-rose-500 mt-1">{errors.shopName}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1">
                  Shop Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="e.g. 42 Main St, Suite 101"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                      errors.address ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                    }`}
                  />
                </div>
                {errors.address && <p className="text-xs text-rose-500 mt-1">{errors.address}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1">
                  District <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                      errors.district ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                    }`}
                  >
                    <option value="">Select District...</option>
                    {DISTRICTS.map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
                {errors.district && <p className="text-xs text-rose-500 mt-1">{errors.district}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1">
                  Shopping Center Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                      errors.location ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                    }`}
                  >
                    <option value="">Select Shopping Center...</option>
                    {(managedLocations || []).map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
                {errors.location && <p className="text-xs text-rose-500 mt-1">{errors.location}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1">
                  Store Category
                </label>
                <div className="relative">
                  <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-sm text-[#0F1B15] focus:bg-white focus:outline-none focus:border-[#0E7A53]"
                  >
                    <option value="food">Food & Dining</option>
                    <option value="fashion">Fashion & Apparel</option>
                    <option value="tech">Tech & Repairs</option>
                    <option value="wellness">Health & Day Spa</option>
                    <option value="home">Home & Florist</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* Email Address or Phone Number */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider">
                {authMethod === 'email' ? 'Email Address' : 'Phone Number'} <span className="text-rose-500">*</span>
              </label>

              {/* Email / Phone Toggle Pills */}
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F5F6F3] border border-[#DDE3DE]/60 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('email');
                    if (errors.emailOrPhone) setErrors(prev => ({ ...prev, emailOrPhone: null }));
                  }}
                  className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold transition ${
                    authMethod === 'email'
                      ? 'bg-white text-[#0E7A53] shadow-sm'
                      : 'text-[#5F6B64] hover:text-[#0F1B15]'
                  }`}
                >
                  <Mail className="w-3 h-3" />
                  <span>Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('phone');
                    if (errors.emailOrPhone) setErrors(prev => ({ ...prev, emailOrPhone: null }));
                  }}
                  className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold transition ${
                    authMethod === 'phone'
                      ? 'bg-white text-[#0E7A53] shadow-sm'
                      : 'text-[#5F6B64] hover:text-[#0F1B15]'
                  }`}
                >
                  <Phone className="w-3 h-3" />
                  <span>Phone</span>
                </button>
              </div>
            </div>

            <div className="relative">
              {authMethod === 'phone' ? (
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0E7A53]" />
              ) : (
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0E7A53]" />
              )}
              <input
                type={authMethod === 'phone' ? 'tel' : 'text'}
                name="emailOrPhone"
                value={formData.emailOrPhone}
                onChange={handleChange}
                placeholder={
                  authMethod === 'phone' 
                    ? 'e.g. +1 (555) 234-5678 or 01712345678' 
                    : 'e.g. shohagctcou@gmail.com'
                }
                autoComplete={authMethod === 'phone' ? 'tel' : 'email'}
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                  errors.emailOrPhone ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                }`}
              />
            </div>
            {errors.emailOrPhone && <p className="text-xs text-rose-500 mt-1">{errors.emailOrPhone}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1">
              Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                  errors.password ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                }`}
              />
            </div>
            {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password}</p>}
          </div>

          {/* Confirm Password (Sign Up only) */}
          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1">
                Confirmation Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                    errors.confirmPassword ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                  }`}
                />
              </div>
              {errors.confirmPassword && <p className="text-xs text-rose-500 mt-1">{errors.confirmPassword}</p>}
            </div>
          )}

          {/* Submit Button */}
          <div className={isSignUp ? 'pt-2 sm:col-span-2' : 'pt-2'}>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-display font-bold text-sm bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow-md shadow-emerald-500/20 transition hover:scale-[1.01]"
            >
              <span>{isSignUp ? 'Create free shop account' : 'Log in and continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="p-4 bg-[#F5F6F3] border-t border-[#E5EAE6] text-center text-xs text-[#5F6B64]">
          {isSignUp ? (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('login')}
                className="text-[#0E7A53] hover:underline font-bold"
              >
                Log In
              </button>
            </span>
          ) : (
            <span>
              Don't have an account yet?{' '}
              <button
                type="button"
                onClick={() => setAuthModalMode('signup')}
                className="text-[#0E7A53] hover:underline font-bold"
              >
                Sign Up for Free
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
