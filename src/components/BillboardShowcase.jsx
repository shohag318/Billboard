import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useBillboard } from '../context/BillboardContext';
import BillboardCard from './BillboardCard';
import { getOfferDistance, getTimeRemaining } from '../utils/formatters';
import {
  Search,
  Map as MapIcon,
  MapPin,
  Layers,
  X,
  RotateCcw,
  Flame,
  Percent,
  Eye,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Clock,
  Store,
  Plus,
  Tag,
  ShieldCheck,
  Zap,
  ChevronDown,
  Check,
  Utensils,
  ShoppingBag,
  Cpu,
  Home,
  LayoutList,
} from 'lucide-react';

const CATEGORY_ICONS = {
  Flame,
  Tag,
  Utensils,
  ShoppingBag,
  Cpu,
  Sparkles,
  Home,
};

function isClearanceOffer(offer) {
  const tag = (offer.tag || '').toLowerCase();
  return (
    offer.category === 'clearance' ||
    tag.includes('clearance') ||
    tag.includes('stock') ||
    tag.includes('overstock')
  );
}

function getDiscountValue(offer) {
  return offer.discountPercent || parseInt(offer.discount, 10) || 0;
}

function getViewsValue(offer) {
  return typeof offer.viewsCount === 'number'
    ? offer.viewsCount
    : (offer.claimsCount || 0) * 5;
}

function getPopularityScore(offer) {
  return (offer.claimsCount || 0) * 10 + (offer.rating || 0) * 20;
}

