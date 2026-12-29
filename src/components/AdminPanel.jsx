import React, { useState, useMemo, useEffect } from 'react';
import { useBillboard } from '../context/BillboardContext';
import {
  Tag,
  Layers,
  MapPin,
  Store,
  Settings,
  LayoutDashboard,
  Menu,
  Palette,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import AdminLoginModal from './admin/AdminLoginModal';
import AdminSidebar from './admin/AdminSidebar';
import OverviewTab from './admin/OverviewTab';
import SiteElementsTab from './admin/SiteElementsTab';
import OffersTab from './admin/OffersTab';
import CategoriesTab from './admin/CategoriesTab';
import LocationsTab from './admin/LocationsTab';
import ShopsTab from './admin/ShopsTab';
import SettingsTab from './admin/SettingsTab';

export default function AdminPanel() {
  const {
    isAdminOpen,
    setIsAdminOpen,
    isAdminAuthenticated,
    adminLogout,
    offers,
    showToast,
    siteConfig,
    categories,
    managedLocations,
  } = useBillboard();

  const [activeTab, setActiveTab] = useState('overview');
  const [offerSearch, setOfferSearch] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isDesktopNav, setIsDesktopNav] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const syncNavMode = () => setIsDesktopNav(media.matches);
    syncNavMode();
    media.addEventListener('change', syncNavMode);
    return () => media.removeEventListener('change', syncNavMode);
  }, []);

  // Keep the login page and the control panel on separate URLs.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (!isAdminAuthenticated && path !== '/admin/login') {
      window.history.replaceState({ admin: true }, '', '/admin/login');
    } else if (isAdminAuthenticated && path === '/admin/login') {
      window.history.replaceState({ admin: true }, '', '/admin');
    }
  }, [isAdminAuthenticated]);

  const navRail = sidebarCollapsed && isDesktopNav;

  const metrics = useMemo(() => {
    const totalOffers = offers.length;
    const activeOffers = offers.filter((o) => o.status !== 'inactive' && o.active !== false).length;
    const uniqueShops = new Set(offers.map((o) => o.shopName)).size;
    const totalClaims = offers.reduce((sum, o) => sum + (o.claimsCount || 0), 0);
    const featuredCount = offers.filter((o) => o.featured).length;

    const categoryBreakdown = {};
    offers.forEach((o) => {
      categoryBreakdown[o.category] = (categoryBreakdown[o.category] || 0) + 1;
    });

    return { totalOffers, activeOffers, uniqueShops, totalClaims, featuredCount, categoryBreakdown };
  }, [offers]);

  const shopsDirectory = useMemo(() => {
    const map = new Map();
    offers.forEach((o) => {
      if (!map.has(o.shopName)) {
        map.set(o.shopName, {
          name: o.shopName,
          category: o.category,
          address: o.address,
          verified: o.verified,
          rating: o.rating,
          offers: [],
        });
      }
      map.get(o.shopName).offers.push(o);
    });
    return Array.from(map.values());
  }, [offers]);

  if (!isAdminOpen) return null;

  if (!isAdminAuthenticated) {
    return <AdminLoginModal />;
  }

  const handleExportData = () => {
    const backupData = {
      siteConfig,
      categories,
      locations: managedLocations,
      offers,
      exportedAt: new Date().toISOString(),
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `billboard-backup-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Backup exported as a JSON file.');
  };

  const adminNav = [
    {
      label: 'Workspace',
      items: [{ id: 'overview', label: 'Overview', hint: 'Live snapshot', icon: LayoutDashboard }],
    },
    {
      label: 'Marketplace',
      items: [
        { id: 'offers', label: 'Live offers', hint: 'Moderate published deals', icon: Tag, badge: offers.length },
        { id: 'shops', label: 'Shops', hint: 'Business directory', icon: Store, badge: shopsDirectory.length },
        { id: 'categories', label: 'Categories', hint: 'Filter groups', icon: Layers, badge: categories.length },
        { id: 'locations', label: 'Locations', hint: 'Areas and neighborhoods', icon: MapPin, badge: managedLocations.length },
      ],
    },
    {
      label: 'Website',
      items: [
        { id: 'site', label: 'Content & brand', hint: 'Copy, sections and logo', icon: Palette },
      ],
    },
    {
      label: 'System',
      items: [{ id: 'settings', label: 'Data & access', hint: 'Backup, reset and session', icon: Settings }],
    },
  ];

  const currentNavItem =
    adminNav.flatMap((group) => group.items).find((item) => item.id === activeTab) || adminNav[0].items[0];
  const CurrentNavIcon = currentNavItem.icon;

  const openAdminTab = (id) => {
    if (id === 'offers') setOfferSearch('');
    setActiveTab(id);
    setMobileNavOpen(false);
  };

  const viewShopOffers = (shopName) => {
    setOfferSearch(shopName);
    setActiveTab('offers');
    setMobileNavOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex bg-[#F5F6F3] text-[#0F1B15]">
      <AdminSidebar
        adminNav={adminNav}
        activeTab={activeTab}
        openAdminTab={openAdminTab}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        navRail={navRail}
        mobileNavOpen={mobileNavOpen}
        setMobileNavOpen={setMobileNavOpen}
        adminLogout={adminLogout}
      />

      <div className="relative flex-1 min-w-0 min-h-0 flex flex-col">
        <header className="flex items-center justify-between gap-3 px-4 sm:px-6 h-16 border-b border-[#E5EAE6] bg-white/90 backdrop-blur shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#5F6B64] hover:bg-[#F5F6F3] transition"
              title="Open navigation"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="hidden sm:flex w-9 h-9 rounded-xl bg-[#E6F4EE] text-[#0E7A53] items-center justify-center shrink-0">
              <CurrentNavIcon className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-base sm:text-lg text-[#10231A] truncate">
                {currentNavItem.label}
              </h2>
              <p className="text-[11px] text-[#5F6B64] truncate">{currentNavItem.hint}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0E7A53] bg-[#E6F4EE] rounded-full px-3 py-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Admin session
            </span>
            <button
              onClick={() => setIsAdminOpen(false)}
              className="flex items-center gap-1.5 h-10 px-3.5 rounded-full text-xs font-semibold text-[#10231A] hover:bg-[#F5F6F3] border border-[#DDE3DE] transition"
              title="View live website"
            >
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">View website</span>
            </button>
          </div>
        </header>

        <div className="flex-1 min-h-0 flex flex-col">
          {activeTab === 'site' && <SiteElementsTab />}
          {activeTab === 'offers' && <OffersTab key={offerSearch || 'all'} initialSearch={offerSearch} />}
          {activeTab === 'categories' && <CategoriesTab />}
          {activeTab === 'locations' && <LocationsTab onCloseAdmin={() => setIsAdminOpen(false)} />}
          {activeTab === 'shops' && <ShopsTab shopsDirectory={shopsDirectory} onViewShop={viewShopOffers} />}
          {activeTab === 'overview' && (
            <OverviewTab
              metrics={metrics}
              setActiveTab={setActiveTab}
              handleExportData={handleExportData}
              onViewShop={viewShopOffers}
            />
          )}
          {activeTab === 'settings' && <SettingsTab handleExportData={handleExportData} />}
        </div>
      </div>
    </div>
  );
}
