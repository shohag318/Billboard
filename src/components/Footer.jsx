import React, { useState } from 'react';
import { useBillboard } from '../context/BillboardContext';
import { MapPin, Mail, Phone, ArrowRight, Radio } from 'lucide-react';
import BrandMark from './common/BrandMark';

export default function Footer() {
  const { showToast, handlePostOfferClick, siteConfig } = useBillboard();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('You are subscribed to daily local deals.');
    setEmail('');
  };

  return (
    <footer className="bg-[#10231A] text-white pb-20 md:pb-0">
      {/* Newsletter */}
      {siteConfig?.showNewsletter !== false && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
          <div className="rounded-3xl bg-[#C7F284] text-[#10231A] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] mb-2">
                <Radio className="w-4 h-4" /> Daily deals digest
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                {siteConfig?.newsletterTitle || 'The best local deals, every morning.'}
              </h3>
              <p className="text-sm text-[#10231A]/70 mt-2">
                {siteConfig?.newsletterSubtitle || 'Fresh offers from nearby shops, sent once a day. No spam.'}
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 px-4 rounded-xl bg-white text-sm text-[#10231A] placeholder-[#5F6B64] w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-[#10231A]/20"
              />
              <button type="submit" className="h-12 px-5 rounded-xl bg-[#10231A] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#1b3929] transition">
                Subscribe <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="col-span-2 lg:col-span-5 space-y-4">
            <BrandMark variant="light" />
            <p className="text-sm text-white/65 leading-relaxed max-w-sm">
              {siteConfig?.footerAbout || 'The live deal board for local shops. Post an offer in a minute and reach nearby customers the same day.'}
            </p>
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span className="w-2 h-2 rounded-full bg-[#C7F284] animate-pulse" />
              {siteConfig?.operatingHoursTitle || '24/7 live broadcast'}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display font-bold text-sm mb-4 text-white">Explore</h4>
            <ul className="space-y-3 text-sm text-white/65">
              <li><a href="#deals" className="hover:text-[#C7F284] transition">Live deals</a></li>
              <li><button onClick={handlePostOfferClick} className="hover:text-[#C7F284] transition text-left">Post an offer</button></li>
              <li><a href="#how-it-works" className="hover:text-[#C7F284] transition">For shops</a></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-display font-bold text-sm mb-4 text-white">Contact</h4>
            <ul className="space-y-3 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C7F284] shrink-0 mt-0.5" />
                <span className="whitespace-pre-line">{siteConfig?.contactAddress || '450 Metro Avenue, Suite 800\nNew York, NY 10001'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C7F284] shrink-0" />
                <span className="break-all">{siteConfig?.contactEmail || 'hello@billboard.app'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C7F284] shrink-0" />
                <span>{siteConfig?.contactPhone || '+1 (800) 555-BOARD'}</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display font-bold text-sm mb-4 text-white">Support</h4>
            <p className="text-sm text-white/65 leading-relaxed whitespace-pre-line">
              {siteConfig?.supportHours || 'Mon – Fri: 8:00 AM – 9:00 PM\nSat – Sun: 9:00 AM – 6:00 PM'}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} {siteConfig?.copyrightText || 'Billboard Inc. All rights reserved.'}</p>
          <div className="flex items-center gap-5">
            <a href="#top" className="hover:text-white transition">Privacy</a>
            <a href="#top" className="hover:text-white transition">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