function HomeShowcaseSection({
  id,
  ariaLabel,
  badgeIcon: BadgeIcon,
  badgeClassName,
  badgeText,
  title,
  subtitle,
  actionLabel,
  onAction,
  offers,
  keyPrefix,
  accentBarClassName,
}) {
  if (!offers || offers.length === 0) return null;

  return (
    <section id={id} aria-label={ariaLabel} className="scroll-mt-24">
      <div className="relative overflow-hidden rounded-3xl bg-white border border-[#E5EAE6] p-5 sm:p-6 shadow-card">
        <div className={`pointer-events-none absolute inset-x-0 top-0 h-1 ${accentBarClassName}`} />
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${badgeClassName}`}>
              <BadgeIcon className="w-3 h-3" /> {badgeText}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight mt-2.5 text-[#10231A]">
              {title}
            </h2>
            <p className="text-sm text-[#5F6B64] mt-1 max-w-xl">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onAction}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-[#DDE3DE] text-xs font-bold text-[#10231A] hover:border-[#10231A] hover:bg-[#F5F6F3] transition shrink-0"
          >
            {actionLabel} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {offers.slice(0, 4).map((offer) => (
            <BillboardCard key={`${keyPrefix}-${offer.id}`} offer={offer} compact />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function BillboardShowcase() {
  const {
    offers,
    siteConfig,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedDistrict,
    setSelectedDistrict,
    availableDistricts,
    locationQuery,
    setLocationQuery,
    availableLocations,
    clearAllFilters,
    sortBy,
    setSortBy,
    handlePostOfferClick,
    isNearbyActive,
    setIsNearbyActive,
    userLocation,
    t,
  } = useBillboard();

  // Only active offers appear in the public board.
  const liveOffers = useMemo(
    () => offers.filter((o) => o.status !== 'inactive' && o.active !== false),
    [offers]
  );

  const offersWithDistance = useMemo(
    () => liveOffers.map((offer) => ({
      ...offer,
      distanceKm: userLocation ? getOfferDistance(offer, userLocation) : (offer.distanceOffsetKm ?? null),
    })),
    [liveOffers, userLocation]
  );

  const tickerOffers = offersWithDistance.slice(0, 8);
  const heroOffer = offersWithDistance.find((o) => o.featured) || offersWithDistance[0];

  const clearanceOffers = useMemo(
    () => offersWithDistance.filter(isClearanceOffer),
    [offersWithDistance]
  );

  const bigDiscountOffers = useMemo(
    () => [...offersWithDistance].sort((a, b) => getDiscountValue(b) - getDiscountValue(a)),
    [offersWithDistance]
  );

  const mostVisitedOffers = useMemo(
    () => [...offersWithDistance].sort((a, b) => getViewsValue(b) - getViewsValue(a)),
    [offersWithDistance]
  );

  const [nowMs] = useState(() => Date.now());

  const mostPopularOffers = useMemo(
    () => [...offersWithDistance].sort((a, b) => getPopularityScore(b) - getPopularityScore(a)),
    [offersWithDistance]
  );

  const lastDayOffers = useMemo(() => {
    const dayMs = 24 * 60 * 60 * 1000;
    const withinDay = offersWithDistance
      .filter((offer) => {
        const remaining = Date.parse(offer.expiresAt) - nowMs;
        return !Number.isNaN(remaining) && remaining > 0 && remaining <= dayMs;
      })
      .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt));
    if (withinDay.length > 0) return withinDay;

    const upcoming = offersWithDistance
      .filter((offer) => {
        const remaining = Date.parse(offer.expiresAt) - nowMs;
        return !Number.isNaN(remaining) && remaining > 0;
      })
      .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt));
    if (upcoming.length > 0) return upcoming;

    return [...offersWithDistance].sort(
      (a, b) => (Date.parse(a.expiresAt) || 0) - (Date.parse(b.expiresAt) || 0)
    );
  }, [offersWithDistance, nowMs]);

  // Filter dropdowns (open downward below the field)
  const [openFilter, setOpenFilter] = useState(null);
  const [shopFilter, setShopFilter] = useState({ category: 'all', name: 'all' });
  const searchPanelRef = useRef(null);

  const selectedShop = shopFilter.category === selectedCategory ? shopFilter.name : 'all';

  const baseFilteredOffers = useMemo(() => {
    return offersWithDistance
      .filter((offer) => {
        if (isNearbyActive) {
          if (offer.distanceKm === null || offer.distanceKm === undefined || offer.distanceKm > 5) {
            return false;
          }
        }

        if (selectedCategory === 'clearance') {
          if (!isClearanceOffer(offer)) return false;
        } else if (selectedCategory !== 'all' && offer.category !== selectedCategory) {
          return false;
        }

        if (selectedDistrict !== 'all' && selectedDistrict.trim() !== '') {
          const target = selectedDistrict.toLowerCase();
          const offerDist = (offer.district || '').toLowerCase();
          const address = (offer.address || '').toLowerCase();
          if (offerDist !== target && !address.includes(target)) return false;
        }

        if (locationQuery !== 'all' && locationQuery.trim() !== '') {
          const target = locationQuery.toLowerCase();
          const offerLoc = (offer.location || '').toLowerCase();
          const address = (offer.address || '').toLowerCase();
          if (offerLoc !== target && !address.includes(target)) return false;
        }

        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          return (
            (offer.shopName || '').toLowerCase().includes(q) ||
            (offer.headline || '').toLowerCase().includes(q) ||
            (offer.description || '').toLowerCase().includes(q) ||
            (offer.address || '').toLowerCase().includes(q) ||
            (offer.district || '').toLowerCase().includes(q) ||
            (offer.location || '').toLowerCase().includes(q)
          );
        }

        return true;
      })
      .sort((a, b) => {
        if (isNearbyActive && a.distanceKm != null && b.distanceKm != null) {
          return a.distanceKm - b.distanceKm;
        }
        if (sortBy === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        if (sortBy === 'discount') {
          return getDiscountValue(b) - getDiscountValue(a);
        }
        if (sortBy === 'visited') {
          return getViewsValue(b) - getViewsValue(a);
        }
        if (sortBy === 'popular') {
          return getPopularityScore(b) - getPopularityScore(a);
        }
        if (sortBy === 'ending') return new Date(a.expiresAt) - new Date(b.expiresAt);
        return 0;
      });
  }, [offersWithDistance, isNearbyActive, selectedCategory, selectedDistrict, locationQuery, searchQuery, sortBy]);

  const relatedShops = useMemo(() => {
    if (selectedCategory === 'all') return [];
    const map = new Map();
    baseFilteredOffers.forEach((offer) => {
      const name = (offer.shopName || '').trim();
      if (!name) return;
      map.set(name, (map.get(name) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [baseFilteredOffers, selectedCategory]);

  const filteredOffers = useMemo(() => {
    if (selectedShop === 'all') return baseFilteredOffers;
    return baseFilteredOffers.filter((offer) => (offer.shopName || '').trim() === selectedShop);
  }, [baseFilteredOffers, selectedShop]);

  const hasOtherFilters =
    searchQuery.trim() !== '' ||
    selectedDistrict !== 'all' ||
    locationQuery !== 'all' ||
    isNearbyActive;

  const showResultsBoard = selectedCategory !== 'all' || hasOtherFilters || sortBy !== 'newest';

  const uniqueShops = new Set(liveOffers.map((o) => o.shopName)).size;
  const topDiscount = liveOffers.reduce((max, o) => Math.max(max, o.discountPercent || parseInt(o.discount, 10) || 0), 0);
  const showTicker = Boolean(siteConfig?.showTicker && (siteConfig?.tickerCustomText || tickerOffers.length > 0));

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setOpenFilter(null);
    document.getElementById('deals-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Filter dropdowns (open downward below the field)

  useEffect(() => {
    if (!openFilter) return;
    const onPointerDown = (event) => {
      if (searchPanelRef.current && !searchPanelRef.current.contains(event.target)) {
        setOpenFilter(null);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpenFilter(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openFilter]);

  const districtOptions = [
    { value: 'all', label: t('search.allDistricts') },
    ...availableDistricts.map((dist) => ({ value: dist, label: dist })),
  ];
  const selectedDistrictName = districtOptions.find((d) => d.value === selectedDistrict)?.label || t('search.allDistricts');

  const categoryOptions = [
    { id: 'all', name: t('search.allCategories') },
    ...categories.filter((c) => c.id !== 'all').map((c) => ({ id: c.id, name: c.name })),
  ];
  const selectedCategoryName = categoryOptions.find((c) => c.id === selectedCategory)?.name || t('search.allCategories');

  const locationOptions = [
    { value: 'all', label: t('search.allLocations') },
    ...availableLocations.map((loc) => ({ value: loc, label: loc })),
  ];
  const selectedLocationName = locationOptions.find((l) => l.value === locationQuery)?.label || t('search.allLocations');

  const tickerContent = siteConfig?.tickerCustomText ? (
    [0, 1].map((copy) => (
      <div key={copy} className="inline-flex items-center gap-2.5 mx-6 text-xs sm:text-sm font-semibold text-[#10231A] whitespace-nowrap">
        <Tag className="w-4 h-4 text-[#0E7A53]" />
        <span>{siteConfig.tickerCustomText}</span>
      </div>
    ))
  ) : (
    [...tickerOffers, ...tickerOffers].map((offer, idx) => (
      <div key={`${offer.id}-${idx}`} className="inline-flex items-center gap-2.5 mx-6 text-xs sm:text-sm whitespace-nowrap">
        <span className="px-2 py-0.5 rounded-full bg-[#C7F284] text-[#10231A] font-extrabold text-[11px]">{offer.discount}</span>
        <span className="font-bold text-[#10231A]">{offer.shopName}</span>
        <span className="text-[#5F6B64] max-w-xs truncate">{offer.headline}</span>
        <span className="w-1 h-1 rounded-full bg-[#10231A]/20 ml-4" />
      </div>
    ))
  );

  return (
    <div id="top" className="bg-[#F5F6F3]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#10231A] text-white">
        <div className="pointer-events-none absolute -top-32 -right-24 w-[520px] h-[520px] rounded-full bg-[#0E7A53]/45 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 w-[380px] h-[380px] rounded-full bg-[#C7F284]/10 blur-[100px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 sm:pt-12 sm:pb-24 lg:pt-20 lg:pb-32">
          <div className="grid lg:grid-cols-[1.08fr_0.92fr] gap-12 lg:gap-10 items-center">
            <div className="rise-in">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C7F284]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C7F284] opacity-70" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C7F284]" />
                </span>
                {siteConfig?.showcaseBadge || t('hero.badge')}
              </span>

              <h1 className="font-display font-extrabold tracking-[-0.03em] text-4xl sm:text-5xl lg:text-[4rem] leading-[1.02] mt-5">
                {siteConfig?.showcaseTitle || t('hero.title')}<span className="text-[#C7F284]">.</span>
              </h1>

              <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-xl mt-4 sm:mt-5">
                {siteConfig?.showcaseDescription || t('hero.description')}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-6 sm:mt-8">
                <a
                  href="#deals-results"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-[#C7F284] text-[#10231A] font-display font-extrabold text-sm hover:bg-[#d6f7a4] active:scale-[0.98] transition"
                >
                  {t('hero.explore')} <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  onClick={handlePostOfferClick}
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-white/20 bg-white/5 text-white font-bold text-sm hover:bg-white/10 active:scale-[0.98] transition"
                >
                  <Plus className="w-4 h-4" /> {t('hero.postOffer')}
                </button>
              </div>

              <dl className="grid grid-cols-3 gap-4 sm:gap-8 mt-7 pt-6 sm:mt-10 sm:pt-8 border-t border-white/10 max-w-lg">
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">{t('hero.liveOffers')}</dt>
                  <dd className="font-display font-extrabold text-2xl sm:text-3xl mt-1">{liveOffers.length}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">{t('hero.localShops')}</dt>
                  <dd className="font-display font-extrabold text-2xl sm:text-3xl mt-1">{uniqueShops}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">{t('hero.topSaving')}</dt>
                  <dd className="font-display font-extrabold text-2xl sm:text-3xl mt-1 text-[#C7F284]">{topDiscount ? `${topDiscount}%` : '—'}</dd>
                </div>
              </dl>
            </div>

            {/* Hero deal visual */}
            {heroOffer && (
              <div className="relative hidden sm:block rise-in">
                <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-[#C7F284]/20 to-transparent blur-2xl" />
                <div className="relative ml-auto max-w-sm rotate-[1.5deg] rounded-3xl bg-white text-[#10231A] p-3 shadow-2xl shadow-black/40">
                  <div className="relative h-52 rounded-2xl overflow-hidden bg-[#EEF1EE]">
                    <img src={heroOffer.image} alt={heroOffer.shopName} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 rounded-full bg-[#C7F284] px-3 py-1.5 font-display font-extrabold text-sm">
                      {heroOffer.discount}
                    </span>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#10231A]/80 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-white">
                      <Clock className="w-3 h-3 text-[#C7F284]" />
                      {getTimeRemaining(heroOffer.expiresAt).isExpired ? t('hero.ended') : getTimeRemaining(heroOffer.expiresAt).formatted}
                    </span>
                  </div>
                  <div className="p-3 pt-4">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5F6B64]">
                      <Store className="w-3.5 h-3.5 text-[#0E7A53]" /> {heroOffer.shopName}
                    </div>
                    <p className="font-display font-bold text-lg leading-snug mt-1.5 line-clamp-2">{heroOffer.headline}</p>
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#EEF1EE]">
                      <span className="flex items-center gap-1.5 text-xs text-[#5F6B64] min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#0E7A53] shrink-0" />
                        <span className="truncate">{heroOffer.location || heroOffer.address}</span>
                      </span>
                      <span className="text-xs font-bold text-[#0E7A53]">{t('hero.featured')}</span>
                    </div>
                  </div>
                </div>

                <div className="absolute -left-4 lg:-left-10 bottom-8 -rotate-3 rounded-2xl bg-[#10231A] border border-white/10 px-4 py-3 shadow-xl flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#C7F284] text-[#10231A] flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold">{t('hero.postedIn')}</p>
                    <p className="text-[11px] text-white/50">{t('hero.noSkills')}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* TICKER */}
      {showTicker && (
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14">
          <div className="relative overflow-hidden rounded-full bg-white py-2.5 border border-[#E5EAE6] shadow-lg shadow-black/20">
            <div className="absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
            <div className="flex items-center whitespace-nowrap animate-marquee w-max">
              {tickerContent}
            </div>
          </div>
        </div>
      )}

      {/* SEARCH PANEL */}
      <div id="deals" className={`relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${showTicker ? 'mt-4' : '-mt-12 sm:-mt-14'}`}>
        <form
          ref={searchPanelRef}
          onSubmit={handleSearchSubmit}
          className="bg-white rounded-[28px] border border-[#E5EAE6] shadow-lift p-2 sm:p-2.5 flex flex-col sm:flex-row sm:items-stretch gap-2"
          role="search"
        >
          {/* District */}
          <div className="relative flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setOpenFilter(openFilter === 'district' ? null : 'district')}
              aria-haspopup="listbox"
              aria-expanded={openFilter === 'district'}
              aria-label={t('search.districtLabel')}
              className={`w-full flex items-center gap-3 h-[62px] px-3.5 rounded-2xl border transition text-left ${
                openFilter === 'district' ? 'border-[#0E7A53] bg-white shadow-sm' : 'border-transparent bg-[#F5F6F3] hover:bg-[#EEF1EE]'
              }`}
            >
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                openFilter === 'district' ? 'bg-[#0E7A53] text-white' : 'bg-[#E6F4EE] text-[#0E7A53]'
              }`}>
                <MapIcon className="w-4 h-4" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#5F6B64]">{t('search.districtLabel')}</span>
                <span className="block truncate text-sm font-semibold text-[#10231A]">{selectedDistrictName}</span>
              </span>
              <ChevronDown className={`w-4 h-4 text-[#5F6B64] shrink-0 transition-transform ${openFilter === 'district' ? 'rotate-180' : ''}`} />
            </button>
            {openFilter === 'district' && (
              <div role="listbox" aria-label={t('search.districtLabel')} className="absolute left-0 right-0 top-full mt-2 z-50 max-h-64 overflow-y-auto rounded-2xl border border-[#E5EAE6] bg-white p-1.5 shadow-lift animate-fade-in">
                {districtOptions.map((dist) => {
                  const isSelected = selectedDistrict === dist.value;
                  return (
                    <button
                      key={dist.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => { setSelectedDistrict(dist.value); setOpenFilter(null); }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm font-medium transition ${
                        isSelected ? 'bg-[#E6F4EE] text-[#0B6243] font-bold' : 'text-[#10231A] hover:bg-[#F5F6F3]'
                      }`}
                    >
                      <span className="truncate">{dist.label}</span>
                      {isSelected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Shopping Center */}
          <div className="relative flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setOpenFilter(openFilter === 'location' ? null : 'location')}
              aria-haspopup="listbox"
              aria-expanded={openFilter === 'location'}
              aria-label={t('search.locationLabel')}
              className={`w-full flex items-center gap-3 h-[62px] px-3.5 rounded-2xl border transition text-left ${
                openFilter === 'location' ? 'border-[#0E7A53] bg-white shadow-sm' : 'border-transparent bg-[#F5F6F3] hover:bg-[#EEF1EE]'
              }`}
            >
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                openFilter === 'location' ? 'bg-[#0E7A53] text-white' : 'bg-[#E6F4EE] text-[#0E7A53]'
              }`}>
                <MapPin className="w-4 h-4" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#5F6B64]">{t('search.shoppingCenterLabel')}</span>
                <span className="block truncate text-sm font-semibold text-[#10231A]">{selectedLocationName}</span>
              </span>
              <ChevronDown className={`w-4 h-4 text-[#5F6B64] shrink-0 transition-transform ${openFilter === 'location' ? 'rotate-180' : ''}`} />
            </button>
            {openFilter === 'location' && (
              <div role="listbox" aria-label={t('search.locationLabel')} className="absolute left-0 right-0 top-full mt-2 z-50 max-h-64 overflow-y-auto rounded-2xl border border-[#E5EAE6] bg-white p-1.5 shadow-lift animate-fade-in">
                {locationOptions.map((loc) => {
                  const isSelected = locationQuery === loc.value;
                  return (
                    <button
                      key={loc.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => { setLocationQuery(loc.value); setOpenFilter(null); }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm font-medium transition ${
                        isSelected ? 'bg-[#E6F4EE] text-[#0B6243] font-bold' : 'text-[#10231A] hover:bg-[#F5F6F3]'
                      }`}
                    >
                      <span className="truncate">{loc.label}</span>
                      {isSelected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Category */}
          <div className="relative flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setOpenFilter(openFilter === 'category' ? null : 'category')}
              aria-haspopup="listbox"
              aria-expanded={openFilter === 'category'}
              aria-label={t('search.categoryLabel')}
              className={`w-full flex items-center gap-3 h-[62px] px-3.5 rounded-2xl border transition text-left ${
                openFilter === 'category' ? 'border-[#0E7A53] bg-white shadow-sm' : 'border-transparent bg-[#F5F6F3] hover:bg-[#EEF1EE]'
              }`}
            >
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                openFilter === 'category' ? 'bg-[#0E7A53] text-white' : 'bg-[#E6F4EE] text-[#0E7A53]'
              }`}>
                <Layers className="w-4 h-4" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#5F6B64]">{t('search.categoryLabel')}</span>
                <span className="block truncate text-sm font-semibold text-[#10231A]">{selectedCategoryName}</span>
              </span>
              <ChevronDown className={`w-4 h-4 text-[#5F6B64] shrink-0 transition-transform ${openFilter === 'category' ? 'rotate-180' : ''}`} />
            </button>
            {openFilter === 'category' && (
              <div role="listbox" aria-label={t('search.categoryLabel')} className="absolute left-0 right-0 top-full mt-2 z-50 max-h-64 overflow-y-auto rounded-2xl border border-[#E5EAE6] bg-white p-1.5 shadow-lift animate-fade-in">
                {categoryOptions.map((c) => {
                  const isSelected = selectedCategory === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => { setSelectedCategory(c.id); setOpenFilter(null); }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm font-medium transition ${
                        isSelected ? 'bg-[#E6F4EE] text-[#0B6243] font-bold' : 'text-[#10231A] hover:bg-[#F5F6F3]'
                      }`}
                    >
                      <span className="truncate">{c.name}</span>
                      {isSelected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="h-[62px] px-7 rounded-2xl bg-[#10231A] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#1b3929] active:scale-[0.98] transition shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>{t('search.button')}</span>
          </button>
        </form>
      </div>

      <div id="deals-results" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10 sm:pt-7 sm:pb-14 scroll-mt-24">
        <div className="flex items-start gap-6">
          {/* Desktop left-side All Categories sidebar */}
          <aside aria-label={t('nav.categories')} className="hidden lg:block w-60 shrink-0 sticky top-20 self-start">
            <div className="rounded-3xl bg-white border border-[#E5EAE6] shadow-card p-3">
              <div className="px-3 pt-2 pb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#0E7A53] border-b border-[#EEF1EE] mb-2">
                <Layers className="w-3.5 h-3.5" />
                <span>{t('nav.categories')}</span>
              </div>
              <div className="space-y-1 max-h-[calc(100vh-11rem)] overflow-y-auto pr-0.5">
                {(categories || []).filter((c) => c.id !== 'clearance').map((category) => {
                  const isSelected = selectedCategory === category.id;
                  const Icon = CATEGORY_ICONS[category.icon] || LayoutList;
                  const count = category.id === 'all'
                    ? liveOffers.length
                    : liveOffers.filter((o) => o.category === category.id).length;

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category.id);
                        document.getElementById('deals-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition ${
                        isSelected
                          ? 'bg-[#10231A] text-white shadow-sm'
                          : 'text-[#10231A] hover:bg-[#F5F6F3]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#C7F284]' : 'text-[#0E7A53]'
                        }`}
                      />
                      <span className="truncate">{category.name}</span>
                      <span
                        className={`ml-auto text-[10px] font-bold rounded-full px-1.5 py-0.5 shrink-0 ${
                          isSelected ? 'bg-white/15 text-white' : 'bg-[#F5F6F3] text-[#5F6B64]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          <div className="flex-1 min-w-0 space-y-8 sm:space-y-10">
        {/* HOME CURATED SECTIONS: Stock Clearance, Big Discount, Most Visited, Most Popular, Last Day */}
        {!showResultsBoard && (
          <div className="space-y-6 sm:space-y-8">
            {/* Quick-jump section pills */}
            <nav aria-label="Home sections" className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {[
                { id: 'section-clearance', label: t('clearance.title'), icon: Flame, show: siteConfig?.showClearanceSection !== false && clearanceOffers.length > 0, iconClass: 'text-rose-500' },
                { id: 'section-big-discount', label: t('bigDiscount.title'), icon: Percent, show: bigDiscountOffers.length > 0, iconClass: 'text-[#0E7A53]' },
                { id: 'section-most-visited', label: t('mostVisited.title'), icon: Eye, show: mostVisitedOffers.length > 0, iconClass: 'text-sky-600' },
                { id: 'section-most-popular', label: t('mostPopular.title'), icon: TrendingUp, show: mostPopularOffers.length > 0, iconClass: 'text-amber-600' },
                { id: 'section-last-day', label: t('lastDay.title'), icon: Clock, show: lastDayOffers.length > 0, iconClass: 'text-purple-600' },
              ]
                .filter((item) => item.show)
                .map(({ id, label, icon: Icon, iconClass }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="whitespace-nowrap inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-white border border-[#DDE3DE] text-xs font-bold text-[#10231A] hover:border-[#0E7A53]/50 hover:bg-[#E6F4EE]/40 transition shrink-0 shadow-xs"
                  >
                    <Icon className={`w-3.5 h-3.5 ${iconClass}`} />
                    <span>{label}</span>
                  </button>
                ))}
            </nav>

            {siteConfig?.showClearanceSection !== false && (
              <HomeShowcaseSection
                id="section-clearance"
                ariaLabel="Stock clearance"
                badgeIcon={Flame}
                badgeClassName="bg-rose-50 text-rose-700 border-rose-200"
                badgeText={siteConfig?.clearanceSectionBadge || t('clearance.badge')}
                title={siteConfig?.clearanceSectionTitle || t('clearance.title')}
                subtitle={siteConfig?.clearanceSectionSubtitle || t('clearance.subtitle')}
                actionLabel={t('clearance.seeAll', { count: clearanceOffers.length })}
                onAction={() => {
                  setSelectedCategory('clearance');
                  document.getElementById('deals-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                offers={clearanceOffers}
                keyPrefix="clearance"
                accentBarClassName="bg-gradient-to-r from-rose-500 via-orange-400 to-rose-400"
              />
            )}

            <HomeShowcaseSection
              id="section-big-discount"
              ariaLabel="Big discount"
              badgeIcon={Percent}
              badgeClassName="bg-[#E6F4EE] text-[#0B6243] border-[#0E7A53]/25"
              badgeText={t('bigDiscount.badge')}
              title={t('bigDiscount.title')}
              subtitle={t('bigDiscount.subtitle')}
              actionLabel={t('bigDiscount.seeAll')}
              onAction={() => {
                setSortBy('discount');
                document.getElementById('deals-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              offers={bigDiscountOffers}
              keyPrefix="big-discount"
              accentBarClassName="bg-gradient-to-r from-[#0E7A53] via-[#C7F284] to-[#0E7A53]"
            />

            <HomeShowcaseSection
              id="section-most-visited"
              ariaLabel="Most visited"
              badgeIcon={Eye}
              badgeClassName="bg-sky-50 text-sky-700 border-sky-200"
              badgeText={t('mostVisited.badge')}
              title={t('mostVisited.title')}
              subtitle={t('mostVisited.subtitle')}
              actionLabel={t('mostVisited.seeAll')}
              onAction={() => {
                setSortBy('visited');
                document.getElementById('deals-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              offers={mostVisitedOffers}
              keyPrefix="most-visited"
              accentBarClassName="bg-gradient-to-r from-sky-500 via-cyan-400 to-blue-500"
            />

            <HomeShowcaseSection
              id="section-most-popular"
              ariaLabel="Most popular"
              badgeIcon={TrendingUp}
              badgeClassName="bg-amber-50 text-amber-800 border-amber-200"
              badgeText={t('mostPopular.badge')}
              title={t('mostPopular.title')}
              subtitle={t('mostPopular.subtitle')}
              actionLabel={t('mostPopular.seeAll')}
              onAction={() => {
                setSortBy('popular');
                document.getElementById('deals-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              offers={mostPopularOffers}
              keyPrefix="most-popular"
              accentBarClassName="bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-400"
            />

            <HomeShowcaseSection
              id="section-last-day"
              ariaLabel="Last day"
              badgeIcon={Clock}
              badgeClassName="bg-purple-50 text-purple-700 border-purple-200"
              badgeText={t('lastDay.badge')}
              title={t('lastDay.title')}
              subtitle={t('lastDay.subtitle')}
              actionLabel={t('lastDay.seeAll')}
              onAction={() => {
                setSortBy('ending');
                document.getElementById('deals-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              offers={lastDayOffers}
              keyPrefix="last-day"
              accentBarClassName="bg-gradient-to-r from-purple-500 via-fuchsia-400 to-rose-400"
            />
          </div>
        )}

        {/* FILTERED RESULTS BOARD (hidden on default home page) */}
        {showResultsBoard && (
        <section aria-label="Filtered deals" className="scroll-mt-24">
          <div className="mb-4">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">
              {selectedCategory !== 'all'
                ? categories.find((c) => c.id === selectedCategory)?.name || selectedCategory
                : sortBy === 'discount'
                ? t('bigDiscount.title')
                : sortBy === 'visited'
                ? t('mostVisited.title')
                : sortBy === 'popular'
                ? t('mostPopular.title')
                : sortBy === 'ending'
                ? t('lastDay.title')
                : t('search.label')}{' '}
              <span className="text-[#8A968F] font-bold">({filteredOffers.length})</span>
            </h2>
          </div>

          {/* Nearby banner */}
          {isNearbyActive && (
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 animate-fade-in">
              <span className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600" />
                </span>
                <span><strong>{t('board.nearMeOn')}</strong> {t('board.showingNearby', { count: filteredOffers.length, s: filteredOffers.length === 1 ? '' : 's' })}</span>
              </span>
              <button onClick={() => setIsNearbyActive(false)} className="self-start sm:self-auto font-bold underline underline-offset-2">
                {t('board.turnOff')}
              </button>
            </div>
          )}

          {/* Related shop names when a category is selected */}
          {selectedCategory !== 'all' && relatedShops.length > 0 && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar animate-fade-in">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6B64] shrink-0">
                <Store className="w-3.5 h-3.5 text-[#0E7A53]" />
                {t('board.shops')}
              </span>
              {relatedShops.map(({ name, count }) => {
                const isSelected = selectedShop === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() =>
                      setShopFilter({
                        category: selectedCategory,
                        name: isSelected ? 'all' : name,
                      })
                    }
                    className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition shrink-0 ${
                      isSelected
                        ? 'bg-[#0E7A53] text-white border-[#0E7A53]'
                        : 'bg-white text-[#10231A] border-[#DDE3DE] hover:border-[#0E7A53]/50 hover:bg-[#E6F4EE]/50'
                    }`}
                  >
                    <span>{name}</span>
                    {count > 1 && (
                      <span
                        className={`text-[10px] font-bold rounded-full px-1.5 py-0.5 ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-[#F5F6F3] text-[#5F6B64]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Active filters (only shown for non-category filters) */}
          {hasOtherFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-white border border-[#E5EAE6] text-xs">
              <span className="text-[#5F6B64] font-medium">{t('board.filters')}</span>
              {searchQuery.trim() !== '' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2.5 py-1 font-semibold">
                  “{searchQuery}”
                  <button onClick={() => setSearchQuery('')} aria-label="Clear search filter"><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedDistrict !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2.5 py-1 font-semibold">
                  {selectedDistrict}
                  <button onClick={() => setSelectedDistrict('all')} aria-label="Clear district filter"><X className="w-3 h-3" /></button>
                </span>
              )}
              {locationQuery !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2.5 py-1 font-semibold">
                  {locationQuery}
                  <button onClick={() => setLocationQuery('all')} aria-label="Clear shopping center name filter"><X className="w-3 h-3" /></button>
                </span>
              )}
              {isNearbyActive && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2.5 py-1 font-semibold">
                  {t('board.under5km')}
                  <button onClick={() => setIsNearbyActive(false)} aria-label="Clear nearby filter"><X className="w-3 h-3" /></button>
                </span>
              )}
              <button
                onClick={() => {
                  setShopFilter({ category: 'all', name: 'all' });
                  clearAllFilters();
                }}
                className="ml-auto inline-flex items-center gap-1.5 text-[#5F6B64] hover:text-[#10231A] font-semibold"
              >
                <RotateCcw className="w-3 h-3" /> {t('board.resetAll')}
              </button>
            </div>
          )}

          {/* Grid */}
          <div className="mt-6">
            {filteredOffers.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredOffers.map((offer) => (
                  <BillboardCard key={offer.id} offer={offer} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-4 rounded-3xl bg-white border border-dashed border-[#DDE3DE]">
                <div className="w-14 h-14 rounded-2xl bg-[#F5F6F3] text-[#0E7A53] flex items-center justify-center mx-auto mb-4">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl">{t('board.noDeals')}</h3>
                <p className="text-sm text-[#5F6B64] max-w-md mx-auto mt-2">
                  {t('board.noDealsText')}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                  <button onClick={clearAllFilters} className="h-11 px-5 rounded-full border border-[#DDE3DE] text-sm font-semibold hover:border-[#10231A] transition">
                    {t('board.clearFilters')}
                  </button>
                  <button onClick={handlePostOfferClick} className="h-11 px-5 rounded-full bg-[#0E7A53] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#0B6243] transition">
                    <Plus className="w-4 h-4" /> {t('board.postOfferHere')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
        )}

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="scroll-mt-24">
          <div className="rounded-3xl bg-[#10231A] text-white p-6 sm:p-10 relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -top-20 w-72 h-72 rounded-full bg-[#0E7A53]/50 blur-3xl" />
            <div className="relative grid lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-12 items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C7F284]">{t('how.eyebrow')}</p>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mt-2.5">
                  {t('how.title')}
                </h2>
                <p className="text-white/65 text-sm sm:text-base mt-4 max-w-md">
                  {t('how.text')}
                </p>
                <button
                  onClick={handlePostOfferClick}
                  className="mt-6 inline-flex items-center gap-2 h-12 px-6 rounded-full bg-[#C7F284] text-[#10231A] font-display font-extrabold text-sm hover:bg-[#d6f7a4] transition"
                >
                  <Plus className="w-4 h-4" /> {t('how.cta')}
                </button>
              </div>

              <ol className="grid sm:grid-cols-3 gap-3">
                {[
                  { icon: Sparkles, step: '01', title: t('how.step1.title'), text: t('how.step1.text') },
                  { icon: ShieldCheck, step: '02', title: t('how.step2.title'), text: t('how.step2.text') },
                  { icon: Store, step: '03', title: t('how.step3.title'), text: t('how.step3.text') },
                ].map(({ icon: Icon, step, title, text }) => (
                  <li key={step} className="rounded-2xl bg-white/5 border border-white/10 p-5">
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-xl bg-[#C7F284]/15 text-[#C7F284] flex items-center justify-center"><Icon className="w-4 h-4" /></span>
                      <span className="font-mono text-[11px] text-white/35">{step}</span>
                    </div>
                    <h3 className="font-display font-bold text-sm mt-4">{title}</h3>
                    <p className="text-xs text-white/55 leading-relaxed mt-1">{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {showResultsBoard && (
          <p className="text-center text-xs text-[#8A968F]">
            {t('board.showing', { shown: filteredOffers.length, total: liveOffers.length })}
          </p>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}
