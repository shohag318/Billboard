import React, { useEffect } from 'react';
import { useBillboard } from '../context/BillboardContext';
import { getTimeRemaining } from '../utils/formatters';
import { 
  X, 
  MapPin, 
  Clock, 
  Tag, 
  Share2, 
  Star, 
  CheckCircle, 
  Store, 
  Users,
  Globe,
  ExternalLink,
  Link
} from 'lucide-react';
import { WhatsAppIcon } from './common/Icons';

export default function OfferDetailsModal() {
  const { offers, selectedOffer, setSelectedOffer, showToast } = useBillboard();

  const liveSelectedOffer = selectedOffer
    ? (offers.find(o => o.id === selectedOffer.id) || selectedOffer)
    : null;

  useEffect(() => {
    if (!liveSelectedOffer) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedOffer(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [liveSelectedOffer, setSelectedOffer]);

  if (!liveSelectedOffer) return null;

  const timeLeft = getTimeRemaining(liveSelectedOffer.expiresAt);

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
    <div
      onClick={() => setSelectedOffer(null)}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-5 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={liveSelectedOffer.headline}
        className="relative w-full sm:max-w-xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white border border-[#DDE3DE] shadow-modal overflow-hidden"
      >
        {/* Top Image Banner with Badges & Top-Right Close */}
        <div className="relative h-48 sm:h-56 w-full bg-slate-100 shrink-0">
          <img
            src={liveSelectedOffer.image}
            alt={liveSelectedOffer.shopName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/40" />

          {/* Discount badge */}
          <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C7F284] text-[#10231A] font-display font-extrabold text-sm sm:text-base shadow-lg">
            <Tag className="w-4 h-4" />
            {liveSelectedOffer.discount}
          </div>

          {/* Top-right Share & Close symbols */}
          <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share this deal"
              title="Share this deal"
              className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#10231A] shadow-lg flex items-center justify-center transition hover:scale-105 active:scale-95"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedOffer(null)}
              aria-label="Close window"
              title="Close window"
              className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#10231A] shadow-lg flex items-center justify-center transition hover:scale-105 active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Countdown & Claims */}
          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-white">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#10231A]/85 backdrop-blur-md border border-white/15 font-semibold">
              <Clock className={`w-3.5 h-3.5 ${timeLeft.isExpired ? 'text-rose-300' : 'text-[#C7F284]'}`} />
              {timeLeft.formatted}
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#10231A]/85 backdrop-blur-md border border-white/15 font-semibold text-[#C7F284]">
              <Users className="w-3.5 h-3.5" />
              {liveSelectedOffer.claimsCount || 0} Saved
            </span>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 sm:p-6 space-y-4 bg-white overflow-y-auto overscroll-contain flex-1">
          {/* Shop name & Rating */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <Store className="w-4 h-4 text-[#0E7A53] shrink-0" />
                <h3 className="font-semibold text-xs sm:text-sm text-[#5F6B64] truncate">
                  {liveSelectedOffer.shopName}
                </h3>
                {liveSelectedOffer.verified && (
                  <CheckCircle className="w-3.5 h-3.5 text-[#0E7A53] shrink-0" />
                )}
              </div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0F1B15] leading-snug">
                {liveSelectedOffer.headline}
              </h2>
            </div>

            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F6F3] border border-[#DDE3DE] text-amber-600 text-xs font-bold shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{liveSelectedOffer.rating || 4.9}</span>
            </div>
          </div>

          {/* Description & Terms */}
          {liveSelectedOffer.description && (
            <div className="p-3.5 rounded-2xl bg-[#F5F6F3] border border-[#E5EAE6] space-y-1">
              <h4 className="text-[11px] font-bold text-[#5F6B64] uppercase tracking-wider">
                Description & Terms
              </h4>
              <p className="text-[#0F1B15] text-sm leading-relaxed whitespace-pre-line">
                {liveSelectedOffer.description}
              </p>
            </div>
          )}

          {/* Offer for: Online or Offline Buy Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[#5F6B64] uppercase tracking-wider mr-0.5">Offer For:</span>
            {liveSelectedOffer.offerTypeOnline !== false && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6F4EE] text-[#0B6243] border border-[#0E7A53]/20">
                <Globe className="w-3 h-3" />
                <span>Online Buy Available</span>
              </span>
            )}
            {liveSelectedOffer.offerTypeOffline !== false && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
                <Store className="w-3 h-3" />
                <span>Offline Buy (In-Store)</span>
              </span>
            )}
          </div>

          {/* Direct Buy Link & WhatsApp Action Buttons */}
          {((liveSelectedOffer.buyLinkActive !== false && liveSelectedOffer.buyLink) || (liveSelectedOffer.whatsappActive !== false && liveSelectedOffer.whatsappNumber)) && (
            <div className="p-3.5 rounded-2xl bg-[#F5F6F3] border border-[#E5EAE6] space-y-2">
              <div className="text-[11px] font-bold text-[#5F6B64] uppercase tracking-wider">
                Direct Purchase & Shop Contact
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {liveSelectedOffer.buyLinkActive !== false && liveSelectedOffer.buyLink && (
                  <a
                    href={liveSelectedOffer.buyLink.startsWith('http') ? liveSelectedOffer.buyLink : `https://${liveSelectedOffer.buyLink}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl font-bold text-xs bg-[#10231A] hover:bg-[#1b3929] text-white shadow-sm transition"
                  >
                    <Link className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Buy Online / Website</span>
                    <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
                  </a>
                )}

                {liveSelectedOffer.whatsappActive !== false && liveSelectedOffer.whatsappNumber && (
                  <a
                    href={`https://wa.me/${liveSelectedOffer.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl font-bold text-xs bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow-sm transition"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 fill-white shrink-0" />
                    <span className="truncate">{liveSelectedOffer.whatsappNumber}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Location & Hours cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pb-1">
            <div className="p-3.5 rounded-2xl bg-[#10231A] text-white flex items-start gap-2.5 shadow-sm">
              <MapPin className="w-4 h-4 text-[#C7F284] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <span className="font-bold text-white/80 text-[11px] uppercase tracking-wide">Shop Address</span>
                  {liveSelectedOffer.distanceKm !== undefined && liveSelectedOffer.distanceKm !== null && (
                    <span className="px-1.5 py-0.5 rounded-full bg-white text-[#10231A] font-bold text-[10px]">
                      {liveSelectedOffer.distanceKm} km away
                    </span>
                  )}
                </div>
                <span className="text-white font-medium leading-snug block">
                  {liveSelectedOffer.location 
                    ? (liveSelectedOffer.address ? `${liveSelectedOffer.address}, ${liveSelectedOffer.location}` : liveSelectedOffer.location) 
                    : liveSelectedOffer.address}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#E6F4EE] border border-[#0E7A53]/20 text-[#10231A] flex items-start gap-2.5 shadow-sm">
              <Clock className="w-4 h-4 text-[#0E7A53] shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-bold text-[#0B6243] text-[11px] uppercase tracking-wide">Duration</span>
                  <span className={`px-1.5 py-0.5 rounded-full font-bold text-[10px] ${
                    timeLeft.isExpired ? 'bg-rose-100 text-rose-700' : 'bg-white text-[#0B6243]'
                  }`}>
                    {timeLeft.formatted}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-[#10231A] text-white font-medium text-[11px] inline-block">
                  {liveSelectedOffer.operatingHours || 'Daily: 8:00 AM - 8:30 PM'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
