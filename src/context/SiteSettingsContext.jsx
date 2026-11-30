import React, { useState, useEffect, useCallback } from 'react';
import { SiteSettingsContext } from '../hooks/useSiteSettings';
import { DEFAULT_BUSINESS_SETTINGS, getBusinessSettings } from '../services/settingsService';

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_BUSINESS_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await getBusinessSettings();
      setSettings(data);
    } catch (err) {
      console.warn('[SiteSettings] Failed to load live settings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const setSettingsLocal = useCallback((nextSettings) => {
    setSettings((prev) => ({ ...prev, ...nextSettings }));
  }, []);

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        loading,
        refreshSettings,
        setSettingsLocal,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}
