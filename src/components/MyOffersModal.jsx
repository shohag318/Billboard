import React, { useState, useRef } from 'react';
import { useBillboard } from '../context/BillboardContext';
import { PRESET_IMAGES } from '../data/initialOffers';
import { 
  X, 
  Trash2, 
  Eye, 
  PlusCircle, 
  Store, 
  Users, 
  Clock, 
  Pencil, 
  Save, 
  Power, 
  Upload,
  Globe,
  MessageCircle,
  Phone,
  ExternalLink,
  ShoppingBag,
  Calendar,
  Link
} from 'lucide-react';
import { 
  getTimeRemaining, 
  formatDatetimeLocal, 
  formatFriendlyDatetime, 
  getDurationHumanSummary,
  calculateExpiryAndDuration 
} from '../utils/formatters';
import { WhatsAppIcon } from './common/Icons';

export default function MyOffersModal() {
  const { 
    isMyOffersOpen, 
    setIsMyOffersOpen, 
    offers, 
    myOfferIds, 
    setMyOfferIds,
    updateOffer,
    toggleOfferStatus,
    deleteOffer, 
    setSelectedOffer,
    handlePostOfferClick,
    currentUser,
    shopDisplayName,
    categories,
    availableLocations
  } = useBillboard();


  // State for editing
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editErrors, setEditErrors] = useState({});
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const editFileInputRef = useRef(null);

  // Filter tabs: 'all', 'active', 'inactive'
  const [filterTab, setFilterTab] = useState('all');

  if (!isMyOffersOpen || !currentUser) return null;

  // Filter ads that belong to the merchant
  const myOffers = offers.filter(o => 
    myOfferIds.includes(o.id) || 
    (shopDisplayName && o.shopName && shopDisplayName.toLowerCase() === o.shopName.toLowerCase())
  );

  const activeCount = myOffers.filter(o => o.status !== 'inactive' && o.active !== false).length;
  const inactiveCount = myOffers.length - activeCount;

  // Filtered by selected tab
  const displayedOffers = myOffers.filter(offer => {
    const isActive = offer.status !== 'inactive' && offer.active !== false;
    if (filterTab === 'active') return isActive;
    if (filterTab === 'inactive') return !isActive;
    return true;
  });

  // Start editing an offer
  const handleStartEdit = (offer) => {
    let customExpiry = '';
    if (offer.expiresAt) {
      customExpiry = formatDatetimeLocal(new Date(offer.expiresAt));
    } else {
      customExpiry = formatDatetimeLocal(new Date(Date.now() + 24 * 60 * 60 * 1000));
    }

    setEditingOfferId(offer.id);
    setEditForm({
      shopName: offer.shopName || '',
      category: offer.category || 'food',
      headline: offer.headline || '',
      discount: offer.discount || '',
      location: offer.location || '',
      address: offer.address || '',
      operatingHours: offer.operatingHours || 'Daily: 9:00 AM - 8:00 PM',

      description: offer.description || '',
      image: offer.image || PRESET_IMAGES[0].url,
      durationMode: 'custom',
      customExpiryDateTime: customExpiry,
      durationHours: offer.durationHours || 24,
      expiresAt: offer.expiresAt,
      status: offer.status === 'inactive' || offer.active === false ? 'inactive' : 'active',
      offerTypeOnline: offer.offerTypeOnline !== false,
      offerTypeOffline: offer.offerTypeOffline !== false,
      buyLink: offer.buyLink || '',
      buyLinkActive: offer.buyLinkActive !== false,
      whatsappNumber: offer.whatsappNumber || '',
      whatsappActive: offer.whatsappActive !== false
    });
    setEditErrors({});
  };

  // Cancel edit mode
  const handleCancelEdit = () => {
    setEditingOfferId(null);
    setEditForm({});
    setEditErrors({});
  };

  // Handle edit form inputs
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
    if (editErrors[name]) {
      setEditErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Process photo upload in edit mode
  const handleEditPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    setIsUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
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
        setEditForm(prev => ({ ...prev, image: dataUrl }));
        setIsUploadingPhoto(false);
      };
      img.onerror = () => {
        setEditForm(prev => ({ ...prev, image: event.target.result }));
        setIsUploadingPhoto(false);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Save changes
  const handleSaveEdit = (offerId) => {
    const errors = {};
    if (!editForm.shopName?.trim()) errors.shopName = 'Shop name is required';
    if (!editForm.headline?.trim()) errors.headline = 'Headline is required';
    if (!editForm.discount?.trim()) errors.discount = 'Discount text is required';
    if (!editForm.location) errors.location = 'Location is required';
    if (!editForm.address?.trim()) errors.address = 'Address is required';


    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    const channels = [];
    if (editForm.offerTypeOnline) channels.push('online');
    if (editForm.offerTypeOffline) channels.push('in-store');
    if (channels.length === 0) channels.push('in-store');

    const { expiresAt, calculatedDurationHours } = calculateExpiryAndDuration({
      durationMode: editForm.durationMode,
      customExpiryDateTime: editForm.customExpiryDateTime,
      durationHours: editForm.durationHours,
      fallbackExpiresAt: editForm.expiresAt
    });

    const updatedData = {
      ...editForm,
      expiresAt,
      durationHours: calculatedDurationHours,
      channels,
      active: editForm.status === 'active',
      discountPercent: parseInt(editForm.discount) || 30
    };

    updateOffer(offerId, updatedData);
    setEditingOfferId(null);
    setEditForm({});
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-4xl rounded-3xl bg-white border border-[#DDE3DE] shadow-modal overflow-hidden my-6">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-5 border-b border-[#E5EAE6] bg-[#F5F6F3]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-100 text-[#0E7A53] shadow-sm">
              <Store className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-lg text-[#0F1B15]">
                  My Active Billboard Ads
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0E7A53] text-white">
                  {myOffers.length}
                </span>
              </div>
              <p className="text-xs text-[#5F6B64]">
                Manage, edit, activate/deactivate, and post billboard ads live across the network.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {/* ADD NEW BUTTON */}
            <button
              onClick={() => {
                setIsMyOffersOpen(false);
                handlePostOfferClick();
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow-md shadow-emerald-500/20 active:scale-95 transition"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.5]" />
              <span>Add New Ad</span>
            </button>

            <button
              onClick={() => setIsMyOffersOpen(false)}
              className="p-2 rounded-xl text-[#5F6B64] hover:text-[#0F1B15] hover:bg-[#E5EAE6] transition"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Navigation Tabs: All / Active / Inactive */}
        {myOffers.length > 0 && (
          <div className="flex items-center gap-2 px-6 py-3 border-b border-[#E5EAE6] bg-white text-xs">
            <span className="font-bold text-[#5F6B64] uppercase tracking-wider text-[11px] mr-1">
              Filter:
            </span>
            <button
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                filterTab === 'all'
                  ? 'bg-[#0E7A53] text-white shadow-sm'
                  : 'bg-[#F5F6F3] text-[#5F6B64] hover:text-[#0F1B15] border border-[#DDE3DE]'
              }`}
            >
              <span>All Ads</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${filterTab === 'all' ? 'bg-white/20 text-white' : 'bg-[#E5EAE6] text-[#0F1B15]'}`}>
                {myOffers.length}
              </span>
            </button>

            <button
              onClick={() => setFilterTab('active')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                filterTab === 'active'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Active</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${filterTab === 'active' ? 'bg-white/20 text-white' : 'bg-emerald-200/60 text-emerald-900'}`}>
                {activeCount}
              </span>
            </button>

            <button
              onClick={() => setFilterTab('inactive')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                filterTab === 'inactive'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-slate-400"></span>
              <span>Inactive</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${filterTab === 'inactive' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-800'}`}>
                {inactiveCount}
              </span>
            </button>
          </div>
        )}

        {/* Content list */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4 bg-white">
          {displayedOffers.length > 0 ? (
            displayedOffers.map(offer => {
              const time = getTimeRemaining(offer.expiresAt);
              const isCurrentlyEditing = editingOfferId === offer.id;
              const isActive = offer.status !== 'inactive' && offer.active !== false;

              // EDIT MODE CARD
              if (isCurrentlyEditing) {
                return (
                  <div
                    key={offer.id}
                    className="p-5 rounded-2xl bg-emerald-50/40 border-2 border-[#0E7A53] shadow-sm space-y-4 transition animate-fade-in"
                  >
                    <div className="flex items-center justify-between border-b border-emerald-200/60 pb-3">
                      <div className="flex items-center gap-2">
                        <Pencil className="w-4 h-4 text-[#0E7A53]" />
                        <h4 className="font-display font-bold text-sm text-[#0F1B15]">
                          Editing Billboard Ad: <span className="text-[#0E7A53]">{offer.shopName}</span>
                        </h4>
                      </div>

                      {/* Status Selector in Edit Mode: Active vs Inactive */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#0F1B15]">Status:</span>
                        <div className="inline-flex rounded-xl bg-white p-1 border border-[#DDE3DE]">
                          <button
                            type="button"
                            onClick={() => setEditForm(prev => ({ ...prev, status: 'active' }))}
                            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition ${
                              editForm.status === 'active'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'text-[#5F6B64] hover:text-[#0F1B15]'
                            }`}
                          >
                            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                            <span>Active</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditForm(prev => ({ ...prev, status: 'inactive' }))}
                            className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition ${
                              editForm.status === 'inactive'
                                ? 'bg-slate-700 text-white shadow-sm'
                                : 'text-[#5F6B64] hover:text-[#0F1B15]'
                            }`}
                          >
                            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                            <span>Inactive</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Edit Form Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                      {/* Shop Name */}
                      <div>
                        <label className="block font-semibold text-[#0F1B15] mb-1">
                          Shop Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="shopName"
                          value={editForm.shopName}
                          onChange={handleEditChange}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                        />
                        {editErrors.shopName && <p className="text-rose-500 text-[11px] mt-0.5">{editErrors.shopName}</p>}
                      </div>

                      {/* Business Category */}
                      <div>
                        <label className="block font-semibold text-[#0F1B15] mb-1">
                          Category
                        </label>
                        <select
                          name="category"
                          value={editForm.category}
                          onChange={handleEditChange}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                        >
                          {(categories || []).map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Offer Headline */}
                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-[#0F1B15] mb-1">
                          Offer Headline <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="headline"
                          value={editForm.headline}
                          onChange={handleEditChange}
                          placeholder="e.g. 50% Off All Sourdough Loaves Today"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                        />
                        {editErrors.headline && <p className="text-rose-500 text-[11px] mt-0.5">{editErrors.headline}</p>}
                      </div>

                      {/* Discount Text */}
                      <div>
                        <label className="block font-semibold text-[#0F1B15] mb-1">
                          Discount Banner Text <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="discount"
                          value={editForm.discount}
                          onChange={handleEditChange}
                          placeholder="e.g. 40% OFF, BOGO"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                        />
                        {editErrors.discount && <p className="text-rose-500 text-[11px] mt-0.5">{editErrors.discount}</p>}
                      </div>

                      {/* Shop Location (Dropdown) */}
                      <div>
                        <label className="block font-semibold text-[#0F1B15] mb-1">
                          Shop Location <span className="text-rose-500">*</span>
                        </label>
                        <select
                          name="location"
                          value={editForm.location || ''}
                          onChange={handleEditChange}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                        >
                          <option value="">Select Location...</option>
                          {availableLocations.map(loc => (
                            <option key={loc} value={loc}>{loc}</option>
                          ))}
                        </select>
                        {editErrors.location && <p className="text-rose-500 text-[11px] mt-0.5">{editErrors.location}</p>}
                      </div>

                      {/* Store Address (Text Input) */}
                      <div>
                        <label className="block font-semibold text-[#0F1B15] mb-1">
                          Shop Address <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="address"
                          value={editForm.address || ''}
                          onChange={handleEditChange}
                          placeholder="e.g. 142 Bleecker St, Suite 10"
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                        />
                        {editErrors.address && <p className="text-rose-500 text-[11px] mt-0.5">{editErrors.address}</p>}
                      </div>



                      {/* Billboard Run Duration & Expiry Date (Calendar Supported) */}
                      <div className="sm:col-span-2 p-3 rounded-2xl bg-[#F5F6F3] border border-[#DDE3DE] space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-semibold text-[#0F1B15] uppercase tracking-wider">
                            Billboard Run Duration & Expiry Date
                          </label>
                          <div className="flex items-center gap-1 bg-[#E5EAE6] p-0.5 rounded-lg text-[10px] font-bold">
                            <button
                              type="button"
                              onClick={() => setEditForm(prev => ({ ...prev, durationMode: 'preset' }))}
                              className={`px-2 py-0.5 rounded-md transition flex items-center gap-1 ${
                                editForm.durationMode === 'preset'
                                  ? 'bg-white text-[#0E7A53] shadow-sm'
                                  : 'text-[#5F6B64] hover:text-[#0F1B15]'
                              }`}
                            >
                              <Clock className="w-2.5 h-2.5" />
                              <span>Hours</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditForm(prev => ({ ...prev, durationMode: 'custom' }))}
                              className={`px-2 py-0.5 rounded-md transition flex items-center gap-1 ${
                                editForm.durationMode === 'custom'
                                  ? 'bg-[#0E7A53] text-white shadow-sm'
                                  : 'text-[#5F6B64] hover:text-[#0F1B15]'
                              }`}
                            >
                              <Calendar className="w-2.5 h-2.5" />
                              <span>Calendar</span>
                            </button>
                          </div>
                        </div>

                        {editForm.durationMode === 'preset' ? (
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                            <select
                              name="durationHours"
                              value={editForm.durationHours || '24'}
                              onChange={(e) => {
                                if (e.target.value === 'custom') {
                                  setEditForm(prev => ({ ...prev, durationMode: 'custom' }));
                                } else {
                                  handleEditChange(e);
                                }
                              }}
                              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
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
                                value={editForm.customExpiryDateTime || ''}
                                min={formatDatetimeLocal(new Date())}
                                onChange={(e) => {
                                  setEditForm(prev => ({ ...prev, customExpiryDateTime: e.target.value }));
                                }}
                                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#0E7A53] text-xs text-[#0F1B15] font-medium focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20"
                              />
                            </div>

                            {/* Quick Extension Shortcuts */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] text-[#5F6B64] font-semibold">Extend by:</span>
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
                                    const baseDate = editForm.customExpiryDateTime && new Date(editForm.customExpiryDateTime).getTime() > Date.now()
                                      ? new Date(editForm.customExpiryDateTime)
                                      : new Date();
                                    const newDate = new Date(baseDate.getTime() + item.days * 24 * 60 * 60 * 1000);
                                    setEditForm(prev => ({ ...prev, customExpiryDateTime: formatDatetimeLocal(newDate) }));
                                  }}
                                  className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[#E6F4EE] text-[#0E7A53] hover:bg-[#0E7A53] hover:text-white border border-[#0E7A53]/30 transition"
                                >
                                  {item.label}
                                </button>
                              ))}
                            </div>

                            {editForm.customExpiryDateTime && (
                              <div className="p-2 rounded-xl bg-white border border-[#0E7A53]/30 text-xs flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-bold text-[#0E7A53] truncate flex items-center gap-1 text-[11px]">
                                    <Clock className="w-3 h-3 shrink-0" />
                                    <span>Expires: {formatFriendlyDatetime(editForm.customExpiryDateTime)}</span>
                                  </p>
                                  <p className="text-[10px] text-[#5F6B64] mt-0.5">
                                    Remaining: <strong className="text-[#0F1B15]">{getDurationHumanSummary(editForm.customExpiryDateTime).text || '—'}</strong>
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setEditForm(prev => ({ ...prev, durationMode: 'preset' }))}
                                  className="text-[10px] font-semibold text-[#5F6B64] hover:text-[#0E7A53] underline shrink-0"
                                >
                                  Preset Hours
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Description & Terms */}
                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-[#0F1B15] mb-1">
                          Description & Terms
                        </label>
                        <textarea
                          name="description"
                          rows="2"
                          value={editForm.description}
                          onChange={handleEditChange}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                        />
                      </div>

                      {/* Purchase Channels & Direct Actions (WhatsApp, Link, Online, Offline) */}
                      <div className="sm:col-span-2 p-3.5 rounded-2xl bg-white border border-[#DDE3DE] space-y-3.5 shadow-sm">
                        <div className="flex items-center justify-between border-b border-[#E5EAE6] pb-2">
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
                              onClick={() => setEditForm(prev => ({ ...prev, offerTypeOnline: !prev.offerTypeOnline }))}
                              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 select-none ${
                                editForm.offerTypeOnline
                                  ? 'bg-emerald-50/70 border-[#0E7A53] ring-2 ring-[#0E7A53]/20 shadow-sm'
                                  : 'bg-[#F5F6F3] border-[#DDE3DE] opacity-70 hover:opacity-100'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`p-1.5 rounded-lg ${editForm.offerTypeOnline ? 'bg-white text-[#0E7A53] shadow-sm' : 'bg-gray-200 text-gray-500'}`}>
                                  <Globe className="w-3.5 h-3.5" />
                                </div>
                                <div>
                                  <span className="text-xs font-bold text-[#0F1B15] block">Online Buy</span>
                                  <span className="text-[10px] text-[#5F6B64]">Web store or product page</span>
                                </div>
                              </div>

                              <button
                                type="button"
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 border transition pointer-events-none ${
                                  editForm.offerTypeOnline
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                                    : 'bg-gray-200 text-gray-500 border-gray-300'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${editForm.offerTypeOnline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                                <span>{editForm.offerTypeOnline ? 'Active' : 'Inactive'}</span>
                              </button>
                            </div>

                            {/* Offline Buy (In-Store) Toggle Card */}
                            <div
                              onClick={() => setEditForm(prev => ({ ...prev, offerTypeOffline: !prev.offerTypeOffline }))}
                              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 select-none ${
                                editForm.offerTypeOffline
                                  ? 'bg-emerald-50/70 border-[#0E7A53] ring-2 ring-[#0E7A53]/20 shadow-sm'
                                  : 'bg-[#F5F6F3] border-[#DDE3DE] opacity-70 hover:opacity-100'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`p-1.5 rounded-lg ${editForm.offerTypeOffline ? 'bg-white text-[#0E7A53] shadow-sm' : 'bg-gray-200 text-gray-500'}`}>
                                  <Store className="w-3.5 h-3.5" />
                                </div>
                                <div>
                                  <span className="text-xs font-bold text-[#0F1B15] block">Offline Buy</span>
                                  <span className="text-[10px] text-[#5F6B64]">In-store walk-in redeem</span>
                                </div>
                              </div>

                              <button
                                type="button"
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 border transition pointer-events-none ${
                                  editForm.offerTypeOffline
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                                    : 'bg-gray-200 text-gray-500 border-gray-300'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${editForm.offerTypeOffline ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                                <span>{editForm.offerTypeOffline ? 'Active' : 'Inactive'}</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* 2. Product Buy Link / Shop Website Name */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-[#0F1B15] flex items-center gap-1.5">
                              <ExternalLink className="w-3.5 h-3.5 text-[#0E7A53]" />
                              <span>Product Buy Link / Shop Website Name:</span>
                            </label>

                            {/* Active / Inactive Toggle Sign */}
                            <button
                              type="button"
                              onClick={() => setEditForm(prev => ({ ...prev, buyLinkActive: !prev.buyLinkActive }))}
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 border transition cursor-pointer ${
                                editForm.buyLinkActive
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                                  : 'bg-gray-200 text-gray-500 border-gray-300'
                              }`}
                              title="Toggle Active / Inactive"
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${editForm.buyLinkActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                              <span>{editForm.buyLinkActive ? 'Active' : 'Inactive'}</span>
                            </button>
                          </div>

                          <div className="relative">
                            <Globe className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${editForm.buyLinkActive ? 'text-[#0E7A53]' : 'text-gray-400'}`} />
                            <input
                              type="url"
                              name="buyLink"
                              value={editForm.buyLink || ''}
                              onChange={handleEditChange}
                              disabled={!editForm.buyLinkActive}
                              placeholder={editForm.buyLinkActive ? "e.g. https://yourshop.com/product/deal or www.shopname.com" : "Product buy link is currently Inactive (click Active sign to enable)"}
                              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs text-[#0F1B15] placeholder-[#5F6B64] focus:outline-none focus:ring-2 focus:ring-[#0E7A53]/20 transition ${
                                editForm.buyLinkActive
                                  ? 'bg-white border-[#DDE3DE] focus:border-[#0E7A53]'
                                  : 'bg-gray-100 border-dashed border-gray-300 text-gray-400 cursor-not-allowed'
                              }`}
                            />
                          </div>
                        </div>

                        {/* 3. WhatsApp Number or Shop Number */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-[#0F1B15] flex items-center gap-1.5">
                              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span>WhatsApp Number or Shop Number:</span>
                            </label>

                            {/* Active / Inactive Toggle Sign */}
                            <button
                              type="button"
                              onClick={() => setEditForm(prev => ({ ...prev, whatsappActive: !prev.whatsappActive }))}
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 border transition cursor-pointer ${
                                editForm.whatsappActive
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm'
                                  : 'bg-gray-200 text-gray-500 border-gray-300'
                              }`}
                              title="Toggle Active / Inactive"
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${editForm.whatsappActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                              <span>{editForm.whatsappActive ? 'Active' : 'Inactive'}</span>
                            </button>
                          </div>

                          <div className="relative">
                            <Phone className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${editForm.whatsappActive ? 'text-emerald-600' : 'text-gray-400'}`} />
                            <input
                              type="text"
                              name="whatsappNumber"
                              value={editForm.whatsappNumber || ''}
                              onChange={handleEditChange}
                              disabled={!editForm.whatsappActive}
                              placeholder={editForm.whatsappActive ? "e.g. +1 (555) 234-5678 or 01712345678" : "WhatsApp/Shop number is currently Inactive (click Active sign to enable)"}
                              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs text-[#0F1B15] placeholder-[#5F6B64] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition ${
                                editForm.whatsappActive
                                  ? 'bg-white border-[#DDE3DE] focus:border-emerald-500'
                                  : 'bg-gray-100 border-dashed border-gray-300 text-gray-400 cursor-not-allowed'
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Photo / Visual Graphic */}
                      <div className="sm:col-span-2 p-3 rounded-xl bg-white border border-[#DDE3DE] space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="font-semibold text-[#0F1B15]">
                            Shop Photo / Visual Graphic
                          </label>
                          <input
                            type="file"
                            ref={editFileInputRef}
                            accept="image/*"
                            onChange={handleEditPhotoUpload}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => editFileInputRef.current?.click()}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#E6F4EE] text-[#0E7A53] hover:bg-[#0E7A53] hover:text-white transition"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{isUploadingPhoto ? 'Uploading...' : 'Upload New Photo'}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <img
                            src={editForm.image || PRESET_IMAGES[0].url}
                            alt="Ad Preview"
                            className="w-14 h-14 rounded-xl object-cover border border-[#DDE3DE] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <input
                              type="url"
                              name="image"
                              value={editForm.image?.startsWith('data:') ? '' : editForm.image}
                              onChange={handleEditChange}
                              placeholder="Or paste image URL..."
                              className="w-full px-3 py-1.5 rounded-lg bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15]"
                            />
                            <p className="text-[11px] text-[#5F6B64] mt-1">
                              {editForm.image?.startsWith('data:') ? 'Custom photo uploaded' : 'Using image URL or preset graphic'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons: Save & Cancel */}
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-emerald-200/60">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-[#5F6B64] hover:text-[#0F1B15] bg-white border border-[#DDE3DE] hover:bg-[#F5F6F3] transition"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSaveEdit(offer.id)}
                        className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow-md shadow-emerald-500/20 active:scale-95 transition"
                      >
                        <Save className="w-4 h-4 stroke-[2.5]" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </div>
                );
              }

              // VIEW MODE CARD
              return (
                <div
                  key={offer.id}
                  className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl border transition ${
                    isActive
                      ? 'bg-[#F5F6F3] border-[#DDE3DE] hover:border-[#0E7A53]/50 shadow-sm'
                      : 'bg-slate-50 border-dashed border-[#DDE3DE] opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="relative shrink-0">
                      <img
                        src={offer.image}
                        alt={offer.shopName}
                        className="w-16 h-16 rounded-2xl object-cover border border-[#DDE3DE] shadow-sm"
                      />
                      {/* Status indicator dot */}
                      <span
                        className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                          isActive ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                        title={isActive ? 'Active on billboard' : 'Inactive / Paused'}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-sm text-[#0F1B15] truncate">
                          {offer.shopName}
                        </span>

                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#0E7A53] text-white">
                          {offer.discount}
                        </span>

                        {/* ACTIVE / INACTIVE TOGGLE BUTTON */}
                        <button
                          onClick={() => toggleOfferStatus(offer.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                            isActive
                              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300'
                              : 'bg-slate-200 hover:bg-slate-300 text-slate-700 border-slate-300'
                          }`}
                          title={isActive ? 'Pause this offer' : 'Show this offer live'}
                        >
                          <Power className="w-2.5 h-2.5" />
                          <span>{isActive ? 'Active' : 'Inactive'}</span>
                        </button>
                      </div>

                      <p className="text-xs text-[#0F1B15] font-medium line-clamp-1">
                        {offer.headline}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-[#5F6B64]">
                        <span className="flex items-center gap-1 font-mono text-[#0E7A53] font-semibold">
                          <Users className="w-3 h-3" /> {offer.claimsCount || 0} claims
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-600" /> {time.formatted}
                        </span>
                        <span className="truncate max-w-[200px] text-slate-500">
                          📍 {offer.location ? (offer.address ? `${offer.address}, ${offer.location}` : offer.location) : offer.address}
                        </span>
                      </div>


                      {/* Active Channels & Direct Action indicators */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        {offer.offerTypeOnline !== false && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#0E7A53] border border-emerald-200">
                            <Globe className="w-2.5 h-2.5" /> Online
                          </span>
                        )}
                        {offer.offerTypeOffline !== false && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-300">
                            <Store className="w-2.5 h-2.5" /> In-Store
                          </span>
                        )}
                        {offer.buyLinkActive !== false && offer.buyLink && (
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E6F4EE] text-[#0E7A53] border border-[#0E7A53]/30 shrink-0" title={`Website / Buy Link: ${offer.buyLink}`}>
                            <Link className="w-2.5 h-2.5 stroke-[2.5]" />
                          </span>
                        )}
                        {offer.whatsappActive !== false && offer.whatsappNumber && (
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 shrink-0" title={`Chat on WhatsApp: ${offer.whatsappNumber}`}>
                            <WhatsAppIcon className="w-3 h-3 fill-current" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions: Edit, View, Delete */}
                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5EAE6]">
                    {/* EDIT BUTTON */}
                    <button
                      onClick={() => handleStartEdit(offer)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-[#0F1B15] border border-[#DDE3DE] hover:border-[#0E7A53] shadow-sm transition"
                      title="Edit ad details"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#0E7A53]" />
                      <span>Edit</span>
                    </button>

                    {/* VIEW DETAILS */}
                    <button
                      onClick={() => {
                        setSelectedOffer(offer);
                        setIsMyOffersOpen(false);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-[#0F1B15] border border-[#DDE3DE] transition"
                      title="View public offer card"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#5F6B64]" />
                      <span>View</span>
                    </button>

                    {/* TAKE DOWN / DELETE */}
                    <button
                      onClick={() => deleteOffer(offer.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition"
                      title="Permanently remove ad"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            /* Empty State */
            <div className="text-center py-12 px-4">
              <Store className="w-12 h-12 text-[#5F6B64] mx-auto mb-3 opacity-60" />
              <h3 className="font-display font-bold text-base text-[#0F1B15] mb-1">
                {filterTab === 'all' 
                  ? "You haven't posted any offers yet"
                  : `No ${filterTab} billboard ads found`}
              </h3>
              <p className="text-xs text-[#5F6B64] max-w-sm mx-auto mb-5">
                {filterTab === 'all'
                  ? 'Reach local shoppers. It takes less than a minute to post your first offer.'
                  : `Switch your filter tab or update ad statuses to manage active and inactive deals.`}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => {
                    setIsMyOffersOpen(false);
                    handlePostOfferClick();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-[#0E7A53] text-white shadow hover:bg-[#0B6243] transition"
                >
                  <PlusCircle className="w-4 h-4 stroke-[2.5]" />
                  <span>Post New Billboard Ad</span>
                </button>

                {myOffers.length === 0 && offers.length > 0 && (
                  <button
                    onClick={() => {
                      const sampleIds = offers.slice(0, 2).map(o => o.id);
                      setMyOfferIds(prev => Array.from(new Set([...prev, ...sampleIds])));
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-xs bg-white text-[#0E7A53] border border-[#DDE3DE] hover:bg-[#F5F6F3] transition"
                  >
                    <span>Link Sample Store Ads to Test</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
