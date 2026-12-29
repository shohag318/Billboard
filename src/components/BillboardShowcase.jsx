import React, { useMemo } from 'react';
import { useBillboard } from '../context/BillboardContext';
import BillboardCard from './BillboardCard';
import { getOfferDistance, getTimeRemaining } from '../utils/formatters';
import {
  Search,
  MapPin,
  Layers,
  X,
  RotateCcw,
  Navigation,
  Flame,
  ArrowRight,
  Sparkles,
  Clock,
  Store,
  Plus,
  Tag,
  ShieldCheck,
  Zap,
} from 'lucide-react';

function isClearanceOffer(offer) {
  const tag = (offer.tag || '').toLowerCase();
  return (
    offer.category === 'clearance' ||
    tag.includes('clearance') ||
    tag.includes('stock') ||
    tag.includes('overstock')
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
    locationQuery,
    setLocationQuery,
    availableLocations,
    clearAllFilters,
    sortBy,
    setSortBy,
    handlePostOfferClick,
    isNearbyActive,
    setIsNearbyActive,
    isLocating,
    requestNearbyLocation,
    userLocation,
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

  const filteredOffers = useMemo(() => {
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
          const discountA = parseInt(a.discount, 10) || a.discountPercent || 0;
          const discountB = parseInt(b.discount, 10) || b.discountPercent || 0;
          return discountB - discountA;
        }
        if (sortBy === 'ending') return new Date(a.expiresAt) - new Date(b.expiresAt);
        return 0;
      });
  }, [offersWithDistance, isNearbyActive, selectedCategory, locationQuery, searchQuery, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedCategory !== 'all' || locationQuery !== 'all' || isNearbyActive;

  const uniqueShops = new Set(liveOffers.map((o) => o.shopName)).size;
  const topDiscount = liveOffers.reduce((max, o) => Math.max(max, o.discountPercent || parseInt(o.discount, 10) || 0), 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    document.getElementById('deals-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tickerContent = siteConfig?.tickerCustomText ? (
    [0, 1].map((copy) => (
      <div key={copy} className="inline-flex items-center gap-2.5 mx-6 text-xs sm:text-sm font-semibold text-white whitespace-nowrap">
        <Tag className="w-4 h-4 text-[#C7F284]" />
        <span>{siteConfig.tickerCustomText}</span>
      </div>
    ))
  ) : (
    [...tickerOffers, ...tickerOffers].map((offer, idx) => (
      <div key={`${offer.id}-${idx}`} className="inline-flex items-center gap-2.5 mx-6 text-xs sm:text-sm whitespace-nowrap">
        <span className="px-2 py-0.5 rounded-full bg-[#C7F284] text-[#10231A] font-extrabold text-[11px]">{offer.discount}</span>
        <span className="font-bold text-white">{offer.shopName}</span>
        <span className="text-white/70 max-w-xs truncate">{offer.headline}</span>
        <span className="w-1 h-1 rounded-full bg-white/30 ml-4" />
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
                {siteConfig?.showcaseBadge || 'Live local deals'}
              </span>

              <h1 className="font-display font-extrabold tracking-[-0.03em] text-4xl sm:text-5xl lg:text-[4rem] leading-[1.02] mt-5">
                {siteConfig?.showcaseTitle || 'Great deals from shops near you'}<span className="text-[#C7F284]">.</span>
              </h1>

              <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-xl mt-4 sm:mt-5">
                {siteConfig?.showcaseDescription || 'Find flash discounts from local shops, or put your own offer on the board in under a minute.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-6 sm:mt-8">
                <a
                  href="#deals-results"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-[#C7F284] text-[#10231A] font-display font-extrabold text-sm hover:bg-[#d6f7a4] active:scale-[0.98] transition"
                >
                  Explore live deals <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  onClick={handlePostOfferClick}
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-white/20 bg-white/5 text-white font-bold text-sm hover:bg-white/10 active:scale-[0.98] transition"
                >
                  <Plus className="w-4 h-4" /> Post your offer
                </button>
              </div>

              <dl className="grid grid-cols-3 gap-4 sm:gap-8 mt-7 pt-6 sm:mt-10 sm:pt-8 border-t border-white/10 max-w-lg">
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">Live offers</dt>
                  <dd className="font-display font-extrabold text-2xl sm:text-3xl mt-1">{liveOffers.length}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">Local shops</dt>
                  <dd className="font-display font-extrabold text-2xl sm:text-3xl mt-1">{uniqueShops}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">Top saving</dt>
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
                      {getTimeRemaining(heroOffer.expiresAt).isExpired ? 'Ended' : getTimeRemaining(heroOffer.expiresAt).formatted}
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
                      <span className="text-xs font-bold text-[#0E7A53]">Featured</span>
                    </div>
                  </div>
                </div>

                <div className="absolute -left-4 lg:-left-10 bottom-8 -rotate-3 rounded-2xl bg-[#10231A] border border-white/10 px-4 py-3 shadow-xl flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#C7F284] text-[#10231A] flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold">Posted in 60 seconds</p>
                    <p className="text-[11px] text-white/50">No design skills needed</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SEARCH PANEL */}
      <div id="deals" className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-14">
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white rounded-3xl border border-[#E5EAE6] shadow-lift p-2.5 sm:p-3 grid grid-cols-2 lg:grid-cols-[1.55fr_0.85fr_0.85fr_auto_auto] gap-2"
          role="search"
        >
          <label className="col-span-2 lg:col-span-1 flex items-center gap-2.5 h-12 px-3.5 rounded-2xl bg-[#F5F6F3] border border-transparent focus-within:border-[#0E7A53] focus-within:bg-white transition">
            <Search className="w-4 h-4 text-[#0E7A53] shrink-0" />
            <input
              id="billboard-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search deals, shops or products..."
              className="w-full bg-transparent text-sm text-[#10231A] placeholder-[#7A8780] focus:outline-none"
              aria-label="Search deals"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" className="p-1 text-[#5F6B64] hover:text-[#10231A]">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </label>

          <label className="flex items-center gap-2 h-12 px-3 rounded-2xl bg-[#F5F6F3] border border-transparent focus-within:border-[#0E7A53] transition min-w-0">
            <Layers className="w-4 h-4 text-[#0E7A53] shrink-0" />
            <span className="sr-only">Category</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#10231A] focus:outline-none cursor-pointer truncate"
            >
              <option value="all">All categories</option>
              {categories.filter((c) => c.id !== 'all').map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 h-12 px-3 rounded-2xl bg-[#F5F6F3] border border-transparent focus-within:border-[#0E7A53] transition min-w-0">
            <MapPin className="w-4 h-4 text-[#0E7A53] shrink-0" />
            <span className="sr-only">Location</span>
            <select
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-[#10231A] focus:outline-none cursor-pointer truncate"
            >
              <option value="all">All locations</option>
              {availableLocations.map((loc, idx) => (
                <option key={idx} value={loc}>{loc}</option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={requestNearbyLocation}
            disabled={isLocating}
            className={`h-12 px-4 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-1.5 border transition ${
              isNearbyActive
                ? 'bg-[#0E7A53] text-white border-[#0E7A53]'
                : 'bg-white text-[#10231A] border-[#DDE3DE] hover:border-[#0E7A53]/50'
            }`}
            title="Show shops within 5 km of me"
          >
            {isLocating ? (
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <Navigation className={`w-4 h-4 ${isNearbyActive ? 'fill-white' : 'text-[#0E7A53]'}`} />
            )}
            <span>{isLocating ? 'Locating...' : isNearbyActive ? 'Near me: on' : 'Near me'}</span>
          </button>

          <button
            type="submit"
            className="h-12 px-5 rounded-2xl bg-[#10231A] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#1b3929] active:scale-[0.98] transition"
          >
            <Search className="w-4 h-4" />
            <span className="hidden lg:inline">Search</span>
          </button>
        </form>
      </div>

      {/* TICKER */}
      {siteConfig?.showTicker && (siteConfig?.tickerCustomText || tickerOffers.length > 0) && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="relative overflow-hidden rounded-full bg-[#10231A] py-2.5">
            <div className="absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-[#10231A] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-[#10231A] to-transparent z-10 pointer-events-none" />
            <div className="flex items-center whitespace-nowrap animate-marquee w-max">
              {tickerContent}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        {/* STOCK CLEARANCE */}
        {siteConfig?.showClearanceSection !== false && clearanceOffers.length > 0 && selectedCategory === 'all' && (
          <section aria-label="Stock clearance">
            <div className="rounded-3xl bg-white border border-[#E5EAE6] p-5 sm:p-6 shadow-card">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider">
                    <Flame className="w-3 h-3" /> {siteConfig?.clearanceSectionBadge || 'Stock clearance'}
                  </span>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight mt-2.5">
                    {siteConfig?.clearanceSectionTitle || 'Stock clearance'}
                  </h2>
                  <p className="text-sm text-[#5F6B64] mt-1 max-w-xl">
                    {siteConfig?.clearanceSectionSubtitle || 'Heavy markdowns on overstock items, straight from local shop floors.'}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCategory('clearance')}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-[#DDE3DE] text-xs font-bold hover:border-[#10231A] transition shrink-0"
                >
                  See all {clearanceOffers.length} clearance deals <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {clearanceOffers.slice(0, 4).map((offer) => (
                  <BillboardCard key={`clearance-${offer.id}`} offer={offer} compact />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* DEALS */}
        <section id="deals-results" aria-label="Live deals" className="scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0E7A53]">The board</p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight mt-1">
                Live deals <span className="text-[#8A968F] font-bold">({filteredOffers.length})</span>
              </h2>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#5F6B64]">
              <span className="font-semibold">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 rounded-full border border-[#DDE3DE] bg-white px-3.5 text-xs font-semibold text-[#10231A] focus:outline-none focus:border-[#0E7A53] cursor-pointer"
              >
                <option value="newest">Newest first</option>
                <option value="discount">Biggest discount</option>
                <option value="ending">Ending soonest</option>
              </select>
            </label>
          </div>

          {/* Category pills */}
          <div id="categories" className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar scroll-mt-24">
            {categories.map((category) => {
              const isSelected = selectedCategory === category.id;
              const isClearance = category.id === 'clearance';
              const count = category.id === 'all'
                ? liveOffers.length
                : isClearance
                ? clearanceOffers.length
                : liveOffers.filter((o) => o.category === category.id).length;

              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`whitespace-nowrap inline-flex items-center gap-2 h-10 px-4 rounded-full text-xs font-bold border transition shrink-0 ${
                    isSelected
                      ? 'bg-[#10231A] text-white border-[#10231A]'
                      : 'bg-white text-[#5F6B64] border-[#DDE3DE] hover:text-[#10231A] hover:border-[#10231A]/30'
                  }`}
                >
                  {isClearance && <Flame className={`w-3 h-3 ${isSelected ? 'text-[#C7F284]' : 'text-rose-500'}`} />}
                  {category.name}
                  <span className={`text-[10px] font-bold rounded-full px-1.5 py-0.5 ${isSelected ? 'bg-white/15 text-white' : 'bg-[#F5F6F3] text-[#5F6B64]'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Nearby banner */}
          {isNearbyActive && (
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 animate-fade-in">
              <span className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600" />
                </span>
                <span><strong>Near me is on.</strong> Showing {filteredOffers.length} shop{filteredOffers.length === 1 ? '' : 's'} within 5 km.</span>
              </span>
              <button onClick={() => setIsNearbyActive(false)} className="self-start sm:self-auto font-bold underline underline-offset-2">
                Turn off
              </button>
            </div>
          )}

          {/* Active filters */}
          {hasActiveFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-white border border-[#E5EAE6] text-xs">
              <span className="text-[#5F6B64] font-medium">Filters:</span>
              {searchQuery.trim() !== '' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2.5 py-1 font-semibold">
                  “{searchQuery}”
                  <button onClick={() => setSearchQuery('')} aria-label="Clear search filter"><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedCategory !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2.5 py-1 font-semibold">
                  {categories.find((c) => c.id === selectedCategory)?.name || selectedCategory}
                  <button onClick={() => setSelectedCategory('all')} aria-label="Clear category filter"><X className="w-3 h-3" /></button>
                </span>
              )}
              {locationQuery !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2.5 py-1 font-semibold">
                  {locationQuery}
                  <button onClick={() => setLocationQuery('all')} aria-label="Clear location filter"><X className="w-3 h-3" /></button>
                </span>
              )}
              {isNearbyActive && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EE] text-[#0B6243] px-2.5 py-1 font-semibold">
                  Under 5 km
                  <button onClick={() => setIsNearbyActive(false)} aria-label="Clear nearby filter"><X className="w-3 h-3" /></button>
                </span>
              )}
              <button onClick={clearAllFilters} className="ml-auto inline-flex items-center gap-1.5 text-[#5F6B64] hover:text-[#10231A] font-semibold">
                <RotateCcw className="w-3 h-3" /> Reset all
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
                <h3 className="font-display font-bold text-xl">No deals match these filters</h3>
                <p className="text-sm text-[#5F6B64] max-w-md mx-auto mt-2">
                  Try a different search, or clear the filters to see every live offer.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                  <button onClick={clearAllFilters} className="h-11 px-5 rounded-full border border-[#DDE3DE] text-sm font-semibold hover:border-[#10231A] transition">
                    Clear filters
                  </button>
                  <button onClick={handlePostOfferClick} className="h-11 px-5 rounded-full bg-[#0E7A53] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#0B6243] transition">
                    <Plus className="w-4 h-4" /> Post an offer here
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="scroll-mt-24">
          <div className="rounded-3xl bg-[#10231A] text-white p-6 sm:p-10 relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -top-20 w-72 h-72 rounded-full bg-[#0E7A53]/50 blur-3xl" />
            <div className="relative grid lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-12 items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C7F284]">For shop owners</p>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mt-2.5">
                  Fill your shop today. Not next month.
                </h2>
                <p className="text-white/65 text-sm sm:text-base mt-4 max-w-md">
                  A slow afternoon, fresh stock or a flash sale: put it on the local board while it still matters.
                </p>
                <button
                  onClick={handlePostOfferClick}
                  className="mt-6 inline-flex items-center gap-2 h-12 px-6 rounded-full bg-[#C7F284] text-[#10231A] font-display font-extrabold text-sm hover:bg-[#d6f7a4] transition"
                >
                  <Plus className="w-4 h-4" /> Post an offer — it is free
                </button>
              </div>

              <ol className="grid sm:grid-cols-3 gap-3">
                {[
                  { icon: Sparkles, step: '01', title: 'Create your offer', text: 'Add a photo, a clear headline and the saving.' },
                  { icon: ShieldCheck, step: '02', title: 'Go live', text: 'Your offer appears on the board right away.' },
                  { icon: Store, step: '03', title: 'Welcome customers', text: 'Shoppers nearby see it and save it to redeem.' },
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

        <p className="text-center text-xs text-[#8A968F]">
          Showing <span className="font-bold text-[#10231A]">{filteredOffers.length}</span> of{' '}
          <span className="font-bold text-[#10231A]">{liveOffers.length}</span> live offers
        </p>
      </div>
    </div>
  );
}
