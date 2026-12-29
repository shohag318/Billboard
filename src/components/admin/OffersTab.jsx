import React, { useState, useMemo } from 'react';
import { useBillboard } from '../../context/BillboardContext';
import { getTimeRemaining } from '../../utils/formatters';
import {
  Search,
  PlusCircle,
  CheckCircle,
  Star,
  Eye,
  Edit2,
  Trash2,
  X,
  Globe,
  Store,
  ExternalLink,
  MessageCircle,
  MapPin,
  Clock,
  Tag,
  Users,
} from 'lucide-react';

export default function OffersTab({ initialSearch = '' }) {
  const {
    setIsAdminOpen,
    offers,
    categories,
    managedLocations,
    deleteOffer,
    toggleFeatureOffer,
    toggleVerifyOffer,
    updateOffer,
    handlePostOfferClick,
    setSelectedOffer,
  } = useBillboard();

  const [adminSearch, setAdminSearch] = useState(initialSearch);
  const [editingOffer, setEditingOffer] = useState(null);
  const [editFormData, setEditFormData] = useState({
    headline: '',
    shopName: '',
    discount: '',
    category: 'food',
    location: '',
    address: '',
    description: '',
    image: '',
    rating: 4.9,
    verified: true,
    featured: false,
    operatingHours: 'Daily: 9:00 AM - 8:00 PM',
    offerTypeOnline: true,
    offerTypeOffline: true,
    buyLink: '',
    buyLinkActive: true,
    whatsappNumber: '',
    whatsappActive: true,
  });

  const filteredOffers = useMemo(() => {
    if (!adminSearch.trim()) return offers;
    const q = adminSearch.toLowerCase();
    return offers.filter(
      (o) =>
        o.shopName.toLowerCase().includes(q) ||
        o.headline.toLowerCase().includes(q) ||
        (o.address || '').toLowerCase().includes(q) ||
        (o.location || '').toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q)
    );
  }, [offers, adminSearch]);

  const handleStartEdit = (offer) => {
    setEditingOffer(offer);
    setEditFormData({
      headline: offer.headline || '',
      shopName: offer.shopName || '',
      discount: offer.discount || '',
      category: offer.category || 'food',
      location: offer.location || '',
      address: offer.address || '',
      description: offer.description || '',
      image: offer.image || '',
      rating: offer.rating || 4.9,
      verified: !!offer.verified,
      featured: !!offer.featured,
      operatingHours: offer.operatingHours || 'Daily: 9:00 AM - 8:00 PM',
      offerTypeOnline: offer.offerTypeOnline !== false,
      offerTypeOffline: offer.offerTypeOffline !== false,
      buyLink: offer.buyLink || '',
      buyLinkActive: offer.buyLinkActive !== false,
      whatsappNumber: offer.whatsappNumber || '',
      whatsappActive: offer.whatsappActive !== false,
    });
  };

  const handleSaveOfferEdit = (e) => {
    e.preventDefault();
    if (!editingOffer) return;
    updateOffer(editingOffer.id, editFormData);
    setEditingOffer(null);
  };

  return (
    <>
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#F5F6F3]">
            
            {/* Search and Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                <input
                  type="text"
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  placeholder="Filter by shop, offer title, address, category..."
                  className="w-full pl-10 pr-9 py-2 rounded-xl bg-white border border-[#DDE3DE] text-xs text-[#0F1B15] placeholder-[#5F6B64] focus:outline-none focus:border-[#0E7A53]"
                />
                {adminSearch && (
                  <button onClick={() => setAdminSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F6B64]">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => {
                    setIsAdminOpen(false);
                    handlePostOfferClick();
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E7A53] hover:bg-[#0B6243] text-white text-xs font-bold shadow-sm transition"
                >
                  <PlusCircle className="w-4 h-4 stroke-[2.5]" />
                  <span>Broadcast As Admin</span>
                </button>
              </div>
            </div>

            {/* Offers List */}
            <div className="space-y-3">
              {filteredOffers.length > 0 ? (
                filteredOffers.map(offer => {
                  const timeLeft = getTimeRemaining(offer.expiresAt);

                  return (
                    <div
                      key={offer.id}
                      className="p-4 rounded-2xl bg-white border border-[#DDE3DE] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-[#0E7A53]/40 transition"
                    >
                      {/* Left: Thumbnail & Details */}
                      <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                        <img
                          src={offer.image}
                          alt={offer.shopName}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E5EAE6]"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-bold text-sm text-[#0F1B15] truncate">{offer.shopName}</span>
                            {offer.verified && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-[#0E7A53] border border-emerald-200">
                                <CheckCircle className="w-3 h-3" /> Verified
                              </span>
                            )}
                            {offer.featured && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Spotlight
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#0E7A53] text-white">
                              {offer.discount}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#F5F6F3] text-[#5F6B64]">
                              {offer.category}
                            </span>
                          </div>

                          <p className="text-xs text-[#0F1B15] font-medium line-clamp-1">
                            {offer.headline}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-[#5F6B64]">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#0E7A53]" /> {offer.location ? (offer.address ? `${offer.address}, ${offer.location}` : offer.location) : offer.address}
                            </span>

                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600" /> {timeLeft.formatted}
                            </span>
                            <span className="flex items-center gap-1 font-mono text-emerald-700 font-semibold">
                              <Users className="w-3 h-3" /> {offer.claimsCount || 0} claims
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Moderation Controls */}
                      <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                        <button
                          onClick={() => toggleFeatureOffer(offer.id)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            offer.featured
                              ? 'bg-amber-50 border-amber-300 text-amber-800'
                              : 'bg-white border-[#DDE3DE] text-[#5F6B64] hover:text-[#0F1B15]'
                          }`}
                          title="Pin/Unpin to Spotlight Billboard"
                        >
                          <Star className={`w-3.5 h-3.5 ${offer.featured ? 'fill-amber-500 text-amber-500' : ''}`} />
                          <span>{offer.featured ? 'Spotlighted' : 'Pin'}</span>
                        </button>

                        <button
                          onClick={() => toggleVerifyOffer(offer.id)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            offer.verified
                              ? 'bg-emerald-50 border-emerald-300 text-[#0E7A53]'
                              : 'bg-white border-[#DDE3DE] text-[#5F6B64] hover:text-[#0F1B15]'
                          }`}
                          title="Toggle Verified SME checkmark"
                        >
                          <CheckCircle className={`w-3.5 h-3.5 ${offer.verified ? 'text-[#0E7A53]' : ''}`} />
                          <span>{offer.verified ? 'Verified' : 'Verify'}</span>
                        </button>

                        <button
                          onClick={() => handleStartEdit(offer)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-[#0F1B15] border border-[#DDE3DE] transition"
                          title="Edit Full Offer Details"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-[#0E7A53]" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => {
                            setSelectedOffer(offer);
                            setIsAdminOpen(false);
                          }}
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-[#5F6B64] hover:text-[#0F1B15] border border-[#DDE3DE] transition"
                          title="View on Billboard"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            if (window.confirm(`Take down "${offer.headline}" from ${offer.shopName}?`)) {
                              deleteOffer(offer.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition"
                          title="Take down offer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 bg-white rounded-2xl border border-[#DDE3DE]">
                  <Tag className="w-10 h-10 text-[#5F6B64] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#0F1B15]">No offers found matching "{adminSearch}"</p>
                  <p className="text-xs text-[#5F6B64] mt-1">Try adjusting your search query.</p>
                </div>
              )}
            </div>
          </div>

      {/* = */}
        {editingOffer && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="w-full max-w-xl rounded-2xl bg-white border border-[#DDE3DE] shadow-2xl p-6 space-y-4 animate-fade-in max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5EAE6]">
                <h3 className="font-bold text-base text-[#0F1B15]">
                  Edit Offer: {editingOffer.shopName}
                </h3>
                <button onClick={() => setEditingOffer(null)} className="text-[#5F6B64] hover:text-[#0F1B15]">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveOfferEdit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F1B15] mb-1">Shop / Business Name</label>
                    <input
                      type="text"
                      value={editFormData.shopName}
                      onChange={(e) => setEditFormData({ ...editFormData, shopName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F1B15] mb-1">Business Category</label>
                    <select
                      value={editFormData.category}
                      onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                    >
                      {categories.filter(c => c.id !== 'all').map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F1B15] mb-1">Headline / Offer Hook</label>
                  <input
                    type="text"
                    value={editFormData.headline}
                    onChange={(e) => setEditFormData({ ...editFormData, headline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F1B15] mb-1">Discount Banner Text</label>
                    <input
                      type="text"
                      value={editFormData.discount}
                      onChange={(e) => setEditFormData({ ...editFormData, discount: e.target.value })}
                      placeholder="e.g. 50% OFF"
                      className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F1B15] mb-1">Shop Location (Dropdown)</label>
                    <select
                      value={editFormData.location || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                    >
                      <option value="">Select Location...</option>
                      {managedLocations.map(loc => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F1B15] mb-1">Shop Address (Text)</label>
                  <input
                    type="text"
                    value={editFormData.address}
                    onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                    placeholder="e.g. 74 Maple Ave, Suite 10"
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                    required
                  />
                </div>


                <div>
                  <label className="block text-xs font-semibold text-[#0F1B15] mb-1">Image URL</label>
                  <input
                    type="url"
                    value={editFormData.image}
                    onChange={(e) => setEditFormData({ ...editFormData, image: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F1B15] mb-1">Description & Terms</label>
                  <textarea
                    rows="3"
                    value={editFormData.description}
                    onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:outline-none focus:border-[#0E7A53]"
                  />
                </div>

                {/* Purchase Channels & Contact (Controlled by Active / Inactive) */}
                <div className="p-3 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E5EAE6] pb-2">
                    <span className="text-xs font-bold text-[#0F1B15]">
                      Offer Channels & Direct Links (Active / Inactive)
                    </span>
                    <span className="text-[10px] text-[#5F6B64]">Click signs to toggle</span>
                  </div>

                  {/* Online or Offline Buy Toggles */}
                  <div className="grid grid-cols-2 gap-2">
                    <div 
                      onClick={() => setEditFormData({ ...editFormData, offerTypeOnline: !editFormData.offerTypeOnline })}
                      className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer transition select-none ${
                        editFormData.offerTypeOnline ? 'bg-white border-[#0E7A53]' : 'bg-gray-200/60 border-gray-300 opacity-70'
                      }`}
                    >
                      <span className="text-xs font-semibold text-[#0F1B15] flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#0E7A53]" /> Online Buy
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        editFormData.offerTypeOnline ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-gray-100 text-gray-500 border-gray-300'
                      }`}>
                        {editFormData.offerTypeOnline ? '● Active' : '○ Inactive'}
                      </span>
                    </div>

                    <div 
                      onClick={() => setEditFormData({ ...editFormData, offerTypeOffline: !editFormData.offerTypeOffline })}
                      className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer transition select-none ${
                        editFormData.offerTypeOffline ? 'bg-white border-[#0E7A53]' : 'bg-gray-200/60 border-gray-300 opacity-70'
                      }`}
                    >
                      <span className="text-xs font-semibold text-[#0F1B15] flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-amber-600" /> Offline Buy
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        editFormData.offerTypeOffline ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-gray-100 text-gray-500 border-gray-300'
                      }`}>
                        {editFormData.offerTypeOffline ? '● Active' : '○ Inactive'}
                      </span>
                    </div>
                  </div>

                  {/* Product Buy Link / Website */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-[#0F1B15] flex items-center gap-1">
                        <ExternalLink className="w-3 h-3 text-[#0E7A53]" /> Product Buy Link / Shop Website:
                      </label>
                      <button
                        type="button"
                        onClick={() => setEditFormData({ ...editFormData, buyLinkActive: !editFormData.buyLinkActive })}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                          editFormData.buyLinkActive ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-gray-200 text-gray-500 border-gray-300'
                        }`}
                      >
                        {editFormData.buyLinkActive ? '● Active' : '○ Inactive'}
                      </button>
                    </div>
                    <input
                      type="url"
                      value={editFormData.buyLink}
                      onChange={(e) => setEditFormData({ ...editFormData, buyLink: e.target.value })}
                      disabled={!editFormData.buyLinkActive}
                      placeholder={editFormData.buyLinkActive ? "https://yourshop.com/product" : "Inactive"}
                      className={`w-full px-3 py-1.5 rounded-xl border text-xs text-[#0F1B15] transition ${
                        editFormData.buyLinkActive ? 'bg-white border-[#DDE3DE] focus:border-[#0E7A53]' : 'bg-gray-100 border-dashed border-gray-300 text-gray-400'
                      }`}
                    />
                  </div>

                  {/* WhatsApp Number or Shop Number */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-[#0F1B15] flex items-center gap-1">
                        <MessageCircle className="w-3 h-3 text-emerald-600" /> WhatsApp Number or Shop Number:
                      </label>
                      <button
                        type="button"
                        onClick={() => setEditFormData({ ...editFormData, whatsappActive: !editFormData.whatsappActive })}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                          editFormData.whatsappActive ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-gray-200 text-gray-500 border-gray-300'
                        }`}
                      >
                        {editFormData.whatsappActive ? '● Active' : '○ Inactive'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={editFormData.whatsappNumber}
                      onChange={(e) => setEditFormData({ ...editFormData, whatsappNumber: e.target.value })}
                      disabled={!editFormData.whatsappActive}
                      placeholder={editFormData.whatsappActive ? "+1 (555) 234-5678" : "Inactive"}
                      className={`w-full px-3 py-1.5 rounded-xl border text-xs text-[#0F1B15] transition ${
                        editFormData.whatsappActive ? 'bg-white border-[#DDE3DE] focus:border-emerald-500' : 'bg-gray-100 border-dashed border-gray-300 text-gray-400'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 p-3 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE]">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#0F1B15]">
                    <input
                      type="checkbox"
                      checked={editFormData.verified}
                      onChange={(e) => setEditFormData({ ...editFormData, verified: e.target.checked })}
                      className="w-4 h-4 text-[#0E7A53] rounded accent-[#0E7A53]"
                    />
                    <span>Verified SME Badge</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#0F1B15]">
                    <input
                      type="checkbox"
                      checked={editFormData.featured}
                      onChange={(e) => setEditFormData({ ...editFormData, featured: e.target.checked })}
                      className="w-4 h-4 text-amber-500 rounded accent-amber-500"
                    />
                    <span>Pin To Spotlight Screen</span>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5EAE6]">
                  <button
                    type="button"
                    onClick={() => setEditingOffer(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#E5EAE6] hover:bg-[#D8DADF] text-[#0F1B15]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow"
                  >
                    Save Offer Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

    </>
  );
}
