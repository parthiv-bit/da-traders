import React, { useState, useEffect } from 'react';
import {
  FileEdit,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Sparkles,
  Megaphone,
} from 'lucide-react';
import {
  getBusinessSettings,
  updateBusinessSettings,
  DEFAULT_BUSINESS_SETTINGS,
} from '../../services/settingsService';
import { useSiteSettings } from '../../hooks/useSiteSettings';

export default function SiteContentTab() {
  const { setSettingsLocal, refreshSettings } = useSiteSettings();
  const [form, setForm] = useState(DEFAULT_BUSINESS_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getBusinessSettings();
        setForm(data);
      } catch (err) {
        console.error('Failed to load site content:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleChange = (field, val) => {
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      await updateBusinessSettings(form);
      setSettingsLocal(form);
      await refreshSettings();
      setStatusMsg({ type: 'success', text: 'Website text & headings updated live!' });
      setTimeout(() => setStatusMsg(null), 3500);
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Error saving website content: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleResetCopy = () => {
    setForm((prev) => ({
      ...prev,
      shopName: DEFAULT_BUSINESS_SETTINGS.shopName,
      tagline: DEFAULT_BUSINESS_SETTINGS.tagline,
      heroBadge: DEFAULT_BUSINESS_SETTINGS.heroBadge,
      heroHeadlineLine1: DEFAULT_BUSINESS_SETTINGS.heroHeadlineLine1,
      heroHeadlineAccent: DEFAULT_BUSINESS_SETTINGS.heroHeadlineAccent,
      heroDescription: DEFAULT_BUSINESS_SETTINGS.heroDescription,
      inStoreExperience: DEFAULT_BUSINESS_SETTINGS.inStoreExperience,
      aboutHeading: DEFAULT_BUSINESS_SETTINGS.aboutHeading,
      aboutSubtitle: DEFAULT_BUSINESS_SETTINGS.aboutSubtitle,
      aboutStoryTitle: DEFAULT_BUSINESS_SETTINGS.aboutStoryTitle,
      aboutQuote: DEFAULT_BUSINESS_SETTINGS.aboutQuote,
      servicesBadge: DEFAULT_BUSINESS_SETTINGS.servicesBadge,
      servicesHeading: DEFAULT_BUSINESS_SETTINGS.servicesHeading,
      servicesSubtitle: DEFAULT_BUSINESS_SETTINGS.servicesSubtitle,
      galleryBadge: DEFAULT_BUSINESS_SETTINGS.galleryBadge,
      galleryHeading: DEFAULT_BUSINESS_SETTINGS.galleryHeading,
      gallerySubtitle: DEFAULT_BUSINESS_SETTINGS.gallerySubtitle,
      footerDescription: DEFAULT_BUSINESS_SETTINGS.footerDescription,
      announcement: '',
    }));
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-paint-muted flex items-center justify-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-paint-terracotta" />
        <span>Loading website content...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-paint-charcoal flex items-center gap-2">
            <FileEdit className="w-6 h-6 text-paint-terracotta" />
            <span>Website Content &amp; Sections</span>
          </h2>
          <p className="text-xs text-paint-muted mt-0.5">
            Customize your brand tagline, hero headlines, About Us text, Gallery headings, Footer note, and optional announcement bar.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetCopy}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-white border border-paint-border text-xs font-bold text-paint-charcoal hover:bg-paint-surfaceAlt flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Default Text</span>
        </button>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Brand & Announcement Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-paint-border shadow-2xs space-y-4">
          <h3 className="font-display font-bold text-sm text-paint-charcoal pb-2 border-b border-paint-border flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-paint-terracotta" />
            <span>Brand Identity &amp; Top Announcement</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Brand / Shop Name</label>
              <input
                type="text"
                value={form.shopName}
                onChange={(e) => handleChange('shopName', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Header / Footer Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => handleChange('tagline', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">
              Top Announcement Banner (Optional — leave blank to hide)
            </label>
            <input
              type="text"
              value={form.announcement || ''}
              onChange={(e) => handleChange('announcement', e.target.value)}
              placeholder="e.g. Festive Paint Discounts & Free Color Consultation This Week!"
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
            />
          </div>
        </div>

        {/* Hero Section */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-paint-border shadow-2xs space-y-4">
          <h3 className="font-display font-bold text-sm text-paint-charcoal pb-2 border-b border-paint-border flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-paint-terracotta" />
            <span>Hero (Top Welcome Section)</span>
          </h3>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Top Badge Label</label>
            <input
              type="text"
              value={form.heroBadge}
              onChange={(e) => handleChange('heroBadge', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Main Headline (Part 1)</label>
              <input
                type="text"
                value={form.heroHeadlineLine1}
                onChange={(e) => handleChange('heroHeadlineLine1', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Highlighted Word</label>
              <input
                type="text"
                value={form.heroHeadlineAccent}
                onChange={(e) => handleChange('heroHeadlineAccent', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Hero Welcome Description</label>
            <textarea
              rows={3}
              value={form.heroDescription}
              onChange={(e) => handleChange('heroDescription', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">In-Store Experience Card Text</label>
            <input
              type="text"
              value={form.inStoreExperience}
              onChange={(e) => handleChange('inStoreExperience', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
            />
          </div>
        </div>

        {/* About Us & Gallery & Services Headers */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-paint-border shadow-2xs space-y-5">
          <h3 className="font-display font-bold text-sm text-paint-charcoal pb-2 border-b border-paint-border">
            About Us, Services, Gallery &amp; Footer Copy
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">About Section Heading</label>
              <input
                type="text"
                value={form.aboutHeading}
                onChange={(e) => handleChange('aboutHeading', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">About Story Subheading</label>
              <input
                type="text"
                value={form.aboutStoryTitle}
                onChange={(e) => handleChange('aboutStoryTitle', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">About Section Intro</label>
            <textarea
              rows={2}
              value={form.aboutSubtitle}
              onChange={(e) => handleChange('aboutSubtitle', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Commitment Quote</label>
            <input
              type="text"
              value={form.aboutQuote}
              onChange={(e) => handleChange('aboutQuote', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-paint-border/60">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Services Heading</label>
              <input
                type="text"
                value={form.servicesHeading}
                onChange={(e) => handleChange('servicesHeading', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Gallery Heading</label>
              <input
                type="text"
                value={form.galleryHeading}
                onChange={(e) => handleChange('galleryHeading', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Gallery Subtitle</label>
            <textarea
              rows={2}
              value={form.gallerySubtitle}
              onChange={(e) => handleChange('gallerySubtitle', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Footer Business Summary</label>
            <textarea
              rows={2}
              value={form.footerDescription}
              onChange={(e) => handleChange('footerDescription', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta resize-none"
            />
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3 rounded-xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save All Website Content</span>
          </button>
        </div>
      </form>
    </div>
  );
}
