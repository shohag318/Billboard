import React from 'react';
import { useBillboard } from '../context/BillboardContext';
import { MapPin, Mail, Phone } from 'lucide-react';
import BrandMark from './common/BrandMark';

export default function Footer() {
  const { handlePostOfferClick, siteConfig, t } = useBillboard();

  return (
    <footer className="bg-[#10231A] text-white pb-20 md:pb-0">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="col-span-2 lg:col-span-5 space-y-4">
            <BrandMark variant="light" />
            <p className="text-sm text-white/65 leading-relaxed max-w-sm">
              {siteConfig?.footerAbout || t('footer.about')}
            </p>
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span className="w-2 h-2 rounded-full bg-[#C7F284] animate-pulse" />
              {siteConfig?.operatingHoursTitle || t('footer.hours')}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display font-bold text-sm mb-4 text-white">{t('footer.explore')}</h4>
            <ul className="space-y-3 text-sm text-white/65">
              <li><a href="#deals" className="hover:text-[#C7F284] transition">{t('footer.liveDeals')}</a></li>
              <li><button onClick={handlePostOfferClick} className="hover:text-[#C7F284] transition text-left">{t('footer.postOffer')}</button></li>
              <li><a href="#how-it-works" className="hover:text-[#C7F284] transition">{t('footer.forShops')}</a></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-display font-bold text-sm mb-4 text-white">{t('footer.contact')}</h4>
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
            <h4 className="font-display font-bold text-sm mb-4 text-white">{t('footer.support')}</h4>
            <p className="text-sm text-white/65 leading-relaxed whitespace-pre-line">
              {siteConfig?.supportHours || 'Mon – Fri: 8:00 AM – 9:00 PM\nSat – Sun: 9:00 AM – 6:00 PM'}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} {siteConfig?.copyrightText || t('footer.rights')}</p>
          <div className="flex items-center gap-5">
            <a href="#top" className="hover:text-white transition">{t('footer.privacy')}</a>
            <a href="#top" className="hover:text-white transition">{t('footer.terms')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
