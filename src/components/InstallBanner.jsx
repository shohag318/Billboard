import React from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { useBillboard } from '../context/BillboardContext';

export default function InstallBanner({ installPrompt, onInstall, onDismiss }) {
  const { t } = useBillboard();
  if (!installPrompt) return null;

  return (
    <div className="fixed bottom-24 md:bottom-6 inset-x-3 md:inset-x-auto md:right-6 md:w-[360px] z-[45] animate-slide-up">
      <div className="rounded-2xl bg-[#10231A] text-white p-4 shadow-2xl border border-white/10 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#C7F284] text-[#10231A] flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-tight">{t('install.title')}</p>
          <p className="text-[11px] text-white/70 mt-0.5">{t('install.text')}</p>
        </div>
        <button
          onClick={onInstall}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#C7F284] text-[#10231A] text-xs font-bold hover:bg-[#d6f7a4] transition"
        >
          <Download className="w-3.5 h-3.5" /> {t('install.button')}
        </button>
        <button onClick={onDismiss} className="shrink-0 p-1 text-white/60 hover:text-white" aria-label="Dismiss install banner">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
