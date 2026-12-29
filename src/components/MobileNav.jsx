import React from 'react';
import { useBillboard } from '../context/BillboardContext';
import { Compass, Search, Plus, UserRound, Store } from 'lucide-react';

export default function MobileNav() {
  const {
    currentUser,
    openAuthModal,
    handlePostOfferClick,
    setIsMyOffersOpen,
    t,
  } = useBillboard();

  const goToDeals = () => {
    document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goToSearch = () => {
    const input = document.getElementById('billboard-search');
    document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => input?.focus(), 350);
  };

  const handleAccount = () => {
    if (currentUser) {
      setIsMyOffersOpen(true);
    } else {
      openAuthModal('login');
    }
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#E5EAE6] pb-safe shadow-[0_-8px_30px_-12px_rgba(16,35,26,0.18)]"
    >
      <div className="grid grid-cols-4 items-end h-16 px-2">
        <button onClick={goToDeals} className="flex flex-col items-center justify-center gap-1 h-full text-[#10231A] active:scale-95 transition">
          <Compass className="w-5 h-5" />
          <span className="text-[10px] font-semibold">{t('mobile.deals')}</span>
        </button>

        <button onClick={goToSearch} className="flex flex-col items-center justify-center gap-1 h-full text-[#5F6B64] hover:text-[#10231A] active:scale-95 transition">
          <Search className="w-5 h-5" />
          <span className="text-[10px] font-semibold">{t('mobile.search')}</span>
        </button>

        <button
          onClick={handlePostOfferClick}
          className="flex flex-col items-center justify-end h-full pb-1.5 text-[#10231A] active:scale-95 transition"
          aria-label={t('nav.postOffer')}
        >
          <span className="w-12 h-12 -mt-5 rounded-2xl bg-[#0E7A53] text-white flex items-center justify-center shadow-lg shadow-emerald-900/25 border-4 border-white">
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </span>
          <span className="text-[10px] font-bold mt-1">{t('mobile.post')}</span>
        </button>

        <button onClick={handleAccount} className="flex flex-col items-center justify-center gap-1 h-full text-[#5F6B64] hover:text-[#10231A] active:scale-95 transition">
          {currentUser ? <Store className="w-5 h-5" /> : <UserRound className="w-5 h-5" />}
          <span className="text-[10px] font-semibold">{currentUser ? t('mobile.myAds') : t('mobile.account')}</span>
        </button>
      </div>
    </nav>
  );
}
