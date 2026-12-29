import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { INITIAL_OFFERS, CATEGORIES, DEFAULT_LOCATIONS, DISTRICTS } from '../data/initialOffers';
import { TRANSLATIONS } from '../data/translations';

import { DEFAULT_SITE_CONFIG } from '../data/themeConfig';



const BillboardContext = createContext();

export function BillboardProvider({ children }) {
  // Language: 'en' (English) or 'bn' (Bengali)
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('billboard_language') === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('billboard_language', language);
    } catch (e) {
      console.error('Failed to save language', e);
    }
    document.documentElement.lang = language === 'bn' ? 'bn' : 'en';
  }, [language]);

  const t = useCallback((key, vars) => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    let text = dict[key] ?? TRANSLATIONS.en[key] ?? key;
    if (vars) {
      Object.keys(vars).forEach((name) => {
        text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), vars[name]);
      });
    }
    return text;
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const [offers, setOffers] = useState(() => {
    try {
      const saved = localStorage.getItem('billboard_offers');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const hasClearance = parsed.some(o => o.category === 'clearance' || o.id === 'billboard-clearance-1');
          if (!hasClearance) {
            const clearanceOffers = INITIAL_OFFERS.filter(o => o.category === 'clearance');
            return [...parsed, ...clearanceOffers];
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to parse saved offers', e);
    }
    return INITIAL_OFFERS;
  });

  const [myOfferIds, setMyOfferIds] = useState(() => {
    try {
      const saved = localStorage.getItem('billboard_my_ad_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Editable website content (brand, copy, sections, contact details)
  const [siteConfig, setSiteConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('billboard_site_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Keep only settings that the current design still uses.
        const merged = { ...DEFAULT_SITE_CONFIG };
        Object.keys(DEFAULT_SITE_CONFIG).forEach((key) => {
          if (parsed[key] !== undefined) merged[key] = parsed[key];
        });
        return merged;
      }
    } catch (e) {
      console.error('Failed to load site config', e);
    }
    return DEFAULT_SITE_CONFIG;
  });

  useEffect(() => {
    try {
      localStorage.setItem('billboard_site_config', JSON.stringify(siteConfig));
    } catch (e) {
      console.error('Failed to save site config', e);
    }
  }, [siteConfig]);

  // Dynamic Categories Management
  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('billboard_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          if (!parsed.some(c => c.id === 'clearance')) {
            const allIndex = parsed.findIndex(c => c.id === 'all');
            const clearanceCat = { id: "clearance", name: "Stock Clearance", icon: "Tag" };
            if (allIndex !== -1) {
              parsed.splice(allIndex + 1, 0, clearanceCat);
            } else {
              parsed.unshift(clearanceCat);
            }
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load categories', e);
    }
    return CATEGORIES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('billboard_categories', JSON.stringify(categories));
    } catch (e) {
      console.error('Failed to save categories', e);
    }
  }, [categories]);

  // Dynamic Locations Management (Admin controlled)
  const [managedLocations, setManagedLocations] = useState(() => {
    try {
      const saved = localStorage.getItem('billboard_locations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load locations', e);
    }
    return DEFAULT_LOCATIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('billboard_locations', JSON.stringify(managedLocations));
    } catch (e) {
      console.error('Failed to save locations', e);
    }
  }, [managedLocations]);

  // User Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('billboard_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Admin Panel State & URL Routing (/admin)
  const isAdminPath = () => {
    if (typeof window === 'undefined') return false;
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    return path === '/admin' || path === '/admin/login' || window.location.hash === '#/admin';
  };

  const [isAdminOpen, setIsAdminOpenState] = useState(() => isAdminPath());

  const setIsAdminOpen = (nextOpen) => {
    const open = typeof nextOpen === 'function' ? nextOpen(isAdminOpen) : Boolean(nextOpen);
    setIsAdminOpenState(open);
    if (typeof window !== 'undefined') {
      const targetPath = open ? '/admin' : '/';
      const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
      if (currentPath !== targetPath || window.location.hash === '#/admin') {
        window.history.pushState({ admin: open }, '', targetPath);
      }
    }
  };

  useEffect(() => {
    const syncFromUrl = () => {
      setIsAdminOpenState(isAdminPath());
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  // Dynamically update document title from siteConfig / active route
  useEffect(() => {
    if (isAdminOpen) {
      document.title = `Admin | ${siteConfig?.brandName || 'Billboard'}`;
    } else if (siteConfig?.pageTitle) {
      document.title = siteConfig.pageTitle;
    }
  }, [siteConfig?.pageTitle, siteConfig?.brandName, isAdminOpen]);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return localStorage.getItem('billboard_admin_auth') === 'true';
    } catch {
      return false;
    }
  });

  const adminLogin = (username, password) => {
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    if (
      (cleanUser === 'admin' && cleanPass === 'admin123') ||
      (cleanUser === 'admin' && cleanPass === '1234') ||
      (cleanUser === 'staff' && cleanPass === 'billboard')
    ) {
      setIsAdminAuthenticated(true);
      try {
        localStorage.setItem('billboard_admin_auth', 'true');
      } catch (e) {
        console.error('Failed to save admin auth', e);
      }
      showToast('Admin verified! Welcome to Billboard Admin Panel.', 'success');
      return { success: true };
    }
    return { success: false, message: 'Wrong username or password. Use the demo account if you are testing.' };
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      localStorage.removeItem('billboard_admin_auth');
    } catch (e) {
      console.error('Failed to clear admin auth', e);
    }
    showToast('Signed out of Admin Panel.', 'info');
  };

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signup'); // 'signup' or 'login'
  const [pendingAction, setPendingAction] = useState(null); // e.g. 'post_offer'

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [locationQuery, setLocationQuery] = useState('all');
  const [sortBy, setSortBy] = useState('newest'); // newest, discount, ending
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isMyOffersOpen, setIsMyOffersOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [toast, setToast] = useState(null);

  // Nearby (5 km) Search & Geolocation State
  const [isNearbyActive, setIsNearbyActive] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);

  const requestNearbyLocation = () => {
    if (isNearbyActive) {
      setIsNearbyActive(false);
      showToast('Nearby filter turned off. Showing all shops.', 'info');
      return;
    }

    if (!navigator.geolocation) {
      fallbackNearbyLocation();
      return;
    }

    setIsLocating(true);
    showToast('📡 Accessing location service...', 'info');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserLocation(coords);
        setIsNearbyActive(true);
        setIsLocating(false);
        showToast('📍 Location service on! Showing shops within 5 km of you.', 'success');
      },
      (error) => {
        console.warn('Geolocation error or permission denied:', error);
        fallbackNearbyLocation();
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000
      }
    );
  };

  const fallbackNearbyLocation = () => {
    const defaultCoords = { lat: 40.7128, lng: -74.0060 };
    setUserLocation(defaultCoords);
    setIsNearbyActive(true);
    setIsLocating(false);
    showToast('📍 Location active! Showing shops within 5 km of your local zone.', 'success');
  };

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('billboard_offers', JSON.stringify(offers));
    } catch (e) {
      console.error('Failed to persist offers', e);
    }
  }, [offers]);

  useEffect(() => {
    try {
      localStorage.setItem('billboard_my_ad_ids', JSON.stringify(myOfferIds));
    } catch (e) {
      console.error('Failed to persist my ad ids', e);
    }
  }, [myOfferIds]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('billboard_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('billboard_user');
      }
    } catch (e) {
      console.error('Failed to persist user profile', e);
    }
  }, [currentUser]);

  // Available locations for search & filter: ONLY show locations added by Admin (never auto-extracted from address)
  const availableLocations = useMemo(() => {
    return Array.isArray(managedLocations) ? managedLocations : [];
  }, [managedLocations]);



  // Shop name shown for the signed-in owner. Never use an email address as the name.
  const shopDisplayName = useMemo(() => {
    const shop = currentUser?.shopName?.trim() || '';
    const email = currentUser?.email?.trim().toLowerCase() || '';
    const emailPrefix = email.includes('@') ? email.split('@')[0] : '';
    const phone = currentUser?.phone?.trim().toLowerCase() || '';
    const isGenerated =
      !shop ||
      shop.includes('@') ||
      (emailPrefix && shop.toLowerCase() === `${emailPrefix}'s shop`) ||
      (phone && shop.toLowerCase() === `shop (${phone})`);

    if (!isGenerated) return shop;

    const ownedOffer = offers.find((offer) => myOfferIds.includes(offer.id) && offer.shopName?.trim());
    const offerShop = ownedOffer?.shopName?.trim() || '';
    if (offerShop && !offerShop.includes('@')) return offerShop;

    return 'Your shop';
  }, [currentUser, offers, myOfferIds]);

  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4000);
  };

  // Auth Functions
  const login = (userData) => {
    setCurrentUser(userData);
    setIsAuthModalOpen(false);
    showToast(`Welcome back, ${userData.shopName || userData.name || 'shop owner'}!`);

    // If user clicked "Post an Offer" before logging in, proceed to open post modal
    if (pendingAction === 'post_offer') {
      setPendingAction(null);
      setIsPostModalOpen(true);
    }
  };

  const signup = (userData) => {
    setCurrentUser(userData);
    setIsAuthModalOpen(false);
    showToast(`Account created! Welcome, ${userData.shopName || userData.name}!`);

    // If user clicked "Post an Offer" before signing up, proceed to open post modal
    if (pendingAction === 'post_offer') {
      setPendingAction(null);
      setIsPostModalOpen(true);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setIsMyOffersOpen(false);
    showToast('Signed out successfully.', 'info');
  };

  const openAuthModal = (mode = 'signup', action = null) => {
    setAuthModalMode(mode);
    setPendingAction(action);
    setIsAuthModalOpen(true);
  };

  const handlePostOfferClick = () => {
    if (!currentUser) {
      openAuthModal('signup', 'post_offer');
    } else {
      setIsPostModalOpen(true);
    }
  };

  const addOffer = (newOfferData) => {
    const newOffer = {
      id: `billboard-${Date.now()}`,
      verified: true,
      claimsCount: 0,
      rating: 5.0,
      status: 'active',
      active: true,
      createdAt: new Date().toISOString(),
      district: newOfferData.district || '',
      location: newOfferData.location || '',
      address: newOfferData.address || '',
      ...newOfferData,
    };


    setOffers(prev => [newOffer, ...prev]);
    setMyOfferIds(prev => [newOffer.id, ...prev]);
    showToast('Your offer is live on the board.');
    return newOffer;
  };

  const updateOffer = (id, updatedFields) => {
    setOffers(prev => prev.map(o => o.id === id ? { ...o, ...updatedFields } : o));
    showToast('Offer updated successfully!');
  };

  const toggleOfferStatus = (id) => {
    setOffers(prev => prev.map(o => {
      if (o.id === id) {
        const isCurrentlyActive = o.status !== 'inactive' && o.active !== false;
        const newStatus = isCurrentlyActive ? 'inactive' : 'active';
        const newActive = !isCurrentlyActive;
        showToast(newActive ? `"${o.shopName}" ad is now Active & Live!` : `"${o.shopName}" ad is now Inactive (Paused).`, 'info');
        return { ...o, status: newStatus, active: newActive };
      }
      return o;
    }));
  };

  const toggleFeatureOffer = (id) => {
    setOffers(prev => prev.map(o => {
      if (o.id === id) {
        const nextState = !o.featured;
        showToast(nextState ? `Pinned "${o.shopName}" to the top.` : 'Offer unpinned.', 'info');
        return { ...o, featured: nextState };
      }
      return o;
    }));
  };

  const toggleVerifyOffer = (id) => {
    setOffers(prev => prev.map(o => {
      if (o.id === id) {
        const nextState = !o.verified;
        showToast(nextState ? `Verified badge added to "${o.shopName}".` : 'Verified badge removed.', 'info');
        return { ...o, verified: nextState };
      }
      return o;
    }));
  };

  const deleteOffer = (id) => {
    setOffers(prev => prev.filter(o => o.id !== id));
    setMyOfferIds(prev => prev.filter(item => item !== id));
    showToast('Offer removed from billboard', 'info');
  };

  const claimOffer = (id) => {
    setOffers(prev => prev.map(offer => {
      if (offer.id === id) {
        return { ...offer, claimsCount: (offer.claimsCount || 0) + 1 };
      }
      return offer;
    }));
  };

  const incrementOfferViews = (id) => {
    setOffers(prev => prev.map(offer => {
      if (offer.id === id) {
        const baseViews = typeof offer.viewsCount === 'number'
          ? offer.viewsCount
          : (offer.claimsCount || 0) * 5;
        return { ...offer, viewsCount: baseViews + 1 };
      }
      return offer;
    }));
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedDistrict('all');
    setLocationQuery('all');
    setSortBy('newest');
    setIsNearbyActive(false);
  };

  const resetToSampleOffers = () => {
    setOffers(INITIAL_OFFERS);
    setMyOfferIds([]);
    localStorage.removeItem('billboard_offers');
    localStorage.removeItem('billboard_my_ad_ids');
    clearAllFilters();
    showToast('Sample offers restored.', 'info');
  };

  const updateSiteConfig = (updates) => {
    setSiteConfig(prev => ({ ...prev, ...updates }));
    showToast('Website content updated.');
  };

  const resetSiteConfig = () => {
    setSiteConfig(DEFAULT_SITE_CONFIG);
    try {
      localStorage.setItem('billboard_site_config', JSON.stringify(DEFAULT_SITE_CONFIG));
    } catch (e) {
      console.error('Failed to reset site config', e);
    }
    showToast('Website content reset to defaults.', 'info');
  };

  const addCategory = (categoryData) => {
    if (!categoryData.name || !categoryData.id) return false;
    const cleanId = categoryData.id.trim().toLowerCase();
    const exists = categories.some(c => c.id === cleanId);
    if (exists) {
      showToast('Category ID already exists!', 'error');
      return false;
    }
    setCategories(prev => [...prev, { ...categoryData, id: cleanId, icon: categoryData.icon || 'Tag' }]);
    showToast(`Category "${categoryData.name}" added!`);
    return true;
  };

  const updateCategory = (id, updates) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    showToast('Category updated!');
  };

  const deleteCategory = (id) => {
    if (id === 'all') {
      showToast('Cannot delete default "All" category.', 'error');
      return;
    }
    setCategories(prev => prev.filter(c => c.id !== id));
    showToast('Category deleted.');
  };

  const resetCategories = () => {
    setCategories(CATEGORIES);
    try {
      localStorage.setItem('billboard_categories', JSON.stringify(CATEGORIES));
    } catch (e) {
      console.error('Failed to reset categories', e);
    }
    showToast('Categories reset to defaults.', 'info');
  };

  // Location Management Methods
  const addLocation = (locationName) => {
    const cleanName = (locationName || '').trim();
    if (!cleanName) {
      showToast('Location name cannot be empty.', 'error');
      return false;
    }
    const exists = managedLocations.some(l => l.toLowerCase() === cleanName.toLowerCase());
    if (exists) {
      showToast(`Location "${cleanName}" already exists!`, 'error');
      return false;
    }
    setManagedLocations(prev => [...prev, cleanName]);
    showToast(`Location "${cleanName}" added successfully!`);
    return true;
  };

  const editLocation = (oldName, newName) => {
    const cleanNew = (newName || '').trim();
    if (!cleanNew) {
      showToast('Location name cannot be empty.', 'error');
      return false;
    }
    if (cleanNew.toLowerCase() !== oldName.toLowerCase()) {
      const exists = managedLocations.some(l => l.toLowerCase() === cleanNew.toLowerCase());
      if (exists) {
        showToast(`Location "${cleanNew}" already exists!`, 'error');
        return false;
      }
    }
    setManagedLocations(prev => prev.map(l => l === oldName ? cleanNew : l));
    // Also update any offer that referenced oldName in its location or address
    setOffers(prev => prev.map(o => {
      const updated = { ...o };
      if (updated.location === oldName) {
        updated.location = cleanNew;
      }
      if (updated.address && updated.address.includes(oldName)) {
        updated.address = updated.address.replace(oldName, cleanNew);
      }
      return updated;
    }));
    if (locationQuery === oldName) {
      setLocationQuery(cleanNew);
    }
    showToast(`Location renamed to "${cleanNew}"!`);
    return true;
  };

  const deleteLocation = (locationName) => {
    setManagedLocations(prev => prev.filter(l => l !== locationName));
    setOffers(prev => prev.map(o => {
      if (o.location === locationName) {
        return { ...o, location: '' };
      }
      return o;
    }));
    if (locationQuery === locationName) {
      setLocationQuery('all');
    }
    showToast(`Location "${locationName}" removed.`, 'info');
  };


  const resetLocations = () => {
    setManagedLocations(DEFAULT_LOCATIONS);
    try {
      localStorage.setItem('billboard_locations', JSON.stringify(DEFAULT_LOCATIONS));
    } catch (e) {
      console.error('Failed to reset locations', e);
    }
    showToast('Locations reset to defaults.', 'info');
  };

  return (
    <BillboardContext.Provider
      value={{
        offers,
        myOfferIds,
        language,
        setLanguage,
        toggleLanguage,
        t,
        currentUser,
        shopDisplayName,
        siteConfig,
        updateSiteConfig,
        resetSiteConfig,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        resetCategories,
        managedLocations,
        setManagedLocations,
        addLocation,
        editLocation,
        deleteLocation,
        resetLocations,
        isAdminOpen,
        setIsAdminOpen,
        isAdminAuthenticated,
        setIsAdminAuthenticated,
        adminLogin,
        adminLogout,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        pendingAction,
        login,
        signup,
        logout,
        openAuthModal,
        handlePostOfferClick,
        addOffer,
        updateOffer,
        toggleOfferStatus,
        setMyOfferIds,
        toggleFeatureOffer,
        toggleVerifyOffer,
        deleteOffer,
        claimOffer,
        incrementOfferViews,
        resetToSampleOffers,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedDistrict,
        setSelectedDistrict,
        availableDistricts: DISTRICTS,
        locationQuery,
        setLocationQuery,
        availableLocations,
        clearAllFilters,
        sortBy,
        setSortBy,
        isPostModalOpen,
        setIsPostModalOpen,
        isMyOffersOpen,
        setIsMyOffersOpen,
        selectedOffer,
        setSelectedOffer,
        toast,
        showToast,
        isNearbyActive,
        setIsNearbyActive,
        userLocation,
        setUserLocation,
        isLocating,
        requestNearbyLocation
      }}
    >
      {children}

    </BillboardContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useBillboard() {
  const context = useContext(BillboardContext);
  if (!context) {
    throw new Error('useBillboard must be used within a BillboardProvider');
  }
  return context;
}
