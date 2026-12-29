import React from 'react';
import { ShieldCheck, PanelLeftClose, PanelLeftOpen, LogOut, Globe } from 'lucide-react';
import { useBillboard } from '../../context/BillboardContext';
import BrandMark from '../common/BrandMark';

export default function AdminSidebar({
  adminNav,
  activeTab,
  openAdminTab,
  sidebarCollapsed,
  setSidebarCollapsed,
  navRail,
  mobileNavOpen,
  setMobileNavOpen,
  adminLogout,
}) {
  const { siteConfig, setIsAdminOpen } = useBillboard();

  return (
    <>
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-[#10231A]/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-[#10231A] text-white shadow-2xl shadow-black/20 transition-all duration-300 ${
          navRail ? 'w-[84px]' : 'w-[272px]'
        } ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand */}
        <div className={`flex items-center gap-3 border-b border-white/10 shrink-0 ${navRail ? 'px-3 py-5 justify-center' : 'px-5 py-5'}`}>
          {navRail ? (
            <span className="w-10 h-10 rounded-2xl bg-[#C7F284] text-[#10231A] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
          ) : (
            <div className="min-w-0 flex-1">
              <BrandMark variant="light" size="sm" />
              <span className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#C7F284]">
                <ShieldCheck className="w-3 h-3" /> Control panel
              </span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {adminNav.map((group) => (
            <div key={group.label}>
              {!navRail && (
                <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openAdminTab(item.id)}
                      title={navRail ? item.label : item.hint}
                      className={`w-full flex items-center gap-3 rounded-xl text-left transition ${
                        navRail ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
                      } ${
                        active
                          ? 'bg-white/10 text-white ring-1 ring-white/10'
                          : 'text-white/60 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-lg transition ${
                        active ? 'bg-[#C7F284] text-[#10231A]' : 'bg-white/5 text-white/70'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      {!navRail && (
                        <>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13px] font-semibold leading-tight truncate">{item.label}</span>
                            <span className="block text-[10px] text-white/35 truncate mt-0.5">{item.hint}</span>
                          </span>
                          {typeof item.badge === 'number' && (
                            <span className={`shrink-0 min-w-[1.5rem] text-center px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                              active ? 'bg-[#C7F284] text-[#10231A]' : 'bg-white/10 text-white/60'
                            }`}>
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-white/10 p-3 space-y-2">
          <button
            type="button"
            onClick={() => { setIsAdminOpen(false); setMobileNavOpen(false); }}
            className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-white/65 hover:bg-white/5 hover:text-white transition ${navRail ? 'justify-center px-2' : ''}`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            {!navRail && <span>View live website</span>}
          </button>

          {!navRail && (
            <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5">
              <span className="relative flex w-8 h-8 rounded-full bg-[#C7F284]/15 items-center justify-center shrink-0">
                <span className="w-2 h-2 rounded-full bg-[#C7F284]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold leading-tight truncate">{siteConfig?.brandName || 'Billboard'} Admin</p>
                <p className="text-[10px] text-white/40">Signed in</p>
              </div>
              <button
                type="button"
                onClick={adminLogout}
                className="p-1.5 rounded-lg text-white/60 hover:text-rose-300 hover:bg-rose-500/10 transition"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-white/45 hover:bg-white/5 hover:text-white transition"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {navRail ? <PanelLeftOpen className="w-4 h-4" /> : <><PanelLeftClose className="w-4 h-4" /><span>Collapse sidebar</span></>}
          </button>
        </div>
      </aside>
    </>
  );
}
