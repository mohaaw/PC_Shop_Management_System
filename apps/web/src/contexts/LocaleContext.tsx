import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Locale, Direction, changeLocale, initializeLocale, LOCALE_INFO } from '../i18n/config';

// ============================================================================
// TYPES
// ============================================================================

interface LocaleContextType {
  locale: Locale;
  direction: Direction;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, options?: Record<string, unknown>) => string;
  i18n: {
    language: string;
    languages: readonly string[];
    changeLanguage: (lng: string) => Promise<unknown>;
    resolvedLanguage?: string;
  };
}

// ============================================================================
// CONTEXT
// ============================================================================

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

interface LocaleProviderProps {
  children: ReactNode;
}

export function LocaleProvider({ children }: LocaleProviderProps) {
  // Load all configured namespaces in the provider so they're available to children
  const allNamespaces = ['common', 'dashboard', 'products', 'inventory', 'sales', 'customers', 'employees', 'reports', 'settings', 'pos', 'quotes', 'purchase-orders', 'suppliers', 'accounting', 'expenses', 'service-repairs', 'support-tickets', 'warranty-claims', 'trade-ins', 'layaway-plans', 'email-templates', 'barcode-generator', 'data-backup', 'audit-logs', 'user-permissions', 'commissions', 'financial-statements', 'tax-reports', 'login'];
  const { t, i18n, ready } = useTranslation(allNamespaces);
  
  // Initialize locale from localStorage (default to English)
  const [locale, setLocaleState] = useState<Locale>(() => {
    const stored = initializeLocale();
    console.log('[LocaleContext] Initial locale:', stored);
    return stored;
  });

  const [direction, setDirection] = useState<Direction>(() => {
    return LOCALE_INFO[locale].direction;
  });

  // Update locale when changed
  useEffect(() => {
    const updateLocale = async () => {
      console.log('[LocaleContext] Updating locale to:', locale);
      
      try {
        await changeLocale(locale);
        setDirection(LOCALE_INFO[locale].direction);
        
        // Update document attributes
        document.documentElement.dir = LOCALE_INFO[locale].direction;
        document.documentElement.lang = locale;
        document.body.classList.remove('ltr', 'rtl');
        document.body.classList.add(LOCALE_INFO[locale].direction);
        
        console.log('[LocaleContext] Locale updated successfully');
      } catch (error) {
        console.error('[LocaleContext] Error updating locale:', error);
      }
    };
    
    updateLocale();
  }, [locale]);

  // Set specific locale
  const setLocale = (newLocale: Locale) => {
    console.log('[LocaleContext] Setting locale:', newLocale);
    setLocaleState(newLocale);
  };

  // Toggle between English and Arabic
  const toggleLocale = () => {
    setLocaleState((prev: Locale) => {
      const newLocale: Locale = prev === 'en' ? 'ar' : 'en';
      console.log('[LocaleContext] Toggling locale:', prev, '->', newLocale);
      return newLocale;
    });
  };

  const value = {
    locale,
    direction,
    setLocale,
    toggleLocale,
    t,
    i18n,
  };

  return (
    <LocaleContext.Provider value={value}>
      {children}
    </LocaleContext.Provider>
  );
}

// ============================================================================
// HOOK
// ============================================================================

export function useLocale() {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}

// ============================================================================
// HOOK FOR TRANSLATIONS
// ============================================================================

/**
 * Hook for using translations with locale context
 * This is a convenience hook that combines useTranslation and useLocale
 */
export function useAppTranslation(namespace?: string | string[]) {
  // Default to loading all configured namespaces if none specified
  const namespaces = namespace || ['common', 'dashboard', 'products', 'inventory', 'sales', 'customers', 'employees', 'reports', 'settings', 'pos', 'quotes', 'purchase-orders', 'suppliers', 'accounting', 'expenses', 'service-repairs', 'support-tickets', 'warranty-claims', 'trade-ins', 'layaway-plans', 'email-templates', 'barcode-generator', 'data-backup', 'audit-logs', 'user-permissions', 'commissions', 'financial-statements', 'tax-reports'];
  const { t, i18n, ready } = useTranslation(namespaces);
  const { locale, direction } = useLocale();

  return {
    t,
    i18n,
    ready,
    locale,
    direction,
    isRTL: direction === 'rtl',
    isLTR: direction === 'ltr',
  };
}
