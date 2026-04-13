# 🏗️ Theme & i18n Architecture Diagrams

## Visual Guide to the Implementation

---

## 1. Component Hierarchy

```
┌─────────────────────────────────────────────────────────────────────┐
│                           index.html                                │
│  <html lang="en" dir="ltr">                                         │
│    <head>...</head>                                                 │
│    <body>                                                           │
│      <div id="root"></div>                                          │
│    </body>                                                          │
│  </html>                                                            │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          main.tsx                                   │
│  - Import i18n config                                               │
│  - Render root with providers                                       │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        ErrorBoundary                                │
│  - Catches React errors                                             │
│  - Displays fallback UI                                             │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       BrowserRouter                                 │
│  - React Router setup                                               │
│  - Route management                                                 │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    QueryClientProvider                              │
│  - React Query setup                                                │
│  - API state management                                             │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
                    ▼                               ▼
┌──────────────────────────┐          ┌──────────────────────────┐
│    ThemeProvider         │          │    LocaleProvider        │
│  (Context API)           │          │  (Context API)           │
│                          │          │                          │
│  - mode: 'light'|'dark'  │          │  - language: 'en'|'ar'   │
│  - toggleTheme()         │          │  - setLanguage()         │
│  - setMode()             │          │  - isRTL: boolean        │
│  - localStorage          │          │  - t() translation       │
│    key: 'pcshop_theme'   │          │  - localStorage          │
│                          │          │    key: 'pcshop_locale'  │
└──────────────────────────┘          └──────────────────────────┘
                    │                               │
                    └───────────────┬───────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                            App.tsx                                  │
│  - Route definitions                                                │
│  - Page components                                                  │
└─────────────────────────────────────────────────────────────────────┘
                                    │
            ┌───────────────────────┼───────────────────────┐
            │                       │                       │
            ▼                       ▼                       ▼
┌───────────────────┐   ┌───────────────────┐   ┌───────────────────┐
│     /login        │   │     Layout        │   │   ProtectedRoute  │
│   Login.tsx       │   │  - AppBar         │   │   - Auth check    │
│                   │   │  - Drawer         │   │   - Redirect      │
│                   │   │  - Outlet         │   │                   │
│                   │   │                   │   │                   │
│                   │   │  ┌─────────────┐  │   │                   │
│                   │   │  │ThemeToggle  │  │   │                   │
│                   │   │  └─────────────┘  │   │                   │
│                   │   │  ┌─────────────┐  │   │                   │
│                   │   │  │Language     │  │   │                   │
│                   │   │  │Switcher     │  │   │                   │
│                   │   │  └─────────────┘  │   │                   │
│                   │   └───────────────────┘   │                   │
│                   │            │              │                   │
│                   │            ▼              │                   │
│                   │   ┌─────────────────┐     │                   │
│                   │   │   Page Routes   │     │                   │
│                   │   │  - Dashboard    │     │                   │
│                   │   │  - POS          │     │                   │
│                   │   │  - Products     │     │                   │
│                   │   │  - Inventory    │     │                   │
│                   │   │  - Sales        │     │                   │
│                   │   │  - Customers    │     │                   │
│                   │   │  - Employees    │     │                   │
│                   │   │  - Reports      │     │                   │
│                   │   │  - Accounting   │     │                   │
│                   │   │  - Settings     │     │                   │
│                   │   │  - (and 17 more)│     │                   │
│                   │   └─────────────────┘     │                   │
└───────────────────┘                           └───────────────────┘
```

---

