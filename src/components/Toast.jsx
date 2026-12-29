import React from 'react';
import { useBillboard } from '../context/BillboardContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function Toast() {
  const { toast } = useBillboard();

  if (!toast) return null;

  return (
    <div
      role="status"
      className="fixed bottom-24 md:bottom-6 left-1/2 md:left-auto md:right-6 -translate-x-1/2 md:translate-x-0 z-[70] animate-slide-up flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#10231A] border border-white/10 shadow-2xl text-white w-max max-w-[calc(100vw-2rem)] md:max-w-md"
    >
      {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#C7F284] shrink-0" />}
      {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
      {toast.type === 'info' && <Info className="w-5 h-5 text-[#C7F284] shrink-0" />}
      <span className="text-sm font-medium leading-snug">{toast.message}</span>
    </div>
  );
}
