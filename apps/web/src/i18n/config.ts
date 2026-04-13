import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';

// Import RTL styles
import '../styles/rtl.css';

// ============================================================================
// TYPES
// ============================================================================

export type Locale = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

// ============================================================================
// CONSTANTS
// ============================================================================

export const STORAGE_KEY = 'pcshop_locale';
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_INFO: Record<Locale, { name: string; direction: Direction; flag: string }> = {
  en: { name: 'English', direction: 'ltr', flag: '🇺🇸' },
  ar: { name: 'العربية', direction: 'rtl', flag: '🇸🇦' },
};

// ============================================================================
// I18N CONFIGURATION
// ============================================================================

// Create initPromise to track i18n initialization
export const initPromise = i18n
  // Load translations using HTTP backend
  .use(HttpBackend)
  // Detect user language
  .use(LanguageDetector)
  // Pass the i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
    // Default language
    lng: DEFAULT_LOCALE,
    
    // Fallback language
    fallbackLng: DEFAULT_LOCALE,
    
    // Supported languages
    supportedLngs: ['en', 'ar'],
    
    // Don't use localStorage for language detection (we'll handle it ourselves)
    detection: {
      order: ['navigator'],
      caches: [],
    },
    
    // Backend configuration
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    
    // Namespace configuration
    ns: ['common', 'login', 'dashboard', 'products', 'inventory', 'sales', 'customers', 'employees', 'reports', 'settings', 'pos', 'quotes', 'purchase-orders', 'suppliers', 'accounting', 'expenses', 'service-repairs', 'support-tickets', 'warranty-claims', 'trade-ins', 'layaway-plans', 'email-templates', 'barcode-generator', 'data-backup', 'audit-logs', 'user-permissions', 'commissions', 'financial-statements', 'tax-reports'],
    defaultNS: 'common',
    
    // React configuration
    react: {
      useSuspense: true, // Enable Suspense to wait for translations to load
    },
    
    // Interpolation configuration
    interpolation: {
      escapeValue: false, // React already handles escaping
    },
    
    // Plural configuration
    pluralSeparator: '_',
    
    // Context configuration
    contextSeparator: '_',
    
    // Save missing keys (development only)
    saveMissing: false,
    
    // Debug mode (disable in production)
    debug: import.meta.env.DEV,
  });

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get current locale
 */
export function getCurrentLocale(): Locale {
  return (i18n.language as Locale) || DEFAULT_LOCALE;
}

/**
 * Get current direction
 */
export function getCurrentDirection(): Direction {
  const locale = getCurrentLocale();
  return LOCALE_INFO[locale]?.direction || 'ltr';
}

/**
 * Change locale
 */
export async function changeLocale(locale: Locale): Promise<void> {
  console.log('[i18n] Changing locale to:', locale);
  
  // Save to localStorage
  try {
    localStorage.setItem(STORAGE_KEY, locale);
    console.log('[i18n] Locale saved to localStorage');
  } catch (error) {
    console.error('[i18n] Error saving locale to localStorage:', error);
  }
  
  // Change i18n language
  await i18n.changeLanguage(locale);
  
  // Update document direction
  document.documentElement.dir = LOCALE_INFO[locale].direction;
  document.documentElement.lang = locale;
  
  // Update body direction class
  document.body.classList.remove('ltr', 'rtl');
  document.body.classList.add(LOCALE_INFO[locale].direction);
  
  console.log('[i18n] Locale changed successfully');
}

/**
 * Initialize locale from localStorage
 */
export function initializeLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && (stored === 'en' || stored === 'ar')) {
      console.log('[i18n] Loaded locale from localStorage:', stored);
      return stored;
    }
  } catch (error) {
    console.error('[i18n] Error reading localStorage:', error);
  }
  
  console.log('[i18n] Using default locale:', DEFAULT_LOCALE);
  return DEFAULT_LOCALE;
}

// ============================================================================
// EXPORT
// ============================================================================

export default i18n;