## 2. Theme System Data Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                         User Action                               │
│                    Click Theme Toggle Button                      │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                    ThemeContext.toggleTheme()                     │
│  - Switch mode: 'light' ↔ 'dark'                                 │
│  - Call setMode(newMode)                                         │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                   localStorage.setItem()                          │
│  Key: 'pcshop_theme'                                             │
│  Value: 'light' or 'dark'                                        │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                    React State Update                             │
│  - useState triggers re-render                                    │
│  - Context consumers notified                                     │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                   MUI ThemeProvider                               │
│  - createTheme() called with new mode                             │
│  - New theme object generated                                     │
│  - Palette, colors, components updated                            │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                   All Components                                  │
│  - Re-render with new theme                                       │
│  - CSS-in-JS styles recalculated                                  │
│  - Visual update (smooth transition)                              │
└──────────────────────────────────────────────────────────────────┘
```

---

## 3. i18n System Data Flow

```
┌──────────────────────────────────────────────────────────────────┐
│                         User Action                               │
│                 Select Language from Switcher                     │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                  LocaleContext.setLanguage()                      │
│  - Update language state                                          │
│  - Call i18n.changeLanguage(lang)                                 │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                   localStorage.setItem()                          │
│  Key: 'pcshop_locale'                                            │
│  Value: 'en' or 'ar'                                             │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                    i18next Instance                               │
│  - Load translation resources                                     │
│  - Update current language                                        │
│  - Trigger language change event                                  │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                   Direction Management                            │
│  - Check if language is RTL                                       │
│  - Set document.documentElement.dir = 'rtl' or 'ltr'             │
│  - Set document.documentElement.lang                               │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                   React Components                                │
│  - useTranslation() hook triggers update                          │
│  - t() function returns new translations                          │
│  - Components re-render with new text                             │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                   RTL CSS Applied                                 │
│  - [dir="rtl"] CSS selectors activate                             │
│  - Layout flips (flex-direction, margins, etc.)                  │
│  - Icons flip (if needed)                                         │
│  - Text aligns right                                              │
└──────────────────────────────────────────────────────────────────┘
```

---

## 4. localStorage Persistence

```
┌─────────────────────────────────────────────────────────────────┐
│                     Application Start                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              ThemeContext Initialization                        │
│  const stored = localStorage.getItem('pcshop_theme')            │
│                                                                 │
│  if (stored === 'light' || stored === 'dark') {                 │
│    return stored;                                               │
│  }                                                              │
│  return 'light'; // Default                                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              LocaleContext Initialization                       │
│  const stored = localStorage.getItem('pcshop_locale')           │
│                                                                 │
│  if (stored && SUPPORTED_LANGUAGES.includes(stored)) {          │
│    return stored;                                               │
│  }                                                              │
│  return 'en'; // Default                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Initial Render                                │
│  - Theme applied immediately                                    │
│  - Language set, translations loaded                            │
│  - Direction set (LTR/RTL)                                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              User Makes Changes                                 │
│  - Toggle theme → localStorage updated                          │
│  - Change language → localStorage updated                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Page Refresh / Reopen                              │
│  - Settings persist                                             │
│  - User preference maintained                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Translation File Organization

```
apps/web/src/i18n/locales/
│
├── en/                              Arabic (RTL)
│   ├── common.json                  English (LTR)
│   │   ├── loading, error, success │   ├── common.json
│   │   ├── save, cancel, delete    │   │   ├── جاري التحميل..., خطأ, نجاح
│   │   └── validation messages     │   │   ├── حفظ, إلغاء, حذف
│   │                               │   │   └── رسائل التحقق
│   ├── navigation.json             │   ├── navigation.json
│   │   ├── Dashboard, POS, Products│   │   ├── لوحة التحكم, نقطة البيع
│   │   └── menu items              │   │   └── عناصر القائمة
│   │                               │
│   ├── dashboard.json              │   ├── dashboard.json
│   │   ├── stats, revenue, charts  │   │   ├── الإحصائيات، الإيرادات
│   │   └── dashboard content       │   │   └── محتوى لوحة التحكم
│   │                               │
│   ├── login.json                  │   ├── login.json
│   │   ├── Sign in, Email, Password│   │   ├── تسجيل الدخول، البريد، كلمة المرور
│   │   └── login form              │   │   └── نموذج تسجيل الدخول
│   │                               │
│   ├── settings.json               │   ├── settings.json
│   │   ├── General, POS, Inventory │   │   ├── عام، نقطة البيع، المخزون
│   │   └── settings tabs           │   │   └── علامات تبويب الإعدادات
│   │                               │
│   └── (10 more namespaces)        │   └── (10 المزيد من الأسماء)
│
└── Shared Structure                 └── Same Keys, Arabic Values
    - Consistent key names               - Mirror structure
    - Nested objects                     - Proper Arabic grammar
    - Interpolation support              - RTL formatting
    - Pluralization rules                - Arabic pluralization
```

