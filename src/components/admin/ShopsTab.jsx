import React from 'react';
import { CheckCircle2, MapPin, ArrowRight, Store, Star } from 'lucide-react';

export default function ShopsTab({ shopsDirectory, onViewShop }) {
  if (!shopsDirectory.length) {
    return (
      <div className="flex-1 overflow-y-auto p-6 bg-[#F5F6F3]">
        <div className="rounded-3xl bg-white border border-dashed border-[#DDE3DE] p-12 text-center">
          <Store className="w-8 h-8 text-[#8A968F] mx-auto mb-3" />
          <p className="font-display font-bold text-lg text-[#10231A]">No shops yet</p>
          <p className="text-sm text-[#5F6B64] mt-1">Shops appear here when an offer is posted.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F6F3]">
      <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {shopsDirectory.map((shop) => (
            <article key={shop.name} className="rounded-2xl bg-white border border-[#E5EAE6] p-5 shadow-card flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#E6F4EE] text-[#0E7A53] flex items-center justify-center shrink-0">
                    <Store className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-display font-bold text-base text-[#10231A] truncate">{shop.name}</h4>
                      {shop.verified && <CheckCircle2 className="w-4 h-4 text-[#0E7A53] shrink-0" />}
                    </div>
                    <span className="text-xs text-[#5F6B64] capitalize">{shop.category}</span>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#E6F4EE] text-[#0B6243]">
                  {shop.offers.length} {shop.offers.length === 1 ? 'offer' : 'offers'}
                </span>
              </div>

              <p className="text-xs text-[#5F6B64] flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#0E7A53] shrink-0 mt-0.5" />
                <span>{shop.address}</span>
              </p>

              <div className="mt-auto pt-4 border-t border-[#EEF1EE] flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1 text-xs text-[#5F6B64]">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <strong className="text-[#10231A]">{shop.rating || '4.9'}</strong>
                </span>
                <button
                  onClick={() => onViewShop?.(shop.name)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#10231A] text-white text-xs font-bold hover:bg-[#1b3929] transition"
                >
                  View offers <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
