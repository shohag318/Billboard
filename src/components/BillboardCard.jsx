import React, { useState, useEffect } from 'react';
import { useBillboard } from '../context/BillboardContext';
import { getTimeRemaining } from '../utils/formatters';
import {
  Clock,
  MapPin,
  CheckCircle2,
  Star,
  Link as LinkIcon,
  ArrowUpRight,
  Globe,
  Store,
} from 'lucide-react';
import { WhatsAppIcon } from './common/Icons';

export default function BillboardCard({ offer, compact = false }) {
  const { setSelectedOffer, incrementOfferViews, t } = useBillboard();
  const [timeLeft, setTimeLeft] = useState(() => getTimeRemaining(offer.expiresAt));

  const handleOpenOffer = () => {
    if (incrementOfferViews) incrementOfferViews(offer.id);
    setSelectedOffer(offer);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(offer.expiresAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [offer.expiresAt]);

  const locationText = offer.location
    ? (offer.address ? `${offer.address}, ${offer.location}` : offer.location)
    : offer.address;

  return (
    <article
      onClick={handleOpenOffer}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleOpenOffer(); } }}
      role="button"
      tabIndex={0}
      className="group relative flex flex-col rounded-2xl bg-white border border-[#E5EAE6] shadow-card hover:shadow-lift hover:-translate-y-1 hover:border-[#0E7A53]/30 transition-all duration-200 overflow-hidden cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0E7A53]"
    >
      {/* Image */}
      <div className={`relative w-full overflow-hidden bg-[#EEF1EE] ${compact ? 'h-36' : 'h-44 sm:h-48'}`}>
        {offer.image ? (
          <img
            src={offer.image}
            alt={offer.shopName}
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#8A968F]"><Store className="w-8 h-8" /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#10231A]/70 via-transparent to-black/10 pointer-events-none" />

        <div className={`absolute ${compact ? 'top-2.5 left-2.5 right-2.5' : 'top-3 left-3 right-3'} flex items-start justify-between gap-2 pointer-events-none`}>
          <span className={`inline-flex items-center gap-1 rounded-full bg-[#C7F284] text-[#10231A] font-display font-extrabold shadow-sm ${compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'}`}>
            {offer.discount}
          </span>
          {offer.tag && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#10231A] shadow-sm">
              {offer.tag}
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10231A]/80 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-white">
            <Clock className={`w-3 h-3 ${timeLeft.hours < 4 ? 'text-rose-300' : 'text-[#C7F284]'}`} />
            <span>{timeLeft.isExpired ? t('card.ended') : timeLeft.formatted}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#10231A]/80 backdrop-blur px-2.5 py-1 text-[11px] font-bold text-white">
            <Star className="w-3 h-3 fill-[#FBBF24] text-[#FBBF24]" />
            {offer.rating || '4.9'}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className={`flex flex-1 flex-col ${compact ? 'p-3.5' : 'p-4'}`}>
        <div className="flex items-center gap-1.5 text-xs text-[#5F6B64] min-w-0">
          <Store className="w-3.5 h-3.5 shrink-0 text-[#0E7A53]" />
          <span className="font-semibold truncate text-[#10231A]">{offer.shopName}</span>
          {offer.verified && (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#0E7A53]" title={t('card.verifiedShop')} />
          )}
        </div>

        <h3 className={`font-display font-bold text-[#10231A] leading-snug mt-1.5 ${compact ? 'text-sm line-clamp-2 min-h-[2.5rem]' : 'text-base line-clamp-2 min-h-[2.9rem]'}`}>
          {offer.headline}
        </h3>

        {!compact && (
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            {offer.offerTypeOnline !== false && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2 py-0.5 text-[10px] font-bold">
                <Globe className="w-3 h-3" /> {t('card.online')}
              </span>
            )}
            {offer.offerTypeOffline !== false && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F6F3] text-[#5F6B64] px-2 py-0.5 text-[10px] font-bold">
                <Store className="w-3 h-3" /> {t('card.inStore')}
              </span>
            )}
            {offer.buyLinkActive !== false && offer.buyLink && (
              <a
                href={offer.buyLink.startsWith('http') ? offer.buyLink : `https://${offer.buyLink}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#E6F4EE] text-[#0E7A53] hover:bg-[#0E7A53] hover:text-white transition"
                title="Open shop website"
                aria-label="Open shop website"
              >
                <LinkIcon className="w-3 h-3" />
              </a>
            )}
            {offer.whatsappActive !== false && offer.whatsappNumber && (
              <a
                href={`https://wa.me/${offer.whatsappNumber.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition"
                title={`Chat on WhatsApp: ${offer.whatsappNumber}`}
                aria-label="Chat on WhatsApp"
              >
                <WhatsAppIcon className="w-3 h-3 fill-current" />
              </a>
            )}
          </div>
        )}

        <div className="mt-auto pt-3.5 border-t border-[#EEF1EE] flex items-center justify-between gap-2 mt-4">
          <span className="flex items-center gap-1.5 text-xs text-[#5F6B64] min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#0E7A53]" />
            <span className="truncate">{locationText}</span>
          </span>
          {offer.distanceKm !== undefined && offer.distanceKm !== null && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0E7A53] shrink-0" title={`${offer.distanceKm} km from you`}>
              {offer.distanceKm} km
            </span>
          )}
          <span className="w-7 h-7 shrink-0 rounded-full bg-[#F5F6F3] group-hover:bg-[#10231A] group-hover:text-[#C7F284] flex items-center justify-center transition-colors">
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
