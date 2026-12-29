import React, { useState, useRef, useEffect } from 'react';
import { useBillboard } from '../context/BillboardContext';
import {
  Search,
  Menu,
  X,
  Plus,
  LogIn,
  LogOut,
  Store,
  LayoutList,
  ChevronDown,
  Flame,
  Tag,
  Utensils,
  ShoppingBag,
  Cpu,
  Sparkles,
  Home,
} from 'lucide-react';
import BrandMark from './common/BrandMark';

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

export default function Navbar() {
  const {
    currentUser,
    shopDisplayName,
    openAuthModal,
    logout,
    handlePostOfferClick,
    setIsMyOffersOpen,
    myOfferIds,
    offers,
    categories,
    selectedCategory,
    setSelectedCategory,
    language,
    setLanguage,
    t,
  } = useBillboard();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.setTimeout(() => document.getElementById('billboard-search')?.focus(), 350);
      }
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [userMenuOpen]);

  const scrollToSearch = () => {
    setMobileMenuOpen(false);
    document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => document.getElementById('billboard-search')?.focus(), 350);
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setMobileMenuOpen(false);
    document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const liveOffers = (offers || []).filter((o) => o.status !== 'inactive' && o.active !== false);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[#E5EAE6]/80 bg-white/90 backdrop-blur-xl text-[#10231A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden -ml-2 p-2.5 rounded-xl hover:bg-[#10231A]/5 transition shrink-0"
            aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <a href="#top" aria-label={t('nav.home')} className="shrink-0 rounded-xl">
            <BrandMark />
          </a>
        </div>

        <div className="flex items-center gap-2">
          {/* Language toggle: English / Bengali */}
          <div
            className="inline-flex items-center h-10 p-1 rounded-full border border-[#DDE3DE] bg-white/70 text-[11px] font-bold"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`h-full px-2.5 rounded-full transition ${
                language === 'en'
                  ? 'bg-[#10231A] text-white'
                  : 'text-[#5F6B64] hover:text-[#10231A]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              aria-pressed={language === 'bn'}
              className={`h-full px-2.5 rounded-full transition ${
                language === 'bn'
                  ? 'bg-[#10231A] text-white'
                  : 'text-[#5F6B64] hover:text-[#10231A]'
              }`}
            >
              বাংলা
            </button>
          </div>

          <button
            onClick={scrollToSearch}
            className="hidden sm:inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-[#DDE3DE] bg-white/70 text-[#5F6B64] hover:text-[#10231A] hover:border-[#10231A]/30 text-sm font-medium transition"
            aria-label={t('nav.searchDeals')}
          >
            <Search className="w-4 h-4" />
            <span className="hidden md:inline">{t('nav.searchDeals')}</span>
          </button>

          {currentUser ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen((open) => !open)}
                className="flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded-full border border-[#DDE3DE] bg-white hover:border-[#10231A]/30 transition"
                aria-label={t('nav.accountMenu')}
              >
                <span className="w-7 h-7 rounded-full bg-[#0E7A53] text-white flex items-center justify-center text-xs font-bold">
                  {(shopDisplayName || 'S').charAt(0).toUpperCase()}
                </span>
                <span className="hidden xl:inline max-w-[160px] truncate text-xs font-semibold">
                  {shopDisplayName}
                </span>
                <ChevronDown className="hidden xl:block w-3.5 h-3.5 text-[#5F6B64]" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#E5EAE6] shadow-lift p-2 z-50 animate-fade-in text-[#10231A]">
                  <div className="px-3 py-2.5 border-b border-[#EEF1EE] mb-1">
                    <p className="text-sm font-bold truncate flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#0E7A53] shrink-0" /> {shopDisplayName}
                    </p>
                  </div>
                  <button
                    onClick={() => { setUserMenuOpen(false); handlePostOfferClick(); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium hover:bg-[#F5F6F3] rounded-xl transition"
                  >
                    <Plus className="w-4 h-4 text-[#0E7A53]" /> {t('nav.createNewOffer')}
                  </button>
                  <button
                    onClick={() => { setUserMenuOpen(false); setIsMyOffersOpen(true); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium hover:bg-[#F5F6F3] rounded-xl transition"
                  >
                    <LayoutList className="w-4 h-4 text-[#0E7A53]" /> {t('nav.myOffers')} {myOfferIds.length > 0 && <span className="ml-auto text-[11px] font-bold text-[#5F6B64]">{myOfferIds.length}</span>}
                  </button>
                  <div className="h-px bg-[#EEF1EE] my-1" />
                  <button
                    onClick={() => { setUserMenuOpen(false); logout(); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition"
                  >
                    <LogOut className="w-4 h-4" /> {t('nav.signOut')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('login')}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-semibold hover:bg-[#10231A]/5 transition"
            >
              <LogIn className="w-4 h-4" /> {t('nav.login')}
            </button>
          )}
        </div>
      </div>
    </header>

      {/* Mobile left-side menu drawer: All Categories list only */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex animate-fade-in">
          <aside
            aria-label={t('nav.browseCategories')}
            className="relative w-72 max-w-[82vw] h-full bg-white border-r border-[#E5EAE6] shadow-2xl flex flex-col"
          >
            <div className="h-16 px-4 flex items-center justify-end border-b border-[#E5EAE6] shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t('nav.closeMenu')}
                className="p-2 rounded-xl text-[#5F6B64] hover:text-[#10231A] hover:bg-[#F5F6F3] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 space-y-1 flex-1 overflow-y-auto overscroll-contain">
              {(categories || []).map((category) => {
                const isSelected = selectedCategory === category.id;
                const Icon = CATEGORY_ICONS[category.icon] || LayoutList;
                const count = category.id === 'all'
                  ? liveOffers.length
                  : category.id === 'clearance'
                  ? liveOffers.filter(isClearanceOffer).length
                  : liveOffers.filter((o) => o.category === category.id).length;

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleSelectCategory(category.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition ${
                      isSelected
                        ? 'bg-[#10231A] text-white'
                        : 'text-[#10231A] hover:bg-[#F5F6F3]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected
                          ? 'text-[#C7F284]'
                          : category.id === 'clearance'
                          ? 'text-rose-500'
                          : 'text-[#0E7A53]'
                      }`}
                    />
                    <span className="truncate">{category.name}</span>
                    <span
                      className={`ml-auto text-[11px] font-bold rounded-full px-2 py-0.5 ${
                        isSelected
                          ? 'bg-white/15 text-white'
                          : 'bg-[#F5F6F3] text-[#5F6B64]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
          <button
            type="button"
            aria-label={t('nav.closeMenu')}
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/40 backdrop-blur-[1px]"
          />
        </div>
      )}
    </>
  );
}
