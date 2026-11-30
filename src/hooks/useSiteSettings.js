import { createContext, useContext } from 'react';
import { DEFAULT_BUSINESS_SETTINGS } from '../services/settingsService';

export const SiteSettingsContext = createContext({
  settings: DEFAULT_BUSINESS_SETTINGS,
  loading: false,
  refreshSettings: async () => {},
  setSettingsLocal: () => {},
});

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
