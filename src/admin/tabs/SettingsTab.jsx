import React, { useState, useEffect } from 'react';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Phone,
  MapPin,
  Clock,
  Globe,
  RotateCcw,
} from 'lucide-react';
import {
  getBusinessSettings,
  updateBusinessSettings,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_GOOGLE_MAPS_EMBED,
  resolveMapEmbedUrl,
} from '../../services/settingsService';
import { useSiteSettings } from '../../hooks/useSiteSettings';

export default function SettingsTab() {
  const { setSettingsLocal, refreshSettings } = useSiteSettings();
  const [settings, setSettings] = useState(DEFAULT_BUSINESS_SETTINGS);
  const [mapInput, setMapInput] = useState(DEFAULT_GOOGLE_MAPS_EMBED);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getBusinessSettings();
        setSettings(data);
        setMapInput(data.googleMapsEmbedUrl || DEFAULT_GOOGLE_MAPS_EMBED);
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleChange = (field, val) => {
    setSettings((prev) => ({ ...prev, [field]: val }));
  };

  const handleApplyMapPreview = () => {
    const resolved = resolveMapEmbedUrl(mapInput);
    setSettings((prev) => ({ ...prev, googleMapsEmbedUrl: resolved }));
    setMapInput(resolved);
  };

  const handleResetDefaultMap = () => {
    setMapInput(DEFAULT_GOOGLE_MAPS_EMBED);
    setSettings((prev) => ({
      ...prev,
      googleMapsEmbedUrl: DEFAULT_GOOGLE_MAPS_EMBED,
      googleMapsShareUrl: DEFAULT_BUSINESS_SETTINGS.googleMapsShareUrl,
      mapLabel: DEFAULT_BUSINESS_SETTINGS.mapLabel,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    const resolvedMap = resolveMapEmbedUrl(mapInput);
    const nextSettings = {
      ...settings,
      googleMapsEmbedUrl: resolvedMap,
    };

    try {
      await updateBusinessSettings(nextSettings);
      setSettings(nextSettings);
      setMapInput(resolvedMap);
      setSettingsLocal(nextSettings);
      await refreshSettings();
      setStatusMsg({ type: 'success', text: 'Contacts, hours & Google Map updated live on the website!' });
      setTimeout(() => setStatusMsg(null), 3500);
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Error saving settings: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-paint-muted flex items-center justify-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-paint-terracotta" />
        <span>Loading contact &amp; map settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display font-extrabold text-2xl text-paint-charcoal">
          Contacts, Opening Hours &amp; Google Map
        </h2>
        <p className="text-xs text-paint-muted mt-0.5">
          Update phone numbers, WhatsApp, email, address, shop hours, and the live embedded map shown across your website.
        </p>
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
        {/* Direct Phone Numbers, WhatsApp & Email */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-paint-border shadow-2xs space-y-4">
          <h3 className="font-display font-bold text-sm text-paint-charcoal pb-2 border-b border-paint-border flex items-center gap-2">
            <Phone className="w-4 h-4 text-paint-terracotta" />
            <span>Direct Phones, WhatsApp &amp; Email</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Primary Phone</label>
              <input
                type="text"
                value={settings.primaryPhone}
                onChange={(e) => handleChange('primaryPhone', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Secondary Phone (Optional)</label>
              <input
                type="text"
                value={settings.secondaryPhone}
                onChange={(e) => handleChange('secondaryPhone', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">WhatsApp Number (with country code)</label>
              <input
                type="text"
                value={settings.whatsappNumber || ''}
                onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                placeholder="+91 94976 22571"
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Email Address</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>
          </div>
        </div>

        {/* Address & Opening Hours */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-paint-border shadow-2xs space-y-4">
          <h3 className="font-display font-bold text-sm text-paint-charcoal pb-2 border-b border-paint-border flex items-center gap-2">
            <Clock className="w-4 h-4 text-paint-terracotta" />
            <span>Address &amp; Opening Hours</span>
          </h3>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Full Shop Address (Contact &amp; Footer)</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => handleChange('address', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Hero Card Location Line 1</label>
              <input
                type="text"
                value={settings.shortLocationLine1}
                onChange={(e) => handleChange('shortLocationLine1', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Hero Card Location Line 2</label>
              <input
                type="text"
                value={settings.shortLocationLine2}
                onChange={(e) => handleChange('shortLocationLine2', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Monday – Saturday Hours</label>
              <input
                type="text"
                value={settings.workingHoursWeekday}
                onChange={(e) => handleChange('workingHoursWeekday', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Sunday / Note</label>
              <input
                type="text"
                value={settings.workingHoursSunday}
                onChange={(e) => handleChange('workingHoursSunday', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Short Hours Pill (Contact Tile)</label>
              <input
                type="text"
                value={settings.workingHoursShort}
                onChange={(e) => handleChange('workingHoursShort', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Open Status Badge</label>
              <input
                type="text"
                value={settings.statusBadge}
                onChange={(e) => handleChange('statusBadge', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>
          </div>
        </div>

        {/* Google Maps & Live Map Preview */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-paint-border shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-paint-border">
            <h3 className="font-display font-bold text-sm text-paint-charcoal flex items-center gap-2">
              <MapPin className="w-4 h-4 text-paint-terracotta" />
              <span>Google Maps Location &amp; Live Map Embed</span>
            </h3>
            <button
              type="button"
              onClick={handleResetDefaultMap}
              className="self-start sm:self-auto text-[11px] font-bold text-paint-muted hover:text-paint-terracotta inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore D.A Traders Map</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Google Maps Directions Link (Button URL)</label>
              <input
                type="url"
                value={settings.googleMapsShareUrl}
                onChange={(e) => handleChange('googleMapsShareUrl', e.target.value)}
                placeholder="https://maps.app.goo.gl/..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Map Card Caption</label>
              <input
                type="text"
                value={settings.mapLabel}
                onChange={(e) => handleChange('mapLabel', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-paint-charcoal flex items-center justify-between gap-2">
              <span>Live Map Embed (Paste Embed URL, &lt;iframe&gt; HTML, or Coordinates like 8.4705695, 77.1588683)</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={mapInput}
                onChange={(e) => setMapInput(e.target.value)}
                placeholder="Paste Google Maps embed URL, <iframe> code, or lat, lng..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs font-mono border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
              <button
                type="button"
                onClick={handleApplyMapPreview}
                className="px-4 py-2.5 rounded-xl bg-paint-charcoal hover:bg-paint-charcoalSoft text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Update Preview</span>
              </button>
            </div>
          </div>

          {/* Live Admin Map Preview */}
          <div className="rounded-2xl border border-paint-border overflow-hidden bg-stone-100">
            <div className="w-full h-56">
              <iframe
                key={settings.googleMapsEmbedUrl}
                title="Admin Map Preview"
                src={settings.googleMapsEmbedUrl || DEFAULT_GOOGLE_MAPS_EMBED}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="px-3.5 py-2 bg-paint-surfaceAlt text-[11px] text-paint-muted flex items-center justify-between">
              <span>Live preview shown on public Contact section</span>
              <span className="font-bold text-paint-charcoal truncate max-w-[240px]">{settings.mapLabel}</span>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3 rounded-xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Contacts &amp; Map Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
