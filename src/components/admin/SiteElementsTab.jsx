import React, { useState, useEffect, useRef } from 'react';
import { useBillboard } from '../../context/BillboardContext';
import {
  Save,
  RotateCcw,
  Upload,
  Trash2,
  Tv,
  Flame,
  Radio,
  Sliders,
  RefreshCw,
} from 'lucide-react';
const inputClass =
  'w-full px-3 py-2.5 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-sm text-[#0F1B15] placeholder-[#8A968F] focus:bg-white focus:outline-none focus:border-[#0E7A53] transition';

function SectionCard({ icon: Icon, title, hint, children }) {
  return (
    <section className="rounded-2xl bg-white border border-[#E5EAE6] shadow-card p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3 border-b border-[#EEF1EE] pb-3">
        <span className="w-9 h-9 rounded-xl bg-[#E6F4EE] text-[#0E7A53] flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" />
        </span>
        <div>
          <h3 className="font-display font-bold text-base text-[#10231A]">{title}</h3>
          {hint && <p className="text-xs text-[#5F6B64] mt-0.5">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function SiteElementsTab() {
  const { siteConfig, updateSiteConfig, resetSiteConfig } = useBillboard();
  const [siteForm, setSiteForm] = useState(siteConfig || {});
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoError, setLogoError] = useState('');
  const logoInputRef = useRef(null);

  useEffect(() => {
    if (siteConfig) {
      queueMicrotask(() => {
        setSiteForm((prev) => (prev === siteConfig ? prev : siteConfig));
      });
    }
  }, [siteConfig]);

  const change = (key, value) => setSiteForm((prev) => ({ ...prev, [key]: value }));

  const handleLogoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setLogoError('Choose a PNG, JPG, SVG or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('The logo must be 2 MB or smaller.');
      return;
    }

    setLogoError('');
    setLogoUploading(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      if (file.type === 'image/svg+xml') {
        change('logoImage', dataUrl);
        setLogoUploading(false);
        return;
      }

      const img = new window.Image();
      img.onload = () => {
        const ratio = Math.min(1, 480 / img.width, 160 / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const format = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        change('logoImage', canvas.toDataURL(format, 0.9));
        setLogoUploading(false);
      };
      img.onerror = () => {
        change('logoImage', dataUrl);
        setLogoUploading(false);
      };
      img.src = dataUrl;
    };
    reader.onerror = () => {
      setLogoError('Could not read this image. Try another file.');
      setLogoUploading(false);
    };
    reader.readAsDataURL(file);

    if (logoInputRef.current) logoInputRef.current.value = '';
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSiteConfig(siteForm);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F6F3]">
      <form onSubmit={handleSave} className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-5">
        {/* Intro */}
        <div className="rounded-2xl bg-white border border-[#E5EAE6] shadow-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#E6F4EE] text-[#0E7A53] flex items-center justify-center shrink-0">
              <Sliders className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display font-bold text-lg text-[#10231A]">Content & brand</h2>
              <p className="text-sm text-[#5F6B64] mt-0.5">
                Edit the text, logo and contact details shown on the public website.
              </p>
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#10231A] text-white text-sm font-bold hover:bg-[#1b3929] transition shrink-0"
          >
            <Save className="w-4 h-4" /> Save changes
          </button>
        </div>

        {/* Brand */}
        <SectionCard icon={Tv} title="Brand & header" hint="Logo, browser title and the main call-to-action button.">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl bg-[#F5F6F3] border border-[#E5EAE6] p-4">
            <div className="h-14 min-w-[160px] flex items-center">
              {siteForm.logoImage ? (
                <img src={siteForm.logoImage} alt="Logo preview" className="h-12 w-auto max-w-[180px] object-contain" />
              ) : (
                <span className="inline-flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-2xl bg-[#0E7A53] text-white flex items-center justify-center">
                    <Tv className="w-5 h-5" strokeWidth={2.4} />
                  </span>
                  <span className="font-display font-extrabold text-xl tracking-tight text-[#10231A]">
                    {siteForm.brandName || 'Billboard'}<span className="text-[#0E7A53]">.</span>
                  </span>
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                disabled={logoUploading}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-[#DDE3DE] bg-white text-xs font-bold hover:border-[#0E7A53] transition disabled:opacity-50"
              >
                {logoUploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                Upload logo
              </button>
              {siteForm.logoImage && (
                <button
                  type="button"
                  onClick={() => change('logoImage', '')}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-rose-200 bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </div>
          </div>
          {logoError && <p className="text-xs text-rose-600 font-medium">{logoError}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Brand name</label>
              <input
                type="text"
                value={siteForm.brandName || ''}
                onChange={(e) => change('brandName', e.target.value)}
                placeholder="Billboard"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Browser tab title</label>
              <input
                type="text"
                value={siteForm.pageTitle || ''}
                onChange={(e) => change('pageTitle', e.target.value)}
                placeholder="Billboard — Live local deals"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Post button label</label>
              <input
                type="text"
                value={siteForm.headerCtaText || ''}
                onChange={(e) => change('headerCtaText', e.target.value)}
                placeholder="Post an offer"
                className={inputClass}
              />
            </div>
            <label className="flex items-center gap-2.5 sm:pt-7 cursor-pointer">
              <input
                type="checkbox"
                checked={siteForm.showPostOfferBtn !== false}
                onChange={(e) => change('showPostOfferBtn', e.target.checked)}
                className="w-4 h-4 rounded accent-[#0E7A53]"
              />
              <span className="text-sm font-medium text-[#10231A]">Show the post offer button</span>
            </label>
          </div>
        </SectionCard>

        {/* Ticker */}
        <SectionCard icon={Radio} title="Ticker ribbon" hint="The thin scrolling strip under the search bar.">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={!!siteForm.showTicker}
              onChange={(e) => change('showTicker', e.target.checked)}
              className="w-4 h-4 rounded accent-[#0E7A53]"
            />
            <span className="text-sm font-medium text-[#10231A]">Show the ticker</span>
          </label>
          <div>
            <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Custom ticker text (optional)</label>
            <input
              type="text"
              value={siteForm.tickerCustomText || ''}
              onChange={(e) => change('tickerCustomText', e.target.value)}
              placeholder="Leave empty to show live offers in the ticker"
              className={inputClass}
            />
          </div>
        </SectionCard>

        {/* Hero text */}
        <SectionCard icon={Tv} title="Hero text" hint="The headline and short description at the top of the page.">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Small badge text</label>
              <input
                type="text"
                value={siteForm.showcaseBadge || ''}
                onChange={(e) => change('showcaseBadge', e.target.value)}
                placeholder="Live local deals"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Main headline</label>
              <input
                type="text"
                value={siteForm.showcaseTitle || ''}
                onChange={(e) => change('showcaseTitle', e.target.value)}
                placeholder="Great deals from shops near you"
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Short description</label>
            <textarea
              rows="2"
              value={siteForm.showcaseDescription || ''}
              onChange={(e) => change('showcaseDescription', e.target.value)}
              placeholder="Find flash discounts from local shops..."
              className={inputClass}
            />
          </div>
        </SectionCard>

        {/* Clearance */}
        <SectionCard icon={Flame} title="Stock clearance section" hint="Shown above the main deal grid when clearance offers exist.">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={siteForm.showClearanceSection !== false}
              onChange={(e) => change('showClearanceSection', e.target.checked)}
              className="w-4 h-4 rounded accent-[#0E7A53]"
            />
            <span className="text-sm font-medium text-[#10231A]">Show the clearance section</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Badge text</label>
              <input
                type="text"
                value={siteForm.clearanceSectionBadge || ''}
                onChange={(e) => change('clearanceSectionBadge', e.target.value)}
                placeholder="Stock clearance"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Section title</label>
              <input
                type="text"
                value={siteForm.clearanceSectionTitle || ''}
                onChange={(e) => change('clearanceSectionTitle', e.target.value)}
                placeholder="Stock clearance"
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Short description</label>
            <textarea
              rows="2"
              value={siteForm.clearanceSectionSubtitle || ''}
              onChange={(e) => change('clearanceSectionSubtitle', e.target.value)}
              className={inputClass}
            />
          </div>
        </SectionCard>

        {/* Newsletter */}
        <SectionCard icon={Radio} title="Newsletter" hint="The sign-up strip at the top of the footer.">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={siteForm.showNewsletter !== false}
              onChange={(e) => change('showNewsletter', e.target.checked)}
              className="w-4 h-4 rounded accent-[#0E7A53]"
            />
            <span className="text-sm font-medium text-[#10231A]">Show the newsletter strip</span>
          </label>
          <div>
            <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Title</label>
            <input
              type="text"
              value={siteForm.newsletterTitle || ''}
              onChange={(e) => change('newsletterTitle', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Short description</label>
            <textarea
              rows="2"
              value={siteForm.newsletterSubtitle || ''}
              onChange={(e) => change('newsletterSubtitle', e.target.value)}
              className={inputClass}
            />
          </div>
        </SectionCard>

        {/* Footer */}
        <SectionCard icon={Sliders} title="Footer & contact" hint="About text, contact details, support hours and copyright.">
          <div>
            <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Footer about text</label>
            <textarea
              rows="2"
              value={siteForm.footerAbout || ''}
              onChange={(e) => change('footerAbout', e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Contact address</label>
              <textarea
                rows="3"
                value={siteForm.contactAddress || ''}
                onChange={(e) => change('contactAddress', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Contact email</label>
                <input
                  type="email"
                  value={siteForm.contactEmail || ''}
                  onChange={(e) => change('contactEmail', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Contact phone</label>
                <input
                  type="text"
                  value={siteForm.contactPhone || ''}
                  onChange={(e) => change('contactPhone', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Board status label</label>
              <input
                type="text"
                value={siteForm.operatingHoursTitle || ''}
                onChange={(e) => change('operatingHoursTitle', e.target.value)}
                placeholder="24/7 live board"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Support hours</label>
              <textarea
                rows="2"
                value={siteForm.supportHours || ''}
                onChange={(e) => change('supportHours', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#10231A] mb-1.5">Copyright text</label>
            <input
              type="text"
              value={siteForm.copyrightText || ''}
              onChange={(e) => change('copyrightText', e.target.value)}
              className={inputClass}
            />
          </div>
        </SectionCard>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl bg-white border border-[#E5EAE6] shadow-card p-4">
          <button
            type="button"
            onClick={resetSiteConfig}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border border-[#DDE3DE] text-sm font-semibold text-[#5F6B64] hover:text-[#10231A] hover:border-[#10231A]/30 transition"
          >
            <RotateCcw className="w-4 h-4" /> Reset to defaults
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#0E7A53] text-white text-sm font-bold hover:bg-[#0B6243] transition"
          >
            <Save className="w-4 h-4" /> Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
