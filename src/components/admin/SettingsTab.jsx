import React from 'react';
import { useBillboard } from '../../context/BillboardContext';
import { Download, RotateCcw, LogOut, ShieldCheck } from 'lucide-react';

export default function SettingsTab({ handleExportData }) {
  const { resetToSampleOffers, adminLogout } = useBillboard();

  return (
          <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#F5F6F3]">
            <div className="p-6 rounded-2xl bg-white border border-[#DDE3DE] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-base text-[#0F1B15] flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#0E7A53]" />
                    <span>Administrator Session</span>
                  </h3>
                  <p className="text-xs text-[#5F6B64] mt-0.5">
                    Currently authenticated as Staff Administrator.
                  </p>
                </div>

                <button
                  onClick={adminLogout}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out of Admin</span>
                </button>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#DDE3DE] shadow-sm space-y-4">
              <h3 className="font-display font-bold text-base text-[#0F1B15]">
                Complete Website Data Management
              </h3>
              <p className="text-xs text-[#5F6B64]">
                Export complete website state or restore default demo data anytime.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={handleExportData}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#F5F6F3] hover:bg-[#E5EAE6] border border-[#DDE3DE] text-xs font-bold text-[#0F1B15] transition"
                >
                  <Download className="w-4 h-4 text-[#0E7A53]" />
                  <span>Export Full Website Data (JSON)</span>
                </button>

                <button
                  onClick={() => {
                    if (window.confirm("Restore the original sample offers? This replaces your current offers.")) {
                      resetToSampleOffers();
                    }
                  }}
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-800 transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Sample Offers</span>
                </button>
              </div>
            </div>
          </div>
  );
}