---

## 6. RTL Layout Transformation

```
┌──────────────────────────────────────────────────────────────────┐
│                      LTR Layout (English)                        │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │  ☰  PC Shop Manager              🔔  👤  🌙  🌐        │     │
│  ├────────────────────────────────────────────────────────┤     │
│  │  ┌──────────┐                                         │     │
│  │  │Dashboard │  Main Content Area                      │     │
│  │  │POS       │  - Statistics cards                     │     │
│  │  │Products  │  - Charts and graphs                    │     │
│  │  │Inventory │  - Data tables                          │     │
│  │  │Sales     │                                         │     │
│  │  └──────────┘                                         │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  Navigation: Left to Right                                       │
│  Text Alignment: Left                                            │
│  Icons: Normal orientation                                       │
└──────────────────────────────────────────────────────────────────┘

                              SWITCH LANGUAGE
                                    ▼
┌──────────────────────────────────────────────────────────────────┐
│                      RTL Layout (Arabic)                         │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐     │
│  │        🌐  🌙  👤  🔔              PC Shop Manager  ☰  │     │
│  ├────────────────────────────────────────────────────────┤     │
│  │                                         ┌──────────┐  │     │
│  │  Main Content Area                      │Dashboard │  │     │
│  │  - Statistics cards                     │POS       │  │     │
│  │  - Charts and graphs                    │Products  │  │     │
│  │  - Data tables                          │Inventory │  │     │
│  │                                         │Sales     │  │     │
│  │                                         └──────────┘  │     │
│  └────────────────────────────────────────────────────────┘     │
│                                                                  │
│  Navigation: Right to Left                                       │
│  Text Alignment: Right                                           │
│  Icons: Flipped (arrows, chevrons)                              │
│  Margins/Paddings: Swapped (ml ↔ mr)                            │
└──────────────────────────────────────────────────────────────────┘
```

---

