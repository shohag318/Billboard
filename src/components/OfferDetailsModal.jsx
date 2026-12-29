import React, { useState } from 'react';
import { useBillboard } from '../context/BillboardContext';
import { getTimeRemaining } from '../utils/formatters';
import { 
  X, 
  MapPin, 
  Clock, 
  Tag, 
  Check, 
  Share2, 
  Star, 
  CheckCircle, 
  Store, 
  Users,
  Bookmark,
  Globe,
  ExternalLink,
  Link
} from 'lucide-react';
import { WhatsAppIcon } from './common/Icons';

export default function OfferDetailsModal() {
  const { offers, selectedOffer, setSelectedOffer, claimOffer, showToast } = useBillboard();
  const [claimedOfferId, setClaimedOfferId] = useState(null);

  const liveSelectedOffer = selectedOffer
    ? (offers.find(o => o.id === selectedOffer.id) || selectedOffer)
    : null;

  if (!liveSelectedOffer) return null;

  const claimed = claimedOfferId === liveSelectedOffer.id;
  const timeLeft = getTimeRemaining(liveSelectedOffer.expiresAt);

  const handleClaim = () => {
    claimOffer(liveSelectedOffer.id);
    setClaimedOfferId(liveSelectedOffer.id);
    showToast(`Offer saved! Present this screen at ${liveSelectedOffer.shopName} to redeem.`);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${liveSelectedOffer.discount} at ${liveSelectedOffer.shopName}`,
        text: liveSelectedOffer.headline,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('Link copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white border border-[#DDE3DE] shadow-modal overflow-hidden my-6">
        
        {/* Top Image with Badges */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-100">
          <img
            src={liveSelectedOffer.image}
            alt={liveSelectedOffer.shopName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />


          {/* Discount badge */}
          <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#0E7A53] text-white font-display font-extrabold text-xl shadow-lg">
            <Tag className="w-5 h-5 fill-white" />
            {liveSelectedOffer.discount}
          </div>

          {/* Countdown & Claims */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/20 font-mono">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              {timeLeft.formatted}
            </span>

            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-white/20 font-semibold text-emerald-400">
              <Users className="w-3.5 h-3.5" />
              {liveSelectedOffer.claimsCount || 0} Saved
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6 bg-white">
          
          {/* Shop name & Rating */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Store className="w-4 h-4 text-[#0E7A53]" />
                <h3 className="font-bold text-sm text-[#5F6B64]">
                  {liveSelectedOffer.shopName}
                </h3>
                {liveSelectedOffer.verified && (
                  <CheckCircle className="w-4 h-4 text-[#0E7A53]" />
                )}
              </div>
              <h2 className="font-display font-extrabold text-2xl text-[#0F1B15] leading-snug">
                {liveSelectedOffer.headline}
              </h2>
            </div>

            <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-amber-500 text-sm font-bold shrink-0">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>{liveSelectedOffer.rating || 4.9}</span>
            </div>
          </div>

          {/* Description & Terms */}
          {liveSelectedOffer.description && (
            <div className="p-3.5 rounded-2xl bg-[#F5F6F3] border border-[#DDE3DE] space-y-1.5">
              <h4 className="text-xs font-bold text-[#0F1B15] uppercase tracking-wider flex items-center gap-1.5">
                <span>Description & Terms:</span>
              </h4>
              <p className="text-[#0F1B15] text-sm leading-relaxed whitespace-pre-line">
                {liveSelectedOffer.description}
              </p>
            </div>
          )}

          {/* Offer for: Online or Offline Buy Badges */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold text-[#5F6B64] uppercase tracking-wider mr-1">Offer For:</span>
            {liveSelectedOffer.offerTypeOnline !== false && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#0E7A53] border border-emerald-200">
                <Globe className="w-3.5 h-3.5" />
                <span>Online Buy Available</span>
              </span>
            )}
            {liveSelectedOffer.offerTypeOffline !== false && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300">
                <Store className="w-3.5 h-3.5" />
                <span>Offline Buy (In-Store)</span>
              </span>
            )}
          </div>

          {/* Direct Buy Link & WhatsApp Action Buttons */}
          {((liveSelectedOffer.buyLinkActive !== false && liveSelectedOffer.buyLink) || (liveSelectedOffer.whatsappActive !== false && liveSelectedOffer.whatsappNumber)) && (
            <div className="p-3.5 rounded-2xl bg-[#F5F6F3] border border-[#DDE3DE] space-y-2">
              <div className="text-[11px] font-bold text-[#5F6B64] uppercase tracking-wider">
                Direct Purchase & Shop Contact
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {liveSelectedOffer.buyLinkActive !== false && liveSelectedOffer.buyLink && (
                  <a
                    href={liveSelectedOffer.buyLink.startsWith('http') ? liveSelectedOffer.buyLink : `https://${liveSelectedOffer.buyLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[200px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow-sm transition"
                  >
                    <Link className="w-4 h-4 stroke-[2.5]" />
                    <span>Buy Online / Shop Website</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                )}

                {liveSelectedOffer.whatsappActive !== false && liveSelectedOffer.whatsappNumber && (
                  <a
                    href={`https://wa.me/${liveSelectedOffer.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[200px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition"
                  >
                    <WhatsAppIcon className="w-4 h-4 fill-white" />
                    <span>WhatsApp / Call: {liveSelectedOffer.whatsappNumber}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Location & Hours cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#10231A] text-white flex items-start gap-2.5 shadow-sm">
              <MapPin className="w-4 h-4 text-white shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-bold text-white/90">Shop Address</span>
                  {liveSelectedOffer.distanceKm !== undefined && liveSelectedOffer.distanceKm !== null && (
                    <span className="px-1.5 py-0.5 rounded bg-white text-[#10231A] font-bold text-[10px]">
                      {liveSelectedOffer.distanceKm} km away
                    </span>
                  )}
                </div>
                <span className="text-white font-medium">
                  {liveSelectedOffer.location 
                    ? (liveSelectedOffer.address ? `${liveSelectedOffer.address}, ${liveSelectedOffer.location}` : liveSelectedOffer.location) 
                    : liveSelectedOffer.address}
                </span>
              </div>

            </div>

            <div className="p-3.5 rounded-xl bg-[#D9F99D] border border-yellow-500/50 text-black flex items-start gap-2.5 shadow-sm">
              <Clock className="w-4 h-4 text-black shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-bold text-black text-xs">Duration</span>
                  <span className="px-1.5 py-0.5 rounded bg-white text-black font-bold text-[10px] shadow-sm">
                    {timeLeft.isExpired ? 'Expired' : `${timeLeft.formatted} left`}
                  </span>
                </div>
                <div className="text-black font-bold text-xs flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-black text-white font-medium text-[11px] inline-block shadow-sm">
                    {liveSelectedOffer.operatingHours || 'Daily: 8:00 AM - 8:30 PM'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Action Bar: Save button and Window Close on the right position */}
          <div className="pt-4 border-t border-[#E5EAE6] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleClaim}
                className={`flex items-center justify-center gap-2 py-2.5 px-6 rounded-xl font-display font-bold text-sm shadow transition cursor-pointer ${
                  claimed 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-[#0E7A53] hover:bg-[#0B6243] text-white'
                }`}
              >
                {claimed ? <Check className="w-4 h-4 stroke-[3]" /> : <Bookmark className="w-4 h-4 fill-white" />}
                <span>{claimed ? 'Saved ✓' : 'Save'}</span>
              </button>

              <button
                onClick={handleShare}
                className="p-2.5 rounded-xl bg-[#F5F6F3] hover:bg-[#E5EAE6] text-[#0F1B15] border border-[#DDE3DE] transition cursor-pointer"
                title="Share this deal"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setSelectedOffer(null)}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#F5F6F3] text-[#0F1B15] border border-[#DDE3DE] font-bold text-sm transition cursor-pointer flex items-center gap-1.5 ml-auto"
              title="Close window"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
