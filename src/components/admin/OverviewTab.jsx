import React from 'react';
import { useBillboard } from '../../context/BillboardContext';
import {
  Tag,
  Store,
  Users,
  Star,
  Plus,
  Download,
  ArrowRight,
  Eye,
  CheckCircle2,
  Activity,
} from 'lucide-react';

export default function OverviewTab({ metrics, setActiveTab, handleExportData }) {
  const {
    offers,
    categories,
    setIsAdminOpen,
    handlePostOfferClick,
    setSelectedOffer,
    siteConfig,
  } = useBillboard();

  const recentOffers = [...offers]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  const categoryName = (id) => categories.find((c) => c.id === id)?.name || id;

  const stats = [
    { label: 'Live offers', value: metrics.activeOffers, hint: `${metrics.totalOffers} total on the board`, icon: Tag, tone: 'bg-[#E6F4EE] text-[#0E7A53]' },
    { label: 'Local shops', value: metrics.uniqueShops, hint: 'Unique businesses', icon: Store, tone: 'bg-[#EEF2FF] text-indigo-600' },
    { label: 'Shopper saves', value: metrics.totalClaims, hint: 'Offers claimed by users', icon: Users, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Spotlight offers', value: metrics.featuredCount, hint: 'Pinned to the top', icon: Star, tone: 'bg-rose-50 text-rose-600' },
  ];

  const newOffer = () => {
    setIsAdminOpen(false);
    handlePostOfferClick();
  };

  const categoryEntries = Object.entries(metrics.categoryBreakdown);
  const maxCategoryCount = Math.max(1, ...categoryEntries.map(([, count]) => count));

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F6F3]">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto">
        {/* Welcome banner */}
        <section className="relative overflow-hidden rounded-3xl bg-[#10231A] text-white p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 w-72 h-72 rounded-full bg-[#0E7A53]/55 blur-3xl" />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>

              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C7F284]">Control panel</p>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight mt-2">
                Welcome back, {siteConfig?.brandName || 'Billboard'} team.
              </h1>
              <p className="text-white/60 text-sm mt-2 max-w-xl">
                You have {metrics.activeOffers} live offer{metrics.activeOffers === 1 ? '' : 's'} from {metrics.uniqueShops} shop{metrics.uniqueShops === 1 ? '' : 's'} on the board right now.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={newOffer}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#C7F284] text-[#10231A] font-display font-extrabold text-sm hover:bg-[#d6f7a4] transition"
              >
                <Plus className="w-4 h-4" /> New offer
              </button>
              <button
                onClick={handleExportData}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-white/20 bg-white/5 text-white font-semibold text-sm hover:bg-white/10 transition"
              >
                <Download className="w-4 h-4" /> Export backup
              </button>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map(({ label, value, hint, icon: Icon, tone }) => (
            <div key={label} className="rounded-2xl bg-white border border-[#E5EAE6] p-5 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5F6B64]">{label}</p>
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${tone}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="font-display font-extrabold text-3xl text-[#10231A] mt-3">{value}</p>
              <p className="text-[11px] text-[#5F6B64] mt-1">{hint}</p>
            </div>
          ))}
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Recent offers */}
          <section className="xl:col-span-3 rounded-3xl bg-white border border-[#E5EAE6] shadow-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 p-5 sm:p-6 border-b border-[#EEF1EE]">
              <div>
                <h2 className="font-display font-bold text-lg text-[#10231A] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#0E7A53]" /> Recent offers
                </h2>
                <p className="text-xs text-[#5F6B64] mt-0.5">Newest offers on the board</p>
              </div>
              <button
                onClick={() => setActiveTab('offers')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E7A53] hover:underline shrink-0"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentOffers.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#5F6B64]">No offers yet. Create the first one.</div>
            ) : (
              <ul className="divide-y divide-[#EEF1EE]">
                {recentOffers.map((offer) => {
                  const active = offer.status !== 'inactive' && offer.active !== false;
                  return (
                    <li key={offer.id} className="flex items-center gap-3 sm:gap-4 p-4 sm:px-6 hover:bg-[#FAFBF9] transition">
                      <img
                        src={offer.image}
                        alt={offer.shopName}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#EEF1EE]"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="text-sm font-bold text-[#10231A] truncate">{offer.shopName}</p>
                          {offer.verified && <CheckCircle2 className="w-3.5 h-3.5 text-[#0E7A53] shrink-0" />}
                        </div>
                        <p className="text-xs text-[#5F6B64] truncate mt-0.5">{offer.headline}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="rounded-full bg-[#C7F284] text-[#10231A] px-2 py-0.5 text-[10px] font-extrabold">{offer.discount}</span>
                          <span className="text-[10px] font-semibold text-[#5F6B64] uppercase tracking-wide truncate">{categoryName(offer.category)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          {active ? 'Live' : 'Paused'}
                        </span>
                        <button
                          onClick={() => { setIsAdminOpen(false); setSelectedOffer(offer); }}
                          className="p-2 rounded-xl border border-[#DDE3DE] text-[#5F6B64] hover:text-[#10231A] hover:border-[#10231A]/30 transition"
                          title="Preview on website"
                          aria-label={`Preview ${offer.shopName}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Right column */}
          <div className="xl:col-span-2 space-y-6">
            <section className="rounded-3xl bg-white border border-[#E5EAE6] p-5 sm:p-6 shadow-card">
              <h2 className="font-display font-bold text-lg text-[#10231A]">Offers by category</h2>
              <p className="text-xs text-[#5F6B64] mt-0.5 mb-5">How the board is split today</p>

              {categoryEntries.length === 0 ? (
                <p className="text-sm text-[#5F6B64]">No categories in use yet.</p>
              ) : (
                <ul className="space-y-4">
                  {categoryEntries.map(([cat, count]) => (
                    <li key={cat}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-[#10231A]">{categoryName(cat)}</span>
                        <span className="font-bold text-[#5F6B64]">{count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#EEF1EE] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0E7A53]"
                          style={{ width: `${Math.max(6, Math.round((count / maxCategoryCount) * 100))}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-3xl bg-white border border-[#E5EAE6] p-5 sm:p-6 shadow-card">
              <h2 className="font-display font-bold text-lg text-[#10231A]">Quick actions</h2>
              <div className="grid grid-cols-1 gap-2 mt-4">
                {[
                  { id: 'offers', label: 'Moderate live offers', hint: 'Pin, verify, edit or pause' },
                  { id: 'categories', label: 'Manage categories', hint: 'Add or rename filter groups' },
                  { id: 'locations', label: 'Manage locations', hint: 'Areas shown in search' },
                  { id: 'site', label: 'Edit website content', hint: 'Hero copy, brand and footer' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-[#E5EAE6] px-4 py-3 text-left hover:border-[#0E7A53]/40 hover:bg-[#FAFBF9] transition"
                  >
                    <span>
                      <span className="block text-sm font-bold text-[#10231A]">{item.label}</span>
                      <span className="block text-[11px] text-[#5F6B64]">{item.hint}</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#8A968F] group-hover:text-[#0E7A53] group-hover:translate-x-0.5 transition" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
