import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BillboardProvider, useBillboard } from './context/BillboardContext';
import Navbar from './components/Navbar';
import BillboardShowcase from './components/BillboardShowcase';
import Footer from './components/Footer';
import MobileNav from './components/MobileNav';
import InstallBanner from './components/InstallBanner';
import PostOfferModal from './components/PostOfferModal';
import OfferDetailsModal from './components/OfferDetailsModal';
import MyOffersModal from './components/MyOffersModal';
import AuthModal from './components/AuthModal';
import Toast from './components/Toast';

const AdminPanel = lazy(() => import('./components/AdminPanel'));

function MainAppLayout() {
  const { isAdminOpen } = useBillboard();
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  if (isAdminOpen) {
    return (
      <>
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#F5F6F3] text-[#10231A] text-sm font-semibold">
              Loading control panel...
            </div>
          }
        >
          <AdminPanel />
        </Suspense>
        <Toast />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6F3] text-[#0F1B15] font-sans relative">
      <div className="relative z-40">
        <Navbar />
      </div>

      <main className="flex-1 relative z-10 pb-20 md:pb-0">
        <BillboardShowcase />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      <MobileNav />
      <InstallBanner installPrompt={installPrompt} onInstall={handleInstall} onDismiss={() => setInstallPrompt(null)} />

      <AuthModal />
      <PostOfferModal />
      <OfferDetailsModal />
      <MyOffersModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <BillboardProvider>
      <MainAppLayout />
    </BillboardProvider>
  );
}
