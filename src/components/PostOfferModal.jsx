import React, { useState, useEffect, useRef } from 'react';
import { useBillboard } from '../context/BillboardContext';
import { PRESET_IMAGES } from '../data/initialOffers';
import confetti from 'canvas-confetti';
import { 
  X, 
  Zap, 
  Tag, 
  Clock, 
  MapPin, 
  Store, 
  Upload, 
  Trash2, 
  Globe, 
  ShoppingBag, 
  Link, 
  Calendar,
  ExternalLink,
  MessageCircle,
  Phone,
  Check,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { WhatsAppIcon } from './common/Icons';
import { 
  formatDatetimeLocal, 
  getDefaultCustomExpiry, 
  formatFriendlyDatetime, 
  getDurationHumanSummary,
  calculateExpiryAndDuration 
} from '../utils/formatters';

const createInitialFormData = (user, shopName) => ({
  shopName: shopName || user?.shopName || '',
  category: user?.category || 'food',
  location: user?.location || '',
  address: user?.address || '',
  headline: '',
  description: '',
  discount: '40% OFF',
  operatingHours: 'Daily: 9:00 AM - 8:00 PM',
  durationHours: 24,
  durationMode: 'preset', // 'preset' or 'custom'
  customExpiryDateTime: getDefaultCustomExpiry(),
  image: PRESET_IMAGES[0].url,
  tag: 'Flash Deal',
  offerTypeOnline: true,
  offerTypeOffline: true,
  buyLink: '',
  buyLinkActive: true,
  whatsappNumber: '',
  whatsappActive: true
});

export default function PostOfferModal() {
  const { isPostModalOpen, setIsPostModalOpen, addOffer, currentUser, shopDisplayName, categories, availableLocations } = useBillboard();


  const [formData, setFormData] = useState(() => createInitialFormData(currentUser, shopDisplayName));


  const [errors, setErrors] = useState({});

  // Shop Photo Upload States
  const fileInputRef = useRef(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadFileName, setUploadFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  useEffect(() => {
    if (currentUser && isPostModalOpen) {
      queueMicrotask(() => {
        setFormData(prev => {
          const nextShop = prev.shopName || shopDisplayName || '';
          const nextCategory = currentUser.category || prev.category;
          if (prev.shopName === nextShop && prev.category === nextCategory) return prev;
          return {
            ...prev,
            shopName: nextShop,
            category: nextCategory
          };
        });
      });
    }
  }, [currentUser, shopDisplayName, isPostModalOpen]);

  if (!isPostModalOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSelectPreset = (preset) => {
    setFormData(prev => ({
      ...prev,
      image: preset.url,
      category: preset.category
    }));
  };

  const processImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Image size exceeds 10MB limit. Please choose a smaller file.');
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    setUploadFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // High quality canvas resize to ensure crisp billboard display & safe storage
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 900;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setUploadedImage(dataUrl);
        setFormData(prev => ({ ...prev, image: dataUrl }));
        setIsUploading(false);
      };
      img.onerror = () => {
        setUploadedImage(event.target.result);
        setFormData(prev => ({ ...prev, image: event.target.result }));
        setIsUploading(false);
      };
      img.src = event.target.result;
    };
    reader.onerror = () => {
      setUploadError('Failed to read image file. Please try again.');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleRemoveUploadedImage = (e) => {
    e.stopPropagation();
    setUploadedImage(null);
    setUploadFileName('');
    if (formData.image === uploadedImage) {
      setFormData(prev => ({ ...prev, image: PRESET_IMAGES[0].url }));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.shopName.trim()) newErrors.shopName = 'Shop name is required';
    if (!formData.headline.trim()) newErrors.headline = 'Offer headline is required';
    if (!formData.discount.trim()) newErrors.discount = 'Discount text is required (e.g. 50% OFF)';
    if (!formData.location) newErrors.location = 'Please select a shop location from dropdown';
    if (!formData.address.trim()) newErrors.address = 'Shop address details are required';


    if (formData.durationMode === 'custom') {
      if (!formData.customExpiryDateTime) {
        newErrors.customExpiryDateTime = 'Please pick a run duration on the calendar';
      } else if (new Date(formData.customExpiryDateTime).getTime() <= Date.now()) {
        newErrors.customExpiryDateTime = 'Selected calendar time must be in the future';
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

    // Calculate expiry ISO and duration in hours
    const { expiresAt, calculatedDurationHours } = calculateExpiryAndDuration({
      durationMode: formData.durationMode,
      customExpiryDateTime: formData.customExpiryDateTime,
      durationHours: formData.durationHours
    });

    const newOffer = {
      ...formData,
      durationHours: calculatedDurationHours,
      expiresAt,
      discountPercent: parseInt(formData.discount) || 30,
    };

    addOffer(newOffer);

    // Launch confetti celebration
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }

    setFormData(createInitialFormData(currentUser));
    setUploadedImage(null);
    setUploadFileName('');
    setUploadError(null);
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsPostModalOpen(false);

    // Scroll to billboard smoothly
    const billboardEl = document.getElementById('billboard');
    if (billboardEl) {
      billboardEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white border border-[#DDE3DE] shadow-modal overflow-hidden my-6">
        
        {/* Modal Top Banner */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5EAE6] bg-[#F5F6F3]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#0E7A53] text-white">
              <Zap className="w-5 h-5 fill-white stroke-[2]" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#0F1B15]">
                Post a new offer
              </h2>
              <p className="text-xs text-[#5F6B64]">
                Add your offer details below. It goes live on the board right away.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPostModalOpen(false)}
            className="p-2 rounded-xl text-[#5F6B64] hover:text-[#0F1B15] hover:bg-[#E5EAE6] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Two columns (Form on Left, Live Preview on Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[80vh] overflow-y-auto">
          
          {/* Input Form Column (7 cols) */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 p-6 sm:p-8 space-y-5 border-b lg:border-b-0 lg:border-r border-[#E5EAE6] bg-white">
            
            {/* Shop Name & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1.5">
                  Shop Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                  <input
                    type="text"
                    name="shopName"
                    value={formData.shopName}
                    onChange={handleChange}
                    placeholder="e.g. Bella's Organic Bakery"
                    className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                      errors.shopName ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                    }`}
                  />
                </div>
                {errors.shopName && <p className="text-xs text-rose-500 mt-1">{errors.shopName}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1.5">
                  Business Category <span className="text-rose-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-sm text-[#0F1B15] focus:bg-white focus:outline-none focus:border-[#0E7A53]"
                >
                  {categories.filter(c => c.id !== 'all').map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Offer Headline */}
            <div>
              <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1.5">
                Offer Headline / Hook <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="headline"
                value={formData.headline}
                onChange={handleChange}
                placeholder="e.g. 50% Off Fresh Croissants & Sourdough After 4 PM!"
                className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                  errors.headline ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                }`}
              />
              {errors.headline && <p className="text-xs text-rose-500 mt-1">{errors.headline}</p>}
            </div>

            {/* Discount Banner Text */}
            <div>
              <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1.5">
                Discount Banner Text <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                <input
                  type="text"
                  name="discount"
                  value={formData.discount}
                  onChange={handleChange}
                  placeholder="e.g. 40% OFF, BOGO, $20 OFF, 50% Off Everything"
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                    errors.discount ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                  }`}
                />
              </div>
              {errors.discount && <p className="text-xs text-rose-500 mt-1">{errors.discount}</p>}
            </div>

            {/* Offer Description */}
            <div>
              <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1.5">
                Offer Description & Terms
              </label>
              <textarea
                name="description"
                rows="2"
                value={formData.description}
                onChange={handleChange}
                placeholder="Give customers more details, e.g. valid for in-store purchases today only..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:border-[#0E7A53]"
              />
            </div>

            {/* Shop Location (Dropdown) & Shop Address (Input Text) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1.5">
                  Shop Location <span className="text-rose-500">*</span>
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
                    <option value="">Select Shop Location / Area...</option>
                    {availableLocations.map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
                {errors.location && <p className="text-xs text-rose-500 mt-1">{errors.location}</p>}
                <p className="text-[11px] text-[#5F6B64] mt-1">Choose a location from the list</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider mb-1.5">
                  Shop Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="e.g. 42 Main St, Suite 101, Road 4"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6F3] border text-sm text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                      errors.address ? 'border-rose-500' : 'border-[#DDE3DE] focus:border-[#0E7A53]'
                    }`}
                  />
                </div>
                {errors.address && <p className="text-xs text-rose-500 mt-1">{errors.address}</p>}
                <p className="text-[11px] text-[#5F6B64] mt-1">Street address, building, floor or road</p>
              </div>
            </div>

            {/* Billboard Run Duration */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider">
                  Billboard Run Duration
                </label>

                  {/* Mode switcher pills */}
                  <div className="flex items-center gap-1 bg-[#E5EAE6] p-0.5 rounded-lg text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, durationMode: 'preset' }))}
                      className={`px-2 py-0.5 rounded-md transition flex items-center gap-1 ${
                        formData.durationMode === 'preset'
                          ? 'bg-white text-[#0E7A53] shadow-sm'
                          : 'text-[#5F6B64] hover:text-[#0F1B15]'
                      }`}
                    >
                      <Clock className="w-2.5 h-2.5" />
                      <span>Hours</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, durationMode: 'custom' }))}
                      className={`px-2 py-0.5 rounded-md transition flex items-center gap-1 ${
                        formData.durationMode === 'custom'
                          ? 'bg-[#0E7A53] text-white shadow-sm'
                          : 'text-[#5F6B64] hover:text-[#0F1B15]'
                      }`}
                    >
                      <Calendar className="w-2.5 h-2.5" />
                      <span>Calendar</span>
                    </button>
                  </div>
                </div>

                {formData.durationMode === 'preset' ? (
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                    <select
                      name="durationHours"
                      value={formData.durationHours}
                      onChange={(e) => {
                        if (e.target.value === 'custom') {
                          setFormData(prev => ({ ...prev, durationMode: 'custom' }));
                        } else {
                          handleChange(e);
                        }
                      }}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-sm text-[#0F1B15] focus:bg-white focus:outline-none focus:border-[#0E7A53]"
                    >
                      <option value="4">Flash Deal (4 Hours)</option>
                      <option value="12">Day Special (12 Hours)</option>
                      <option value="24">Full Day (24 Hours)</option>
                      <option value="48">Weekend Special (48 Hours)</option>
                      <option value="168">Weekly Feature (7 Days)</option>
                      <option value="custom">📅 Custom Date & Time (Calendar)...</option>
                    </select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0E7A53]" />
                      <input
                        type="datetime-local"
                        name="customExpiryDateTime"
                        value={formData.customExpiryDateTime}
                        min={formatDatetimeLocal(new Date())}
                        onChange={(e) => {
                          setFormData(prev => ({ ...prev, customExpiryDateTime: e.target.value }));
                          if (errors.customExpiryDateTime) {
                            setErrors(prev => ({ ...prev, customExpiryDateTime: null }));
                          }
                        }}
                        className={`w-full pl-9 pr-3 py-2 rounded-xl bg-white border text-sm text-[#0F1B15] font-medium focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 ${
                          errors.customExpiryDateTime ? 'border-rose-500' : 'border-[#0E7A53]'
                        }`}
                      />
                    </div>
                    {errors.customExpiryDateTime && (
                      <p className="text-xs text-rose-500 mt-1">{errors.customExpiryDateTime}</p>
                    )}

                    {/* Quick extension shortcuts */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] text-[#5F6B64] font-semibold">Quick Add:</span>
                      {[
                        { label: '+1 Day', days: 1 },
                        { label: '+3 Days', days: 3 },
                        { label: '+1 Week', days: 7 },
                        { label: '+1 Month', days: 30 }
                      ].map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const newDate = new Date(Date.now() + item.days * 24 * 60 * 60 * 1000);
                            setFormData(prev => ({ ...prev, customExpiryDateTime: formatDatetimeLocal(newDate) }));
                            if (errors.customExpiryDateTime) {
                              setErrors(prev => ({ ...prev, customExpiryDateTime: null }));
                            }
                          }}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#E6F4EE] text-[#0E7A53] hover:bg-[#0E7A53] hover:text-white border border-[#0E7A53]/30 transition"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    {/* Real-time Expiry & Duration Summary Badge */}
                    {formData.customExpiryDateTime && (
                      <div className="p-2.5 rounded-xl bg-[#E6F4EE]/70 border border-[#0E7A53]/30 text-xs text-[#0F1B15] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-[#0E7A53] truncate flex items-center gap-1">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>Expires: {formatFriendlyDatetime(formData.customExpiryDateTime)}</span>
                          </p>
                          <p className="text-[11px] text-[#5F6B64] mt-0.5">
                            Total run time: <strong className="text-[#0F1B15]">{getDurationHumanSummary(formData.customExpiryDateTime).text || '—'}</strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, durationMode: 'preset' }))}
                          className="text-[10px] font-semibold text-[#5F6B64] hover:text-[#0E7A53] underline shrink-0"
                        >
                          Preset Hours
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

            {/* Purchase Channels & Direct Actions (Controlled by Active / Inactive Sign) */}

            <div className="p-4 rounded-2xl bg-[#F5F6F3] border border-[#DDE3DE] space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5EAE6] pb-2.5">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#0E7A53]" />
                  <span className="font-display font-bold text-xs text-[#0F1B15] uppercase tracking-wider">
                    Offer Channels & Direct Links (Active / Inactive)
                  </span>
                </div>
                <span className="text-[10px] text-[#5F6B64] font-medium">Click signs to toggle Active / Inactive</span>
              </div>

              {/* 1. Offer for: Online or Offline Buy */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0F1B15]">
                  Offer for: Online or Offline Buy
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Online Buy Toggle Card */}
                  <div
                    onClick={() => setFormData(prev => ({ ...prev, offerTypeOnline: !prev.offerTypeOnline }))}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 select-none ${
                      formData.offerTypeOnline
                        ? 'bg-white border-[#0E7A53] ring-2 ring-[#0E7A53]/20 shadow-sm'
                        : 'bg-[#E5EAE6]/60 border-[#DDE3DE] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-1.5 rounded-lg ${formData.offerTypeOnline ? 'bg-emerald-50 text-[#0E7A53]' : 'bg-gray-200 text-gray-500'}`}>
                        <Globe className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#0F1B15] block">Online Buy</span>
                        <span className="text-[10px] text-[#5F6B64]">Web store or product page</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 border transition pointer-events-none ${
                        formData.offerTypeOnline
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                          : 'bg-gray-200 text-gray-500 border-gray-300'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${formData.offerTypeOnline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                      <span>{formData.offerTypeOnline ? 'Active' : 'Inactive'}</span>
                    </button>
                  </div>

                  {/* Offline Buy (In-Store) Toggle Card */}
                  <div
                    onClick={() => setFormData(prev => ({ ...prev, offerTypeOffline: !prev.offerTypeOffline }))}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 select-none ${
                      formData.offerTypeOffline
                        ? 'bg-white border-[#0E7A53] ring-2 ring-[#0E7A53]/20 shadow-sm'
                        : 'bg-[#E5EAE6]/60 border-[#DDE3DE] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-1.5 rounded-lg ${formData.offerTypeOffline ? 'bg-emerald-50 text-[#0E7A53]' : 'bg-gray-200 text-gray-500'}`}>
                        <Store className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#0F1B15] block">Offline Buy</span>
                        <span className="text-[10px] text-[#5F6B64]">In-store walk-in redeem</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 border transition pointer-events-none ${
                        formData.offerTypeOffline
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                          : 'bg-gray-200 text-gray-500 border-gray-300'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${formData.offerTypeOffline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                      <span>{formData.offerTypeOffline ? 'Active' : 'Inactive'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. Product Buy Link / Shop Website Name */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#0F1B15] flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-[#0E7A53]" />
                    <span>Product Buy Link / Shop Website Name:</span>
                  </label>

                  {/* Active / Inactive Toggle Sign */}
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, buyLinkActive: !prev.buyLinkActive }))}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 border transition cursor-pointer ${
                      formData.buyLinkActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                        : 'bg-gray-200 text-gray-500 border-gray-300'
                    }`}
                    title="Toggle Active / Inactive"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${formData.buyLinkActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                    <span>{formData.buyLinkActive ? 'Active' : 'Inactive'}</span>
                  </button>
                </div>

                <div className="relative">
                  <Globe className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${formData.buyLinkActive ? 'text-[#0E7A53]' : 'text-gray-400'}`} />
                  <input
                    type="url"
                    name="buyLink"
                    value={formData.buyLink}
                    onChange={handleChange}
                    disabled={!formData.buyLinkActive}
                    placeholder={formData.buyLinkActive ? "e.g. https://yourshop.com/product/deal or www.shopname.com" : "Product buy link is currently Inactive (click Active sign to enable)"}
                    className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs text-[#0F1B15] placeholder-[#5F6B64] focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 transition ${
                      formData.buyLinkActive
                        ? 'bg-white border-[#DDE3DE] focus:border-[#0E7A53]'
                        : 'bg-gray-100 border-dashed border-gray-300 text-gray-400 cursor-not-allowed'
                    }`}
                  />
                </div>
              </div>

              {/* 3. WhatsApp Number or Shop Number */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#0F1B15] flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>WhatsApp Number or Shop Number:</span>
                  </label>

                  {/* Active / Inactive Toggle Sign */}
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, whatsappActive: !prev.whatsappActive }))}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 border transition cursor-pointer ${
                      formData.whatsappActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                        : 'bg-gray-200 text-gray-500 border-gray-300'
                    }`}
                    title="Toggle Active / Inactive"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${formData.whatsappActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                    <span>{formData.whatsappActive ? 'Active' : 'Inactive'}</span>
                  </button>
                </div>

                <div className="relative">
                  <Phone className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${formData.whatsappActive ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <input
                    type="text"
                    name="whatsappNumber"
                    value={formData.whatsappNumber}
                    onChange={handleChange}
                    disabled={!formData.whatsappActive}
                    placeholder={formData.whatsappActive ? "e.g. +1 (555) 234-5678 or 01712345678" : "WhatsApp/Shop number is currently Inactive (click Active sign to enable)"}
                    className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs text-[#0F1B15] placeholder-[#5F6B64] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition ${
                      formData.whatsappActive
                        ? 'bg-white border-[#DDE3DE] focus:border-emerald-500'
                        : 'bg-gray-100 border-dashed border-gray-300 text-gray-400 cursor-not-allowed'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Visual Graphic & Shop Photo Section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider">
                  Select Visual Graphic / Photo
                </label>
                <span className="text-[11px] text-[#0E7A53] font-semibold">Upload photo or pick preset</span>
              </div>

              {/* Hidden file input for Shop Photo Upload */}
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Option 1: Upload Shop Photo */}
              {!uploadedImage ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed p-4 transition text-center flex flex-col items-center justify-center gap-1.5 ${
                    isDragging
                      ? 'border-[#0E7A53] bg-emerald-50/70 scale-[1.01]'
                      : 'border-[#DDE3DE] hover:border-[#0E7A53] bg-[#F5F6F3] hover:bg-[#E5EAE6]/70'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-white border border-[#DDE3DE] flex items-center justify-center text-[#0E7A53] shadow-sm">
                    {isUploading ? (
                      <div className="w-5 h-5 border-2 border-[#0E7A53] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Upload className="w-5 h-5 stroke-[2.5]" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#0F1B15] hover:text-[#0E7A53] transition block">
                      {isUploading ? 'Compressing & processing photo...' : 'Upload Shop Photo'}
                    </span>
                    <span className="text-[11px] text-[#5F6B64]">
                      Drag & drop your store or product photo, or click to browse (PNG, JPG, WebP up to 10MB)
                    </span>
                  </div>
                </div>
              ) : (
                /* Uploaded Shop Photo Active Card */
                <div
                  className={`p-3 rounded-2xl border-2 transition flex items-center justify-between gap-3 ${
                    formData.image === uploadedImage
                      ? 'border-[#0E7A53] bg-emerald-50/40 ring-2 ring-[#0E7A53]/20'
                      : 'border-[#DDE3DE] bg-[#F5F6F3] hover:border-[#5F6B64]'
                  }`}
                >
                  <div
                    onClick={() => setFormData(prev => ({ ...prev, image: uploadedImage }))}
                    className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                  >
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#DDE3DE] shrink-0 bg-slate-200">
                      <img src={uploadedImage} alt="Uploaded Shop" className="w-full h-full object-cover" />
                      {formData.image === uploadedImage && (
                        <div className="absolute top-1 right-1 bg-[#0E7A53] text-white rounded-full p-0.5 shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#0F1B15] truncate">
                          {uploadFileName || 'Custom Shop Photo'}
                        </span>
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Ready
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5F6B64] truncate">
                        {formData.image === uploadedImage ? 'Currently selected for your billboard offer' : 'Click to re-select this uploaded photo'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#DDE3DE] text-[#0F1B15] hover:bg-[#F5F6F3] transition"
                      title="Upload a different photo"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveUploadedImage}
                      className="p-1.5 rounded-lg text-[#5F6B64] hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition"
                      title="Remove uploaded photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {uploadError && (
                <p className="text-xs text-rose-500 mt-1.5 flex items-center gap-1">
                  <span>⚠️</span> {uploadError}
                </p>
              )}

              {/* Divider */}
              <div className="flex items-center gap-2 my-3 text-[11px] font-semibold text-[#5F6B64] uppercase tracking-wider">
                <div className="flex-1 border-t border-[#DDE3DE]"></div>
                <span>Or Choose From Preset Graphics</span>
                <div className="flex-1 border-t border-[#DDE3DE]"></div>
              </div>

              {/* Presets Grid */}
              <div className="grid grid-cols-4 gap-2">
                {PRESET_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`relative rounded-xl overflow-hidden h-16 border-2 transition ${
                      formData.image === preset.url ? 'border-[#0E7A53] ring-2 ring-[#0E7A53]/30' : 'border-[#DDE3DE] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    <span className="absolute inset-0 bg-black/40 flex items-center justify-center text-[10px] font-bold text-white text-center p-1 leading-tight">
                      {preset.label}
                    </span>
                    {formData.image === preset.url && (
                      <div className="absolute top-1 right-1 bg-[#0E7A53] text-white rounded-full p-0.5">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Or custom URL */}
              <div className="mt-2">
                <input
                  type="url"
                  name="image"
                  value={formData.image && formData.image.startsWith('data:') ? '' : formData.image}
                  onChange={handleChange}
                  placeholder="Or paste custom image URL..."
                  className="w-full px-3 py-1.5 rounded-lg bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:bg-white focus:outline-none focus:border-[#0E7A53]"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-[#E5EAE6] flex items-center gap-3">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-display font-bold text-base bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow-md shadow-emerald-500/25 hover:scale-[1.01] active:scale-[0.99] transition duration-200"
              >
                <Zap className="w-5 h-5 fill-white" />
                <span>Post offer now</span>
              </button>

              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="px-5 py-3 rounded-xl text-sm font-semibold text-[#0F1B15] hover:bg-[#D8DADF] bg-[#E5EAE6] transition"
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Live preview column */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-[#F5F6F3] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0E7A53] font-mono">
                  <span className="w-2 h-2 rounded-full bg-[#0E7A53] animate-ping inline-block" />
                  Live preview
                </span>
                <span className="text-[10px] text-[#5F6B64] bg-white border border-[#DDE3DE] px-2 py-0.5 rounded font-medium">
                  Updates as you type
                </span>
              </div>

              {/* Card preview */}
              <div className="rounded-2xl bg-white border border-[#DDE3DE] shadow-lift overflow-hidden">
                {/* Image */}
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={formData.image || PRESET_IMAGES[0].url}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Discount chip */}
                  <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl font-display font-black text-sm bg-[#0E7A53] text-white shadow">
                    {formData.discount || 'SPECIAL OFFER'}
                  </div>

                  {/* Timer preview */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-black/80 text-white">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {formData.durationMode === 'custom'
                        ? `${getDurationHumanSummary(formData.customExpiryDateTime).text || 'Custom'} remaining`
                        : `${formData.durationHours}h remaining`}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-2 bg-white">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F1B15]">
                      {formData.shopName || 'Your Shop Name'}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#F5F6F3] text-[#5F6B64] border border-[#DDE3DE]">
                      {formData.category}
                    </span>
                  </div>

                  <h4 className="font-display font-bold text-base text-[#0F1B15] leading-snug">
                    {formData.headline || 'Your catchy offer title will display right here...'}
                  </h4>

                  {/* Channel Badges & Direct Action Links Preview */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {formData.offerTypeOnline && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#0E7A53] border border-emerald-200">
                        <Globe className="w-2.5 h-2.5" /> Online
                      </span>
                    )}
                    {formData.offerTypeOffline && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        <Store className="w-2.5 h-2.5" /> In-Store
                      </span>
                    )}

                    {/* Direct Website / Buy Link Icon (Symbol only) */}
                    {formData.buyLinkActive && formData.buyLink && (
                      <a
                        href={formData.buyLink.startsWith('http') ? formData.buyLink : `https://${formData.buyLink}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#E6F4EE] hover:bg-[#0E7A53] text-[#0E7A53] hover:text-white border border-[#0E7A53]/30 transition shadow-sm shrink-0"
                        title={`Open Website / Buy Link: ${formData.buyLink}`}
                        aria-label="Website Link"
                      >
                        <Link className="w-3 h-3 stroke-[2.5]" />
                      </a>
                    )}

                    {/* Direct WhatsApp Icon (Symbol only) */}
                    {formData.whatsappActive && formData.whatsappNumber && (
                      <a
                        href={`https://wa.me/${formData.whatsappNumber.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-300 transition shadow-sm ml-auto shrink-0"
                        title={`Chat on WhatsApp: ${formData.whatsappNumber}`}
                        aria-label="Chat on WhatsApp"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                      </a>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#E5EAE6] flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white bg-[#10231A] px-2 py-1 rounded-lg truncate max-w-[210px] shadow-sm">
                      <MapPin className="w-3 h-3 text-white shrink-0" />
                      <span className="truncate">
                        {formData.location 
                          ? (formData.address ? `${formData.address}, ${formData.location}` : formData.location)
                          : (formData.address || 'Your Shop Address & Location')}
                      </span>
                    </span>

                    <span className="text-[#0E7A53] font-semibold text-xs">Active Deal</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Informational tip */}
            <div className="mt-6 p-4 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#5F6B64] space-y-1 shadow-sm">
              <p className="font-semibold text-[#0F1B15] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#0E7A53]" /> Free Instant Visibility
              </p>
              <p>
                Once posted, your offer appears on the live board right away for local visitors.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
