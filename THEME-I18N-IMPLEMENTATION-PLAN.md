# 🎨 Dark Mode & 🌍 Arabic i18n Implementation Plan

## PC Shop Management System - Theme & Internationalization Enhancement

**Document Version:** 1.0  
**Created:** March 12, 2026  
**Priority:** HIGH  
**Estimated Effort:** 5-7 days  

---

## 📋 TABLE OF CONTENTS

1. [Executive Summary](#executive-summary)
2. [Current State Analysis](#current-state-analysis)
3. [Implementation Architecture](#implementation-architecture)
4. [File Structure](#file-structure)
5. [Step-by-Step Implementation Plan](#step-by-step-implementation-plan)
6. [Code Specifications](#code-specifications)
7. [Testing Strategy](#testing-strategy)
8. [Risk Assessment & Mitigation](#risk-assessment--mitigation)
9. [Rollback Plan](#rollback-plan)

---

## 📊 EXECUTIVE SUMMARY

### Project Overview

This document outlines the complete implementation plan for adding:
1. **Dark Mode / Light Mode Theme System** with localStorage persistence
2. **Full Arabic Language Support (i18n)** with RTL layout support

### Requirements

| Feature | Requirement | Default |
|---------|-------------|---------|
| **Theme System** | Toggle between dark and light modes | Light mode |
| **Theme Persistence** | Store preference in localStorage | ✅ |
| **Language Support** | English and Arabic | English |
| **Language Persistence** | Store preference in localStorage | ✅ |
| **RTL Support** | Right-to-left layout for Arabic | ✅ |
| **Component Coverage** | All existing components | ✅ |

### Implementation Approach

**Non-Breaking Changes:**
- ✅ All changes are additive - no existing functionality will be removed
- ✅ Default behavior remains unchanged (light mode, English)
- ✅ Gradual rollout - can be tested incrementally
- ✅ Feature flags not required - always on but user-controlled

**Technology Stack:**
- **Theme:** Material-UI (MUI) built-in theme system
- **i18n Library:** `react-i18next` + `i18next` (industry standard)
- **RTL Support:** MUI built-in RTL directionality
- **State Management:** React Context API + localStorage

---

## 🔍 CURRENT STATE ANALYSIS

### Codebase Structure

```
apps/web/
├── src/
│   ├── components/          # 20+ React components
│   ├── pages/              # 27 page components
│   ├── hooks/              # 2 custom hooks
│   ├── services/           # API services
│   ├── store/              # Zustand stores
│   ├── utils/              # Utility functions
│   ├── types/              # TypeScript types
│   ├── styles/             # Empty (to be populated)
│   ├── App.tsx             # Main app component
│   └── main.tsx            # Entry point with theme setup
```

### Key Findings

#### ✅ Advantages
1. **MUI Already in Use:** Material-UI has excellent built-in theme and RTL support
2. **Clean Architecture:** Well-organized component structure
3. **TypeScript:** Full type safety for new code
4. **No Existing i18n:** No legacy code to refactor
5. **Centralized Theme:** Theme already created in `main.tsx`

#### ⚠️ Challenges
1. **Hardcoded Strings:** All text is hardcoded in components
2. **No Theme Context:** Theme is static in `main.tsx`
3. **No RTL Testing:** RTL layout may reveal CSS issues
4. **27 Pages to Update:** All pages need translation keys
5. **Settings Page:** Already has language selector but not functional

#### 📦 Dependencies to Add

```json
{
  "dependencies": {
    "i18next": "^23.10.0",
    "react-i18next": "^14.1.0",
    "i18next-browser-languagedetector": "^7.2.0"
  }
}
```

---

## 🏗️ IMPLEMENTATION ARCHITECTURE

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         App.tsx                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    ThemeProvider                           │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │                 I18nProvider                        │  │  │
│  │  │  ┌───────────────────────────────────────────────┐  │  │  │
│  │  │  │              Layout + Pages                   │  │  │  │
│  │  │  │   ┌─────────────┐  ┌──────────────────────┐   │  │  │  │
│  │  │  │   │ Components  │  │  Translation Hook    │   │  │  │  │
│  │  │  │   │ (themed)    │  │  useTranslation()    │   │  │  │  │
│  │  │  │   └─────────────┘  └──────────────────────┘   │  │  │  │
│  │  │  └───────────────────────────────────────────────┘  │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Theme System Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   User       │────▶│  Theme       │────▶│  localStorage │
│   Toggle     │     │  Context     │     │  Persistence  │
└──────────────┘     └──────────────┘     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │  MUI         │
                     │  Theme       │
                     │  Provider    │
                     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │  All         │
                     │  Components  │
                     └──────────────┘
```

### i18n System Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   User       │────▶│  Language    │────▶│  localStorage │
│  Selection   │     │  Context     │     │  Persistence  │
└──────────────┘     └──────────────┘     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │  i18next     │
                     │  Instance    │
                     │  (RTL/LTR)   │
                     └──────────────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
       ┌──────────────┐           ┌──────────────┐
       │  Translation │           │  Direction   │
       │  Files       │           │  (RTL/LTR)   │
       │  en.json     │           │  html dir    │
       │  ar.json     │           │  attribute   │
       └──────────────┘           └──────────────┘
```

---

## 📁 FILE STRUCTURE

### Files to CREATE

```
apps/web/
├── src/
│   ├── contexts/
│   │   ├── ThemeContext.tsx           # Theme state management
│   │   └── LocaleContext.tsx          # Language state management
│   │
│   ├── i18n/
│   │   ├── config.ts                  # i18next configuration
│   │   ├── locales/
│   │   │   ├── en/
│   │   │   │   ├── common.json        # Common translations
│   │   │   │   ├── dashboard.json     # Dashboard page
│   │   │   │   ├── pos.json           # POS page
│   │   │   │   ├── products.json      # Products page
│   │   │   │   ├── inventory.json     # Inventory page
│   │   │   │   ├── sales.json         # Sales page
│   │   │   │   ├── customers.json     # Customers page
│   │   │   │   ├── employees.json     # Employees page
│   │   │   │   ├── reports.json       # Reports page
│   │   │   │   ├── accounting.json    # Accounting page
│   │   │   │   ├── settings.json      # Settings page
│   │   │   │   ├── login.json         # Login page
│   │   │   │   └── navigation.json    # Navigation menu
│   │   │   │
│   │   │   └── ar/
│   │   │       ├── common.json        # Arabic translations
│   │   │       ├── dashboard.json
│   │   │       ├── pos.json
│   │   │       ├── products.json
│   │   │       ├── inventory.json
│   │   │       ├── sales.json
│   │   │       ├── customers.json
│   │   │       ├── employees.json
│   │   │       ├── reports.json
│   │   │       ├── accounting.json
│   │   │       ├── settings.json
│   │   │       ├── login.json
│   │   │       └── navigation.json
│   │   │
│   │   └── types.ts                   # TypeScript types for i18n
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── ThemeToggle.tsx        # Dark/Light mode toggle button
│   │   │   └── LanguageSwitcher.tsx   # Language selection dropdown
│   │   │
│   │   └── Layout.tsx                 # MODIFIED (add toggle components)
│   │
│   └── styles/
│       └── rtl.css                    # RTL-specific styles
│
└── index.html                         # MODIFIED (add dir attribute)
```

### Files to MODIFY

| File | Changes | Priority |
|------|---------|----------|
| `apps/web/src/main.tsx` | Add ThemeContext, LocaleContext, i18n config | CRITICAL |
| `apps/web/src/App.tsx` | Wrap with providers if not in main.tsx | HIGH |
| `apps/web/src/components/Layout.tsx` | Add ThemeToggle and LanguageSwitcher | HIGH |
| `apps/web/src/pages/Settings.tsx` | Connect existing language selector to context | MEDIUM |
| `apps/web/index.html` | Add `dir` attribute to html tag | CRITICAL |
| `apps/web/package.json` | Add i18n dependencies | CRITICAL |

### Files to UPDATE (Translation Keys)

**Phase 1 - Core Pages (Day 1-2):**
- [ ] `apps/web/src/pages/Login.tsx`
- [ ] `apps/web/src/pages/Dashboard.tsx`
- [ ] `apps/web/src/components/Layout.tsx`

**Phase 2 - Main Features (Day 3-4):**
- [ ] `apps/web/src/pages/POS.tsx`
- [ ] `apps/web/src/pages/Products.tsx`
- [ ] `apps/web/src/pages/Inventory.tsx`
- [ ] `apps/web/src/pages/Sales.tsx`

**Phase 3 - Secondary Pages (Day 5):**
- [ ] `apps/web/src/pages/Customers.tsx`
- [ ] `apps/web/src/pages/Employees.tsx`
- [ ] `apps/web/src/pages/Reports.tsx`
- [ ] `apps/web/src/pages/Accounting.tsx`
- [ ] `apps/web/src/pages/Settings.tsx`

**Phase 4 - Remaining Pages (Day 6):**
- [ ] All other 17 pages
- [ ] All dialog components
- [ ] All form components

---

## 📝 STEP-BY-STEP IMPLEMENTATION PLAN

### PHASE 1: Foundation Setup (Day 1)

#### Step 1.1: Install Dependencies

```bash
cd apps/web
npm install i18next react-i18next i18next-browser-languagedetector
```

**Risk:** Version conflicts  
**Mitigation:** Check compatibility with existing React version (18.2.0)

---

#### Step 1.2: Create i18n Configuration

**File:** `apps/web/src/i18n/config.ts`

```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import enCommon from './locales/en/common.json';
import enNavigation from './locales/en/navigation.json';
import enDashboard from './locales/en/dashboard.json';
import enLogin from './locales/en/login.json';
import enSettings from './locales/en/settings.json';

import arCommon from './locales/ar/common.json';
import arNavigation from './locales/ar/navigation.json';
import arDashboard from './locales/ar/dashboard.json';
import arLogin from './locales/ar/login.json';
import arSettings from './locales/ar/settings.json';

export const defaultNS = 'common';

export const resources = {
  en: {
    common: enCommon,
    navigation: enNavigation,
    dashboard: enDashboard,
    login: enLogin,
    settings: enSettings,
  },
  ar: {
    common: arCommon,
    navigation: arNavigation,
    dashboard: arDashboard,
    login: arLogin,
    settings: arSettings,
  },
};

// RTL languages
export const rtlLanguages = ['ar', 'he', 'fa', 'ur'];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    defaultNS,
    ns: ['common', 'navigation', 'dashboard', 'login', 'settings'],
    interpolation: {
      escapeValue: false, // React already escapes
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'pcshop_locale',
    },
    react: {
      useSuspense: false,
    },
  });

// Function to check if current language is RTL
export const isRTL = (lang?: string): boolean => {
  const currentLang = lang || i18n.language || 'en';
  const langCode = currentLang.split('-')[0];
  return rtlLanguages.includes(langCode);
};

// Function to set document direction
export const setDirection = (lang?: string): void => {
  const dir = isRTL(lang) ? 'rtl' : 'ltr';
  document.documentElement.setAttribute('dir', dir);
  document.documentElement.setAttribute('lang', lang || 'en');
};

// Listen for language changes
i18n.on('languageChanged', (lng) => {
  setDirection(lng);
  localStorage.setItem('pcshop_locale', lng);
});

// Set initial direction
setDirection(i18n.language);

export default i18n;
```

---

#### Step 1.3: Create TypeScript Types for i18n

**File:** `apps/web/src/i18n/types.ts`

```typescript
import { resources, defaultNS } from './config';

type Resource = typeof resources;
type En = Resource['en'];

// Create a type for all namespaces
export type AppNamespaces = keyof En;

// Type-safe translation keys
export type TranslationKey<T extends AppNamespaces = 'common'> = 
  T extends 'common' ? keyof En['common'] :
  T extends 'navigation' ? keyof En['navigation'] :
  T extends 'dashboard' ? keyof En['dashboard'] :
  T extends 'login' ? keyof En['login'] :
  T extends 'settings' ? keyof En['settings'] :
  never;

// Type for the i18n instance
export type I18nResources = typeof resources;

// Language option type
export type LanguageOption = {
  code: string;
  name: string;
  nativeName: string;
  rtl?: boolean;
};

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true },
];
```

---

#### Step 1.4: Create Theme Context

**File:** `apps/web/src/contexts/ThemeContext.tsx`

```typescript
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ThemeProvider as MUIThemeProvider, createTheme, CssBaseline } from '@mui/material/styles';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  mode: ThemeMode;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'pcshop_theme';

// Base theme configuration
const getTheme = (mode: ThemeMode) => createTheme({
  palette: {
    mode,
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#fff',
    },
    secondary: {
      main: '#dc004e',
      light: '#f50057',
      dark: '#c51162',
      contrastText: '#fff',
    },
    background: {
      default: mode === 'light' ? '#f5f5f5' : '#121212',
      paper: mode === 'light' ? '#ffffff' : '#1e1e1e',
    },
    ...(mode === 'dark' && {
      text: {
        primary: 'rgba(255, 255, 255, 0.95)',
        secondary: 'rgba(255, 255, 255, 0.7)',
      },
    }),
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 600,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: mode === 'light' 
            ? '0 2px 8px rgba(0,0,0,0.08)' 
            : '0 2px 8px rgba(0,0,0,0.3)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
        },
      },
    },
  },
});

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    // Initialize from localStorage or default to 'light'
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return 'light'; // Default to light mode
  });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    localStorage.setItem(STORAGE_KEY, newMode);
  };

  const toggleTheme = () => {
    setMode(mode === 'light' ? 'dark' : 'light');
  };

  const theme = getTheme(mode);

  // Prevent hydration mismatch
  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme, setMode }}>
      <MUIThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MUIThemeProvider>
    </ThemeContext.Provider>
  );
};

// Custom hook for using theme context
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
```

---

#### Step 1.5: Create Locale Context

**File:** `apps/web/src/contexts/LocaleContext.tsx`

```typescript
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { isRTL, setDirection } from '../i18n/config';
import { SUPPORTED_LANGUAGES, LanguageOption } from '../i18n/types';

interface LocaleContextType {
  language: string;
  setLanguage: (lang: string) => void;
  isRTL: boolean;
  toggleRTL: () => void;
  languages: LanguageOption[];
  t: (key: string, options?: any) => string;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

const STORAGE_KEY = 'pcshop_locale';

interface LocaleProviderProps {
  children: ReactNode;
}

export const LocaleProvider: React.FC<LocaleProviderProps> = ({ children }) => {
  const { i18n, t } = useTranslation();
  
  const [language, setLanguageState] = useState<string>(() => {
    // Initialize from localStorage or default to 'en'
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED_LANGUAGES.some(lang => lang.code === stored)) {
      return stored;
    }
    return 'en'; // Default to English
  });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Set initial language
    if (i18n.language !== language) {
      i18n.changeLanguage(language);
      setDirection(language);
    }
  }, []);

  useEffect(() => {
    if (mounted && i18n.language !== language) {
      i18n.changeLanguage(language);
      setDirection(language);
    }
  }, [language, mounted, i18n]);

  const setLanguage = (newLang: string) => {
    setLanguageState(newLang);
    localStorage.setItem(STORAGE_KEY, newLang);
  };

  const toggleRTL = () => {
    const newLang = isRTL(language) ? 'en' : 'ar';
    setLanguage(newLang);
  };

  const value: LocaleContextType = {
    language,
    setLanguage,
    isRTL: isRTL(language),
    toggleRTL,
    languages: SUPPORTED_LANGUAGES,
    t,
  };

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <LocaleContext.Provider value={value}>
      {children}
    </LocaleContext.Provider>
  );
};

// Custom hook for using locale context
export const useLocale = (): LocaleContextType => {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
};

export default LocaleContext;
```

---

#### Step 1.6: Create Translation Files

**File:** `apps/web/src/i18n/locales/en/common.json`

```json
{
  "loading": "Loading...",
  "error": "Error",
  "success": "Success",
  "cancel": "Cancel",
  "save": "Save",
  "delete": "Delete",
  "edit": "Edit",
  "add": "Add",
  "search": "Search",
  "filter": "Filter",
  "export": "Export",
  "import": "Import",
  "refresh": "Refresh",
  "close": "Close",
  "confirm": "Confirm",
  "yes": "Yes",
  "no": "No",
  "ok": "OK",
  "back": "Back",
  "next": "Next",
  "previous": "Previous",
  "submit": "Submit",
  "reset": "Reset",
  "clear": "Clear",
  "apply": "Apply",
  "actions": "Actions",
  "status": "Status",
  "date": "Date",
  "time": "Time",
  "description": "Description",
  "notes": "Notes",
  "total": "Total",
  "subtotal": "Subtotal",
  "tax": "Tax",
  "discount": "Discount",
  "price": "Price",
  "quantity": "Quantity",
  "amount": "Amount",
  "currency": "USD",
  "noData": "No data available",
  "noResults": "No results found",
  "showing": "Showing",
  "of": "of",
  "entries": "entries",
  "perPage": "per page",
  "selected": "selected",
  "all": "All",
  "active": "Active",
  "inactive": "Inactive",
  "enabled": "Enabled",
  "disabled": "Disabled",
  "pending": "Pending",
  "completed": "Completed",
  "failed": "Failed",
  "draft": "Draft",
  "published": "Published",
  "archived": "Archived",
  "required": "Required",
  "optional": "Optional",
  "validation": {
    "required": "This field is required",
    "invalidEmail": "Please enter a valid email address",
    "minLength": "Must be at least {{min}} characters",
    "maxLength": "Must be no more than {{max}} characters",
    "minValue": "Must be at least {{min}}",
    "maxValue": "Must be no more than {{max}}",
    "pattern": "Invalid format",
    "duplicate": "This value already exists"
  },
  "notifications": {
    "success": "Operation completed successfully",
    "error": "An error occurred",
    "warning": "Warning",
    "info": "Information",
    "confirmDelete": "Are you sure you want to delete this item?",
    "confirmAction": "Are you sure you want to proceed?"
  }
}
```

**File:** `apps/web/src/i18n/locales/ar/common.json`

```json
{
  "loading": "جاري التحميل...",
  "error": "خطأ",
  "success": "نجاح",
  "cancel": "إلغاء",
  "save": "حفظ",
  "delete": "حذف",
  "edit": "تعديل",
  "add": "إضافة",
  "search": "بحث",
  "filter": "تصفية",
  "export": "تصدير",
  "import": "استيراد",
  "refresh": "تحديث",
  "close": "إغلاق",
  "confirm": "تأكيد",
  "yes": "نعم",
  "no": "لا",
  "ok": "موافق",
  "back": "رجوع",
  "next": "التالي",
  "previous": "السابق",
  "submit": "إرسال",
  "reset": "إعادة تعيين",
  "clear": "مسح",
  "apply": "تطبيق",
  "actions": "إجراءات",
  "status": "الحالة",
  "date": "التاريخ",
  "time": "الوقت",
  "description": "الوصف",
  "notes": "ملاحظات",
  "total": "الإجمالي",
  "subtotal": "المجموع الجزئي",
  "tax": "الضريبة",
  "discount": "الخصم",
  "price": "السعر",
  "quantity": "الكمية",
  "amount": "المبلغ",
  "currency": "ريال",
  "noData": "لا توجد بيانات",
  "noResults": "لا توجد نتائج",
  "showing": "عرض",
  "of": "من",
  "entries": "إدخالات",
  "perPage": "لكل صفحة",
  "selected": "محدد",
  "all": "الكل",
  "active": "نشط",
  "inactive": "غير نشط",
  "enabled": "مُمكّن",
  "disabled": "مُعطّل",
  "pending": "قيد الانتظار",
  "completed": "مكتمل",
  "failed": "فشل",
  "draft": "مسودة",
  "published": "منشور",
  "archived": "مؤرشف",
  "required": "مطلوب",
  "optional": "اختياري",
  "validation": {
    "required": "هذا الحقل مطلوب",
    "invalidEmail": "يرجى إدخال بريد إلكتروني صحيح",
    "minLength": "يجب أن يكون {{min}} أحرف على الأقل",
    "maxLength": "يجب ألا يتجاوز {{max}} حرف",
    "minValue": "يجب أن يكون {{min}} على الأقل",
    "maxValue": "يجب ألا يتجاوز {{max}}",
    "pattern": "تنسيق غير صحيح",
    "duplicate": "هذه القيمة موجودة بالفعل"
  },
  "notifications": {
    "success": "تمت العملية بنجاح",
    "error": "حدث خطأ",
    "warning": "تحذير",
    "info": "معلومات",
    "confirmDelete": "هل أنت متأكد من حذف هذا العنصر؟",
    "confirmAction": "هل أنت متأكد من المتابعة؟"
  }
}
```

**File:** `apps/web/src/i18n/locales/en/navigation.json`

```json
{
  "dashboard": "Dashboard",
  "pos": "Point of Sale",
  "products": "Products",
  "inventory": "Inventory",
  "sales": "Sales",
  "customers": "Customers",
  "employees": "Employees",
  "reports": "Reports",
  "accounting": "Accounting",
  "settings": "Settings",
  "logout": "Logout",
  "profile": "Profile",
  "accountSettings": "Account Settings",
  "notifications": "Notifications",
  "markAllRead": "Mark all as read",
  "viewAll": "View all"
}
```

**File:** `apps/web/src/i18n/locales/ar/navigation.json`

```json
{
  "dashboard": "لوحة التحكم",
  "pos": "نقطة البيع",
  "products": "المنتجات",
  "inventory": "المخزون",
  "sales": "المبيعات",
  "customers": "العملاء",
  "employees": "الموظفين",
  "reports": "التقارير",
  "accounting": "المحاسبة",
  "settings": "الإعدادات",
  "logout": "تسجيل خروج",
  "profile": "الملف الشخصي",
  "accountSettings": "إعدادات الحساب",
  "notifications": "الإشعارات",
  "markAllRead": "تحديد الكل كمقروء",
  "viewAll": "عرض الكل"
}
```

**File:** `apps/web/src/i18n/locales/en/login.json`

```json
{
  "title": "PC Shop Manager",
  "subtitle": "Sign in to your account",
  "email": "Email Address",
  "password": "Password",
  "rememberMe": "Remember me",
  "forgotPassword": "Forgot password?",
  "signIn": "Sign In",
  "signingIn": "Signing in...",
  "loginError": "Login failed. Please check your credentials.",
  "noAccount": "Don't have an account?",
  "contactAdmin": "Contact your administrator",
  "validation": {
    "emailRequired": "Email is required",
    "passwordRequired": "Password is required",
    "passwordMinLength": "Password must be at least 6 characters"
  }
}
```

**File:** `apps/web/src/i18n/locales/ar/login.json`

```json
{
  "title": "مدير متجر الكمبيوتر",
  "subtitle": "تسجيل الدخول إلى حسابك",
  "email": "البريد الإلكتروني",
  "password": "كلمة المرور",
  "rememberMe": "تذكرني",
  "forgotPassword": "نسيت كلمة المرور؟",
  "signIn": "تسجيل الدخول",
  "signingIn": "جاري تسجيل الدخول...",
  "loginError": "فشل تسجيل الدخول. يرجى التحقق من بيانات الاعتماد.",
  "noAccount": "ليس لديك حساب؟",
  "contactAdmin": "اتصل بمسؤول النظام",
  "validation": {
    "emailRequired": "البريد الإلكتروني مطلوب",
    "passwordRequired": "كلمة المرور مطلوبة",
    "passwordMinLength": "يجب أن تكون كلمة المرور 6 أحرف على الأقل"
  }
}
```

**File:** `apps/web/src/i18n/locales/en/dashboard.json`

```json
{
  "title": "Dashboard",
  "welcome": "Welcome back",
  "lastUpdated": "Last updated",
  "refresh": "Refresh Data",
  "stats": {
    "totalSales": "Total Sales",
    "todaySales": "Today's Sales",
    "totalOrders": "Total Orders",
    "pendingOrders": "Pending Orders",
    "totalCustomers": "Total Customers",
    "newCustomers": "New Customers",
    "totalProducts": "Total Products",
    "lowStock": "Low Stock Items"
  },
  "revenue": {
    "title": "Revenue Overview",
    "today": "Today",
    "yesterday": "Yesterday",
    "thisWeek": "This Week",
    "lastWeek": "Last Week",
    "thisMonth": "This Month",
    "lastMonth": "Last Month",
    "growth": "Growth"
  },
  "topProducts": {
    "title": "Top Selling Products",
    "product": "Product",
    "sales": "Sales",
    "revenue": "Revenue",
    "stock": "Stock"
  },
  "recentSales": {
    "title": "Recent Sales",
    "viewAll": "View All Sales",
    "invoice": "Invoice",
    "customer": "Customer",
    "amount": "Amount",
    "status": "Status",
    "date": "Date"
  },
  "quickActions": {
    "title": "Quick Actions",
    "newSale": "New Sale",
    "addProduct": "Add Product",
    "addCustomer": "Add Customer",
    "newOrder": "New Order"
  }
}
```

**File:** `apps/web/src/i18n/locales/ar/dashboard.json`

```json
{
  "title": "لوحة التحكم",
  "welcome": "مرحباً بعودتك",
  "lastUpdated": "آخر تحديث",
  "refresh": "تحديث البيانات",
  "stats": {
    "totalSales": "إجمالي المبيعات",
    "todaySales": "مبيعات اليوم",
    "totalOrders": "إجمالي الطلبات",
    "pendingOrders": "الطلبات المعلقة",
    "totalCustomers": "إجمالي العملاء",
    "newCustomers": "عملاء جدد",
    "totalProducts": "إجمالي المنتجات",
    "lowStock": "عناصر مخزون منخفض"
  },
  "revenue": {
    "title": "نظرة عامة على الإيرادات",
    "today": "اليوم",
    "yesterday": "أمس",
    "thisWeek": "هذا الأسبوع",
    "lastWeek": "الأسبوع الماضي",
    "thisMonth": "هذا الشهر",
    "lastMonth": "الشهر الماضي",
    "growth": "النمو"
  },
  "topProducts": {
    "title": "أكثر المنتجات مبيعاً",
    "product": "المنتج",
    "sales": "المبيعات",
    "revenue": "الإيرادات",
    "stock": "المخزون"
  },
  "recentSales": {
    "title": "المبيعات الأخيرة",
    "viewAll": "عرض كل المبيعات",
    "invoice": "فاتورة",
    "customer": "العميل",
    "amount": "المبلغ",
    "status": "الحالة",
    "date": "التاريخ"
  },
  "quickActions": {
    "title": "إجراءات سريعة",
    "newSale": "بيع جديد",
    "addProduct": "إضافة منتج",
    "addCustomer": "إضافة عميل",
    "newOrder": "طلب جديد"
  }
}
```

**File:** `apps/web/src/i18n/locales/en/settings.json`

```json
{
  "title": "Settings",
  "save": "Save Settings",
  "saved": "Settings saved successfully",
  "saveError": "Failed to save settings",
  "tabs": {
    "general": "General",
    "pos": "POS",
    "inventory": "Inventory",
    "sales": "Sales",
    "accounting": "Accounting",
    "notifications": "Notifications",
    "system": "System"
  },
  "general": {
    "title": "General Settings",
    "subtitle": "Configure your store information and basic preferences",
    "storeName": "Store Name",
    "address": "Address",
    "phone": "Phone Number",
    "email": "Email",
    "taxId": "Tax ID / VAT Number",
    "currency": "Currency",
    "timezone": "Timezone",
    "language": "Language",
    "dateFormat": "Date Format",
    "logoUrl": "Logo URL"
  },
  "appearance": {
    "title": "Appearance",
    "theme": "Theme",
    "themeLight": "Light",
    "themeDark": "Dark",
    "themeSystem": "System Default",
    "language": "Language",
    "direction": "Text Direction",
    "directionLTR": "Left to Right",
    "directionRTL": "Right to Left"
  }
}
```

**File:** `apps/web/src/i18n/locales/ar/settings.json`

```json
{
  "title": "الإعدادات",
  "save": "حفظ الإعدادات",
  "saved": "تم حفظ الإعدادات بنجاح",
  "saveError": "فشل حفظ الإعدادات",
  "tabs": {
    "general": "عام",
    "pos": "نقطة البيع",
    "inventory": "المخزون",
    "sales": "المبيعات",
    "accounting": "المحاسبة",
    "notifications": "الإشعارات",
    "system": "النظام"
  },
  "general": {
    "title": "الإعدادات العامة",
    "subtitle": "تكوين معلومات متجرك والتفضيلات الأساسية",
    "storeName": "اسم المتجر",
    "address": "العنوان",
    "phone": "رقم الهاتف",
    "email": "البريد الإلكتروني",
    "taxId": "الرقم الضريبي / رقم ضريبة القيمة المضافة",
    "currency": "العملة",
    "timezone": "المنطقة الزمنية",
    "language": "اللغة",
    "dateFormat": "تنسيق التاريخ",
    "logoUrl": "رابط الشعار"
  },
  "appearance": {
    "title": "المظهر",
    "theme": "السمة",
    "themeLight": "فاتح",
    "themeDark": "داكن",
    "themeSystem": "افتراضي النظام",
    "language": "اللغة",
    "direction": "اتجاه النص",
    "directionLTR": "من اليسار إلى اليمين",
    "directionRTL": "من اليمين إلى اليسار"
  }
}
```

---

### PHASE 2: Core Components (Day 2)

#### Step 2.1: Create Theme Toggle Component

**File:** `apps/web/src/components/common/ThemeToggle.tsx`

```typescript
import React from 'react';
import { IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { Brightness4, Brightness7, Settings } from '@mui/icons-material';
import { useTheme } from '../../contexts/ThemeContext';

interface ThemeToggleProps {
  color?: 'inherit' | 'default' | 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
}

/**
 * ThemeToggle - Button to switch between light and dark modes
 * 
 * Features:
 * - Icon changes based on current theme
 * - Tooltip shows current theme
 * - Smooth transition animation
 * - Accessible with keyboard navigation
 */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({ 
  color = 'inherit', 
  size = 'medium' 
}) => {
  const { mode, toggleTheme } = useTheme();
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');

  const handleToggle = () => {
    toggleTheme();
  };

  return (
    <Tooltip 
      title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
      arrow
    >
      <IconButton
        onClick={handleToggle}
        color={color}
        size={size}
        aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
        sx={{
          transition: 'transform 0.2s ease-in-out',
          '&:hover': {
            transform: 'rotate(15deg)',
          },
        }}
      >
        {mode === 'light' ? <Brightness4 /> : <Brightness7 />}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;
```

---

#### Step 2.2: Create Language Switcher Component

**File:** `apps/web/src/components/common/LanguageSwitcher.tsx`

```typescript
import React, { useState } from 'react';
import { 
  IconButton, 
  Menu, 
  MenuItem, 
  Tooltip, 
  ListItemIcon, 
  ListItemText,
  Divider,
  Chip
} from '@mui/material';
import { Language, Check, Translate } from '@mui/icons-material';
import { useLocale } from '../../contexts/LocaleContext';
import { LanguageOption } from '../../i18n/types';

interface LanguageSwitcherProps {
  color?: 'inherit' | 'default' | 'primary' | 'secondary';
  size?: 'small' | 'medium' | 'large';
  showNativeName?: boolean;
}

/**
 * LanguageSwitcher - Dropdown to select application language
 * 
 * Features:
 * - Shows all supported languages
 * - Current language marked with checkmark
 * - RTL indicator for Arabic
 * - Smooth transition on language change
 * - Accessible with keyboard navigation
 */
export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  color = 'inherit',
  size = 'medium',
  showNativeName = true,
}) => {
  const { language, setLanguage, languages } = useLocale();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLanguageChange = (langCode: string) => {
    setLanguage(langCode);
    handleClose();
  };

  return (
    <>
      <Tooltip title="Change language" arrow>
        <IconButton
          onClick={handleClick}
          color={color}
          size={size}
          aria-label="Change language"
          aria-controls={open ? 'language-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
        >
          <Language />
        </IconButton>
      </Tooltip>

      <Menu
        id="language-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'language-button',
        }}
        PaperProps={{
          sx: {
            minWidth: 200,
          },
        }}
      >
        {languages.map((lang) => (
          <MenuItem
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            selected={language === lang.code}
            sx={{
              py: 1.5,
            }}
          >
            <ListItemIcon>
              {language === lang.code ? (
                <Check color="primary" />
              ) : (
                <Translate color="action" />
              )}
            </ListItemIcon>
            <ListItemText
              primary={showNativeName ? lang.nativeName : lang.name}
              secondary={lang.rtl ? 'RTL' : 'LTR'}
              primaryTypographyProps={{
                dir: lang.rtl ? 'rtl' : 'ltr',
              }}
            />
            {language === lang.code && (
              <Chip
                label="Active"
                size="small"
                color="primary"
                variant="outlined"
                sx={{ ml: 1 }}
              />
            )}
          </MenuItem>
        ))}

        <Divider />

        <MenuItem
          disabled
          sx={{
            fontSize: '0.75rem',
            color: 'text.secondary',
            py: 1,
          }}
        >
          More languages coming soon
        </MenuItem>
      </Menu>
    </>
  );
};

export default LanguageSwitcher;
```

---

#### Step 2.3: Update Layout Component

**File:** `apps/web/src/components/Layout.tsx`

Modify to add theme toggle and language switcher:

```typescript
// Add these imports at the top
import { ThemeToggle } from './common/ThemeToggle';
import { LanguageSwitcher } from './common/LanguageSwitcher';
import { useLocale } from '../contexts/LocaleContext';

// ... existing code ...

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { language, isRTL } = useLocale(); // Add this

  // ... existing handlers ...

  return (
    <Box sx={{ display: 'flex' }} dir={isRTL ? 'rtl' : 'ltr'}> {/* Add dir attribute */}
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {menuItems.find((item) => item.path === location.pathname)?.text || 'Dashboard'}
          </Typography>
          
          {/* Add Theme Toggle */}
          <ThemeToggle color="inherit" size="medium" />
          
          {/* Add Language Switcher */}
          <LanguageSwitcher color="inherit" size="medium" />
          
          <IconButton color="inherit">
            <Badge badgeContent={3} color="error">
              <Notifications />
            </Badge>
          </IconButton>
          <IconButton color="inherit" onClick={handleMenuOpen}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
              <AccountCircle />
            </Avatar>
          </IconButton>
          
          {/* ... rest of existing code ... */}
        </Toolbar>
      </AppBar>

      {/* ... rest of existing code ... */}
    </Box>
  );
}
```

---

#### Step 2.4: Update main.tsx

**File:** `apps/web/src/main.tsx`

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from './contexts/ThemeContext';
import { LocaleProvider } from './contexts/LocaleContext';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import GlobalErrorFallback from './components/GlobalErrorFallback';
import { isDebugMode, debugLog } from './utils/debugMode';

// Import i18n configuration (must be imported before rendering)
import './i18n/config';

// ... existing logging code ...

// ============================================
// QUERY CLIENT SETUP WITH LOGGING
// ============================================
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      throwOnError: false,
    },
  },
});

console.log('[main.tsx] QueryClient initialized');

// ============================================
// ROOT ELEMENT CHECK
// ============================================
const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error('[main.tsx] CRITICAL: Root element not found!');
  throw new Error('Root element not found. Check index.html');
}
console.log('[main.tsx] Root element found');

// ============================================
// RENDER WITH PROVIDERS
// ============================================
console.log('[main.tsx] Wrapping app with providers...');

try {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ErrorBoundary fallback={<GlobalErrorFallback />}>
        <BrowserRouter>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider>
              <LocaleProvider>
                <App />
              </LocaleProvider>
            </ThemeProvider>
          </QueryClientProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </React.StrictMode>,
  );

  console.log('[main.tsx] App rendered successfully');
  console.log('[main.tsx] ========================================');
} catch (error) {
  console.error('[main.tsx] CRITICAL: Failed to render app!');
  console.error('[main.tsx] Error:', error);
  throw error;
}
```

**Key Changes:**
- Removed inline `ThemeProvider` and `createTheme` (now in ThemeContext)
- Removed inline `CssBaseline` (now in ThemeContext)
- Added `ThemeProvider` wrapper
- Added `LocaleProvider` wrapper
- Imported i18n config

---

#### Step 2.5: Update index.html

**File:** `apps/web/index.html`

```html
<!DOCTYPE html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PC Shop Manager</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Changes:**
- Added `dir="ltr"` attribute (will be updated dynamically by JS)

---

### PHASE 3: RTL CSS Support (Day 3)

#### Step 3.1: Create RTL Styles

**File:** `apps/web/src/styles/rtl.css`

```css
/* RTL-Specific Styles */
/* These styles override LTR defaults when direction is RTL */

/* Document-level RTL */
[dir="rtl"] {
  text-align: right;
}

[dir="rtl"] body {
  direction: rtl;
}

/* Fix flexbox layouts */
[dir="rtl"] .flex-row {
  flex-direction: row-reverse;
}

/* Fix margins and paddings */
[dir="rtl"] .ml-auto {
  margin-left: 0 !important;
  margin-right: auto !important;
}

[dir="rtl"] .mr-auto {
  margin-right: 0 !important;
  margin-left: auto !important;
}

/* Fix icons that need flipping */
[dir="rtl"] .flip-rtl {
  transform: scaleX(-1);
}

/* Fix floating elements */
[dir="rtl"] .float-left {
  float: right !important;
}

[dir="rtl"] .float-right {
  float: left !important;
}

/* Fix text alignment */
[dir="rtl"] .text-left {
  text-align: right !important;
}

[dir="rtl"] .text-right {
  text-align: left !important;
}

/* Fix border radius for asymmetric components */
[dir="rtl"] .rounded-left {
  border-radius: 0 8px 8px 0 !important;
}

[dir="rtl"] .rounded-right {
  border-radius: 8px 0 0 8px !important;
}

/* Fix absolute positioning */
[dir="rtl"] .left-0 {
  left: auto !important;
  right: 0 !important;
}

[dir="rtl"] .right-0 {
  right: auto !important;
  left: 0 !important;
}

/* Fix lists */
[dir="rtl"] ul,
[dir="rtl"] ol {
  padding-right: 24px;
  padding-left: 0;
}

/* Fix tables */
[dir="rtl"] table {
  direction: rtl;
}

/* Fix form elements */
[dir="rtl"] input[type="text"],
[dir="rtl"] input[type="email"],
[dir="rtl"] input[type="password"],
[dir="rtl"] textarea {
  text-align: right;
}

/* Fix numbers in RTL (optional - keep numbers LTR) */
[dir="rtl"] .numeric {
  direction: ltr;
  unicode-bidi: embed;
}

/* Fix charts and graphs */
[dir="rtl"] .recharts-wrapper {
  direction: ltr;
}

/* Fix scrollbars */
[dir="rtl"] ::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

/* Fix tooltips */
[dir="rtl"] .MuiTooltip-tooltip {
  text-align: right;
}

/* Fix dialogs */
[dir="rtl"] .MuiDialog-paper {
  direction: rtl;
  text-align: right;
}

/* Fix menus */
[dir="rtl"] .MuiMenu-paper {
  direction: rtl;
  text-align: right;
}

/* Fix notifications */
[dir="rtl"] .MuiSnackbarContent-message {
  text-align: right;
}

/* Fix data grid */
[dir="rtl"] .MuiDataGrid-root {
  direction: rtl;
}

/* Fix tree views */
[dir="rtl"] .MuiTreeItem-root {
  direction: rtl;
}

/* Fix breadcrumbs */
[dir="rtl"] .MuiBreadcrumbs-root {
  direction: rtl;
}

[dir="rtl"] .MuiBreadcrumbs-separator {
  margin: 0 8px;
}

/* Fix pagination */
[dir="rtl"] .MuiPagination-root {
  direction: ltr; /* Keep pagination LTR for better UX */
}

/* Fix tabs */
[dir="rtl"] .MuiTabs-root {
  direction: rtl;
}

/* Fix stepper */
[dir="rtl"] .MuiStepper-root {
  direction: rtl;
}

/* Fix mobile drawer */
[dir="rtl"] .MuiDrawer-paperAnchorLeft {
  left: auto;
  right: 0;
}

[dir="rtl"] .MuiDrawer-paperAnchorRight {
  right: auto;
  left: 0;
}

/* Fix icons that should not be flipped */
[dir="rtl"] .no-flip-rtl {
  transform: none !important;
}

/* Fix arrows */
[dir="rtl"] .arrow-right {
  transform: rotate(180deg);
}

[dir="rtl"] .arrow-left {
  transform: rotate(180deg);
}

/* Fix chevrons */
[dir="rtl"] .chevron-right {
  transform: rotate(180deg);
}

[dir="rtl"] .chevron-left {
  transform: rotate(180deg);
}
```

---

#### Step 3.2: Import RTL Styles in main.tsx

Add to `apps/web/src/main.tsx`:

```typescript
// Import RTL styles
import './styles/rtl.css';
```

---

### PHASE 4: Component Translation (Days 3-6)

#### Step 4.1: Update Login Page

**File:** `apps/web/src/pages/Login.tsx`

```typescript
import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next'; // Add this
import {
  Container,
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  Link,
} from '@mui/material';
import { LockOutlined, Visibility, VisibilityOff } from '@mui/icons-material';
import { authService } from '../services/authService';

export default function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation('login'); // Add this
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState<{ email?: string; password?: string }>({});

  const loginMutation = useMutation({
    mutationFn: (credentials: { email: string; password: string; rememberMe: boolean }) =>
      authService.login(credentials),
    onSuccess: () => {
      navigate('/');
    },
    onError: (err: any) => {
      setError(t('loginError')); // Updated
    },
  });

  const validateForm = (): boolean => {
    const errors: { email?: string; password?: string } = {};

    if (!email) {
      errors.email = t('validation.emailRequired'); // Updated
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = t('validation.invalidEmail'); // Updated
    }

    if (!password) {
      errors.password = t('validation.passwordRequired'); // Updated
    } else if (password.length < 6) {
      errors.password = t('validation.passwordMinLength'); // Updated
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setValidationErrors({});

    if (!validateForm()) {
      return;
    }

    loginMutation.mutate({ email, password, rememberMe });
  };

  // ... rest of existing code with updated labels ...

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <LockOutlined sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
          <Typography component="h1" variant="h4" sx={{ mb: 1 }}>
            {t('title')} {/* Updated */}
          </Typography>
          <Typography component="h2" variant="h6" color="text.secondary" sx={{ mb: 3 }}>
            {t('subtitle')} {/* Updated */}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3, width: '100%' }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label={t('email')} {/* Updated */}
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={handleEmailChange}
              error={!!validationErrors.email}
              helperText={validationErrors.email}
              disabled={loginMutation.isPending}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label={t('password')} {/* Updated */}
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={handlePasswordChange}
              error={!!validationErrors.password}
              helperText={validationErrors.password}
              disabled={loginMutation.isPending}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  value="remember"
                  color="primary"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loginMutation.isPending}
                />
              }
              label={t('rememberMe')} {/* Updated */}
              sx={{ mt: 2 }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 3, mb: 2 }}
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? t('signingIn') : t('signIn')} {/* Updated */}
              {loginMutation.isPending && (
                <CircularProgress size={24} sx={{ ml: 1, color: 'inherit' }} />
              )}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
}
```

---

#### Step 4.2: Update Dashboard Page

Similar pattern - replace all hardcoded strings with `t()` calls.

---

#### Step 4.3: Update Settings Page

Add appearance section with theme and language controls:

```typescript
// In Settings.tsx, add new section
function AppearanceSettings() {
  const { mode, toggleTheme, setMode } = useTheme();
  const { language, setLanguage, languages, isRTL } = useLocale();
  const { t } = useTranslation('settings');

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('appearance.title')}
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            {t('appearance.theme')}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant={mode === 'light' ? 'contained' : 'outlined'}
              onClick={() => setMode('light')}
              startIcon={<Brightness7 />}
            >
              {t('appearance.themeLight')}
            </Button>
            <Button
              variant={mode === 'dark' ? 'contained' : 'outlined'}
              onClick={() => setMode('dark')}
              startIcon={<Brightness4 />}
            >
              {t('appearance.themeDark')}
            </Button>
          </Box>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            {t('appearance.language')}
          </Typography>
          <FormControl fullWidth>
            <Select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              sx={{ minWidth: 200 }}
            >
              {languages.map((lang) => (
                <MenuItem key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.code.toUpperCase()})
                  {lang.rtl && ' - RTL'}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    </Box>
  );
}
```

---

## 🧪 TESTING STRATEGY

### Unit Testing

**Test Files to Create:**

```
apps/web/
└── src/
    ├── contexts/
    │   ├── ThemeContext.test.tsx
    │   └── LocaleContext.test.tsx
    ├── components/
    │   └── common/
    │       ├── ThemeToggle.test.tsx
    │       └── LanguageSwitcher.test.tsx
    └── i18n/
        └── config.test.ts
```

**Test Cases:**

```typescript
// ThemeContext.test.tsx
describe('ThemeContext', () => {
  it('should default to light mode', () => {
    // Test default theme
  });

  it('should toggle between light and dark', () => {
    // Test toggle functionality
  });

  it('should persist theme to localStorage', () => {
    // Test persistence
  });

  it('should load theme from localStorage', () => {
    // Test loading saved theme
  });
});

// LocaleContext.test.tsx
describe('LocaleContext', () => {
  it('should default to English', () => {
    // Test default language
  });

  it('should switch to Arabic', () => {
    // Test language switching
  });

  it('should set RTL direction for Arabic', () => {
    // Test RTL direction
  });

  it('should persist language to localStorage', () => {
    // Test persistence
  });
});
```

### Integration Testing

**Manual Testing Checklist:**

#### Theme System
- [ ] Default theme is light mode
- [ ] Toggle switches to dark mode
- [ ] Toggle switches back to light mode
- [ ] Theme persists after page refresh
- [ ] Theme persists after browser restart
- [ ] All components render correctly in light mode
- [ ] All components render correctly in dark mode
- [ ] No visual glitches during theme transition
- [ ] Icons update correctly (sun/moon)

#### Language System
- [ ] Default language is English
- [ ] Can switch to Arabic
- [ ] Can switch back to English
- [ ] Language persists after page refresh
- [ ] Language persists after browser restart
- [ ] All text is translated in English
- [ ] All text is translated in Arabic
- [ ] RTL layout works correctly for Arabic
- [ ] LTR layout works correctly for English
- [ ] Forms work in both directions
- [ ] Tables display correctly in RTL
- [ ] Menus and dropdowns work in RTL
- [ ] Icons are flipped correctly in RTL
- [ ] Numbers display correctly

#### Combined Testing
- [ ] Dark mode + English works
- [ ] Dark mode + Arabic works
- [ ] Light mode + English works
- [ ] Light mode + Arabic works
- [ ] All 4 combinations persist correctly

### Browser Testing

Test on:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### Responsive Testing

Test on:
- Desktop (1920x1080)
- Laptop (1366x768)
- Tablet (768x1024)
- Mobile (375x667)

---

## ⚠️ RISK ASSESSMENT & MITIGATION

### High-Risk Areas

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| **RTL Layout Issues** | High | Medium | Test each component individually, use MUI's built-in RTL support |
| **Performance Degradation** | Medium | Low | Lazy load translation files, use memoization |
| **localStorage Conflicts** | Medium | Low | Use unique keys, add error handling |
| **Missing Translations** | Medium | High | Start with core pages, add fallback values |
| **Breaking Existing Features** | High | Low | Thorough testing, gradual rollout |
| **Type Safety Issues** | Low | Medium | Use TypeScript types for translation keys |

### Mitigation Strategies

1. **Gradual Rollout:**
   - Start with Login page (isolated)
   - Move to Layout (affects all pages)
   - Update Dashboard (most complex page)
   - Continue with other pages

2. **Feature Flags (if needed):**
   ```typescript
   const ENABLE_I18N = import.meta.env.VITE_ENABLE_I18N === 'true';
   const ENABLE_THEME = import.meta.env.VITE_ENABLE_THEME === 'true';
   ```

3. **Fallback Values:**
   ```typescript
   const t = (key: string, fallback?: string) => {
     return translation[key] || fallback || key;
   };
   ```

4. **Error Boundaries:**
   - Already in place
   - Will catch any i18n errors

---

## 🔄 ROLLBACK PLAN

If issues arise:

### Immediate Rollback (5 minutes)

1. **Comment out providers in main.tsx:**
```typescript
// Temporarily disable new providers
<App />
// <LocaleProvider>
//   <ThemeProvider>
//     <App />
//   </ThemeProvider>
// </LocaleProvider>
```

2. **Restore original theme in main.tsx**

3. **Deploy fix**

### Partial Rollback

If only i18n has issues:
```typescript
// Keep ThemeProvider, remove LocaleProvider
<ThemeProvider>
  <App />
</ThemeProvider>
```

### Data Preservation

- localStorage keys are additive (`pcshop_theme`, `pcshop_locale`)
- No existing data will be affected
- Can safely rollback without data loss

---

## 📊 SUCCESS CRITERIA

### Functional Requirements

- [ ] ✅ Default theme is light mode
- [ ] ✅ Can toggle between dark and light modes
- [ ] ✅ Theme preference persists in localStorage
- [ ] ✅ All components support both themes
- [ ] ✅ Default language is English
- [ ] ✅ Arabic translation available
- [ ] ✅ Language switcher component works
- [ ] ✅ Language preference persists in localStorage
- [ ] ✅ RTL layout works for Arabic
- [ ] ✅ LTR layout works for English

### Quality Requirements

- [ ] ✅ No TypeScript errors
- [ ] ✅ No console errors
- [ ] ✅ All existing tests pass
- [ ] ✅ No visual regressions
- [ ] ✅ Performance impact < 5%
- [ ] ✅ Bundle size increase < 50KB (gzipped)

### User Experience Requirements

- [ ] ✅ Smooth theme transitions (< 300ms)
- [ ] ✅ No flash of unstyled content
- [ ] ✅ No flash of wrong language
- [ ] ✅ Consistent spacing in RTL
- [ ] ✅ All icons properly oriented in RTL
- [ ] ✅ Forms work in both directions

---

## 📅 TIMELINE

| Day | Tasks | Deliverables |
|-----|-------|--------------|
| **Day 1** | Setup foundation, contexts, config | ThemeContext, LocaleContext, i18n config |
| **Day 2** | Core components, update main files | ThemeToggle, LanguageSwitcher, Layout, main.tsx |
| **Day 3** | RTL CSS, Login page, Dashboard | RTL styles, translated Login, Dashboard |
| **Day 4** | Main feature pages | POS, Products, Inventory, Sales |
| **Day 5** | Secondary pages | Customers, Employees, Reports, Accounting, Settings |
| **Day 6** | Remaining pages, testing | All pages, bug fixes |
| **Day 7** | Final testing, documentation | Test reports, user guide |

---

## 📝 MAINTENANCE GUIDE

### Adding New Languages

1. Create locale files in `i18n/locales/{code}/`
2. Add language to `SUPPORTED_LANGUAGES` array
3. Add to `resources` in config
4. Test RTL if applicable

### Adding New Translation Keys

1. Add key to English JSON file
2. Add corresponding translation to other languages
3. Update TypeScript types if new namespace
4. Use `t()` hook in components

### Updating Theme Colors

1. Modify `getTheme()` function in ThemeContext
2. Test in both light and dark modes
3. Update component-specific overrides

---

## 🎯 CONCLUSION

This implementation plan provides a comprehensive, non-breaking approach to adding dark mode and Arabic language support to the PC Shop Management System. The modular design allows for gradual implementation and easy testing at each stage.

**Key Strengths:**
- ✅ No breaking changes to existing functionality
- ✅ Leverages MUI's built-in capabilities
- ✅ Type-safe implementation
- ✅ Comprehensive testing strategy
- ✅ Clear rollback plan
- ✅ Maintainable architecture

**Next Steps:**
1. Review and approve this plan
2. Install dependencies
3. Begin Phase 1 implementation
4. Test incrementally
5. Deploy to staging
6. User acceptance testing
7. Production deployment

---

**Document Prepared By:** Lead Project Orchestrator  
**Date:** March 12, 2026  
**Version:** 1.0  
**Status:** Ready for Implementation