## 7. Component Communication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    ThemeToggle Component                        │
│                                                                 │
│  import { useTheme } from '../../contexts/ThemeContext';       │
│                                                                 │
│  const { mode, toggleTheme } = useTheme();                     │
│                                                                 │
│  <IconButton onClick={toggleTheme}>                            │
│    {mode === 'light' ? <Brightness4 /> : <Brightness7 />}      │
│  </IconButton>                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Uses Context
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ThemeContext                                 │
│                                                                 │
│  const ThemeContext = createContext<ThemeContextType>();       │
│                                                                 │
│  export const useTheme = () => {                               │
│    const context = useContext(ThemeContext);                   │
│    if (!context) throw new Error('useTheme must be used        │
│                      within a ThemeProvider');                 │
│    return context;                                             │
│  }                                                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Provided By
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ThemeProvider                                │
│                                                                 │
│  export const ThemeProvider = ({ children }) => {              │
│    const [mode, setMode] = useState<'light'|'dark'>(() => {    │
│      return localStorage.getItem('pcshop_theme') || 'light';   │
│    });                                                         │
│                                                                │
│    const theme = createTheme({ palette: { mode } });           │
│                                                                │
│    return (                                                    │
│      <ThemeContext.Provider value={{ mode, toggleTheme }}>    │
│        <MuiThemeProvider theme={theme}>                       │
│          {children}                                            │
│        </MuiThemeProvider>                                     │
│      </ThemeContext.Provider>                                  │
│    );                                                          │
│  }                                                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. File Dependencies

```
main.tsx
├── i18n/config.ts
│   ├── locales/en/*.json
│   └── locales/ar/*.json
│
├── contexts/ThemeContext.tsx
│   └── @mui/material/styles
│
├── contexts/LocaleContext.tsx
│   ├── i18n/config.ts (circular, handled)
│   ├── i18n/types.ts
│   └── react-i18next
│
├── components/Layout.tsx
│   ├── components/common/ThemeToggle.tsx
│   │   └── contexts/ThemeContext.tsx
│   │
│   └── components/common/LanguageSwitcher.tsx
│       └── contexts/LocaleContext.tsx
│
├── pages/Login.tsx
│   └── react-i18next
│
├── pages/Dashboard.tsx
│   └── react-i18next
│
└── styles/rtl.css
    └── (imported in main.tsx)
```

---

## 9. State Management Overview

```
┌────────────────────────────────────────────────────────────────┐
│                     Application State                          │
│                                                                │
│  ┌──────────────────────┐     ┌──────────────────────┐       │
│  │   Theme State        │     │   Locale State       │       │
│  │                      │     │                      │       │
│  │  mode: 'light'       │     │  language: 'en'      │       │
│  │  toggleTheme: fn     │     │  setLanguage: fn     │       │
│  │  setMode: fn         │     │  isRTL: false        │       │
│  │                      │     │  t: fn               │       │
│  └──────────────────────┘     └──────────────────────┘       │
│           │                              │                    │
│           │ Context                      │ Context            │
│           ▼                              ▼                    │
│  ┌──────────────────────┐     ┌──────────────────────┐       │
│  │  ThemeProvider       │     │  LocaleProvider      │       │
│  │  - useState          │     │  - useState          │       │
│  │  - useEffect         │     │  - useEffect         │       │
│  │  - localStorage      │     │  - localStorage      │       │
│  └──────────────────────┘     └──────────────────────┘       │
│           │                              │                    │
│           └──────────────┬───────────────┘                    │
│                          │                                    │
│                          ▼                                    │
│  ┌──────────────────────────────────────────────────┐        │
│  │              All Components                       │        │
│  │                                                   │        │
│  │  - useTheme() hook                               │        │
│  │  - useLocale() hook                              │        │
│  │  - useTranslation() hook                         │        │
│  │                                                   │        │
│  │  Examples:                                        │        │
│  │  - <ThemeToggle />                               │        │
│  │  - <LanguageSwitcher />                          │        │
│  │  - <Login /> (uses t())                          │        │
│  │  - <Dashboard /> (uses t())                      │        │
│  └──────────────────────────────────────────────────┘        │
└────────────────────────────────────────────────────────────────┘
```

---

## 10. Build & Runtime Flow

```
┌────────────────────────────────────────────────────────────────┐
│                    Development Server                           │
│                                                                 │
│  npm run dev                                                    │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────┐                                           │
│  │  Vite Dev Server│                                           │
│  │  - HMR enabled   │                                           │
│  │  - Fast refresh  │                                           │
│  └─────────────────┘                                           │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Module Resolution                                       │   │
│  │  - TypeScript compilation                               │   │
│  │  - JSX transformation                                   │   │
│  │  - CSS processing                                       │   │
│  │  - Asset handling                                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Hot Module Replacement                                  │   │
│  │  - Update changed modules                               │   │
│  │  - Preserve state                                       │   │
│  │  - Instant feedback                                     │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                    Production Build                             │
│                                                                 │
│  npm run build                                                  │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────┐                                           │
│  │  Vite Build     │                                           │
│  │  - Minification  │                                           │
│  │  - Tree shaking  │                                           │
│  │  - Code splitting│                                           │
│  │  - Asset optimization                                        │
│  └─────────────────┘                                           │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Output Structure                                        │   │
│  │                                                          │   │
│  │  dist/                                                   │   │
│  │  ├── index.html                                         │   │
│  │  ├── assets/                                            │   │
│  │  │   ├── index.[hash].js                               │   │
│  │  │   ├── index.[hash].css                              │   │
│  │  │   └── (vendor chunks)                                │   │
│  │  └── (static assets)                                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Bundle Analysis                                         │   │
│  │  - Base bundle: ~500KB                                  │   │
│  │  - i18n addition: ~30-50KB                              │   │
│  │  - RTL CSS: ~5KB                                        │   │
│  │  - Total increase: ~7-10%                               │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────┘
```

---

**Document Version:** 1.0  
**Last Updated:** March 12, 2026  
**Purpose:** Visual reference for implementation team
