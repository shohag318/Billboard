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
} from 'lucide-react';
import BrandMark from './common/BrandMark';

export default function Navbar() {
  const {
    currentUser,
    shopDisplayName,
    openAuthModal,
    logout,
    handlePostOfferClick,
    setIsMyOffersOpen,
    myOfferIds,
    siteConfig,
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

  const scrollToCategories = () => {
    setMobileMenuOpen(false);
    document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5EAE6]/80 bg-white/90 backdrop-blur-xl text-[#10231A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a href="#top" aria-label={t('nav.home')} className="shrink-0 rounded-xl">
          <BrandMark />
        </a>

        {/* Desktop links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 text-sm font-semibold">
          <a href="#deals" className="px-3.5 py-2 rounded-full hover:bg-[#10231A]/5 transition">{t('nav.liveDeals')}</a>
          <button onClick={scrollToCategories} className="px-3.5 py-2 rounded-full hover:bg-[#10231A]/5 transition">{t('nav.categories')}</button>
          <a href="#how-it-works" className="px-3.5 py-2 rounded-full hover:bg-[#10231A]/5 transition">{t('nav.forShops')}</a>
        </nav>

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
            <span className="hidden md:inline text-[10px] font-mono px-1.5 py-0.5 rounded border border-[#DDE3DE] text-[#8A968F]">⌘K</span>
          </button>

          {siteConfig?.showPostOfferBtn !== false && (
            <button
              onClick={handlePostOfferClick}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#10231A] text-white text-sm font-bold hover:bg-[#1b3929] active:scale-[0.98] transition shadow-sm"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{siteConfig?.headerCtaText || t('nav.postOffer')}</span>
            </button>
          )}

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

          <button
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden p-2.5 rounded-xl hover:bg-[#10231A]/5 transition"
            aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu sheet */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5EAE6] bg-white px-4 pb-5 pt-3 space-y-1 shadow-lg animate-fade-in">
          <a href="#deals" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#F5F6F3] text-sm font-semibold">
            <Search className="w-4 h-4 text-[#0E7A53]" /> {t('nav.liveDeals')}
          </a>
          <button onClick={scrollToCategories} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#F5F6F3] text-sm font-semibold">
            <LayoutList className="w-4 h-4 text-[#0E7A53]" /> {t('nav.browseCategories')}
          </button>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-[#F5F6F3] text-sm font-semibold">
            <Store className="w-4 h-4 text-[#0E7A53]" /> {t('nav.forShopOwners')}
          </a>

          {!currentUser && (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button onClick={() => { openAuthModal('login'); setMobileMenuOpen(false); }} className="py-2.5 rounded-xl border border-[#DDE3DE] text-sm font-semibold">
                {t('nav.login')}
              </button>
              <button onClick={() => { openAuthModal('signup'); setMobileMenuOpen(false); }} className="py-2.5 rounded-xl bg-[#0E7A53] text-white text-sm font-bold">
                {t('nav.signUpFree')}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
