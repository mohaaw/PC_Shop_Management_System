import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './contexts/ThemeContext';
import { LocaleProvider } from './contexts/LocaleContext';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import GlobalErrorFallback from './components/GlobalErrorFallback';
import { isDebugMode, debugLog } from './utils/debugMode';
import i18n, { DEFAULT_LOCALE, STORAGE_KEY, initPromise } from './i18n/config';
import { DashboardSkeleton } from './components/dashboard';

// ============================================
// APP MOUNT LOGGING (Debug mode only)
// ============================================
if (isDebugMode()) {
  console.log('[main.tsx] Initializing app...');
  console.log('[main.tsx] Timestamp:', new Date().toISOString());
  console.log('[main.tsx] URL:', window.location.href);
  console.log('[main.tsx] Debug mode: ENABLED');

  debugLog('[main.tsx] DEBUG MODE ACTIVE - Detailed logging enabled');
  debugLog('[main.tsx] User Agent:', navigator.userAgent);
  debugLog('[main.tsx] Screen size:', `${window.screen.width}x${window.screen.height}`);
  debugLog('[main.tsx] Viewport size:', `${window.innerWidth}x${window.innerHeight}`);
  debugLog('[main.tsx] LocalStorage keys:', Object.keys(localStorage));
  debugLog('[main.tsx] SessionStorage keys:', Object.keys(sessionStorage));

  // Log environment info
  debugLog('[main.tsx] Environment variables:');
  debugLog('[main.tsx]   VITE_API_URL:', import.meta.env.VITE_API_URL || 'not set');
  debugLog('[main.tsx]   VITE_APP_TITLE:', import.meta.env.VITE_APP_TITLE || 'not set');
}

// ============================================
// QUERY CLIENT SETUP
// ============================================
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      throwOnError: false, // Prevent React Query from throwing to generic ErrorBoundary
    },
  },
});

if (isDebugMode()) {
  debugLog('[main.tsx] QueryClient initialized');
  debugLog('[main.tsx] Theme and Locale providers ready');
}

// ============================================
// ROOT ELEMENT CHECK (will re-check after async init)
// ============================================
if (!document.getElementById('root')) {
  console.error('[main.tsx] CRITICAL: Root element not found!');
  console.error('[main.tsx] Check that index.html has <div id="root"></div>');
  throw new Error('Root element not found. Check index.html');
}

// ============================================
// LOADING FALLBACK
// ============================================
const LoadingFallback = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: '#f5f5f5',
  }}>
    <DashboardSkeleton />
  </div>
);

// ============================================
// WAIT FOR I18N INITIALIZATION
// ============================================
async function waitForI18n(): Promise<void> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const initialLang = (stored === 'en' || stored === 'ar') ? stored : DEFAULT_LOCALE;
    console.log('[main.tsx I18N] Setting initial language:', initialLang);

    // Update document direction
    const dir = initialLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = initialLang;
    document.body.classList.add(dir);

    console.log('[main.tsx I18N] Awaiting initPromise...');
    // First, await the i18n init promise (translations loaded)
    await initPromise;
    console.log('[main.tsx I18N] i18n.init() completed, isInitialized:', i18n.isInitialized);
    console.log('[main.tsx I18N] language:', i18n.language);
    console.log('[main.tsx I18N] hasResourceBundle(en, dashboard):', i18n.hasResourceBundle('en', 'dashboard'));
    console.log('[main.tsx I18N] hasResourceBundle(ar, dashboard):', i18n.hasResourceBundle('ar', 'dashboard'));
    console.log('[main.tsx I18N] configured namespaces:', i18n.options.ns);

    // Then set the language
    await i18n.changeLanguage(initialLang);
    console.log('[main.tsx I18N] language after changeLanguage:', i18n.language);
    console.log('[main.tsx I18N] hasResourceBundle AFTER CHANGE:', i18n.hasResourceBundle(initialLang, 'dashboard'));
  } catch (error) {
    console.error('[main.tsx] Error initializing i18n:', error);
  }
}

// ============================================
// ASYNC APP INITIALIZATION
// ============================================
async function initializeApp() {
  try {
    if (isDebugMode()) {
      debugLog('[main.tsx] Waiting for i18n initialization...');
    }

    // Wait for i18n to be ready
    await waitForI18n();

    // Re-check root element after async wait
    const root = document.getElementById('root');
    if (!root) {
      throw new Error('Root element not found after i18n init');
    }

    if (isDebugMode()) {
      debugLog('[main.tsx] i18n ready, mounting app...');
      debugLog('[main.tsx] Component tree:');
      debugLog('[main.tsx]   ErrorBoundary');
      debugLog('[main.tsx]     Suspense');
      debugLog('[main.tsx]       BrowserRouter');
      debugLog('[main.tsx]         QueryClientProvider');
      debugLog('[main.tsx]           ThemeProvider (Custom)');
      debugLog('[main.tsx]             LocaleProvider (i18n)');
      debugLog('[main.tsx]               CssBaseline');
      debugLog('[main.tsx]                 App');
    }

    // Render the app
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <ErrorBoundary fallback={<GlobalErrorFallback />}>
          <Suspense fallback={<LoadingFallback />}>
            <BrowserRouter>
              <QueryClientProvider client={queryClient}>
                <ThemeProvider>
                  <LocaleProvider>
                    <CssBaseline />
                    <App />
                  </LocaleProvider>
                </ThemeProvider>
              </QueryClientProvider>
            </BrowserRouter>
          </Suspense>
        </ErrorBoundary>
      </React.StrictMode>,
    );

    if (isDebugMode()) {
      console.log('[main.tsx] App rendered successfully');
      debugLog('[main.tsx] Render complete - monitoring for errors...');
    }
  } catch (error) {
    console.error('[main.tsx] CRITICAL: Failed to initialize app!');
    console.error('[main.tsx] Error:', error);
    console.error('[main.tsx] Stack:', error instanceof Error ? error.stack : 'N/A');

    // Log to window for visibility
    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>)['renderError'] = {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        timestamp: new Date().toISOString(),
      };
    }

    throw error;
  }
}

// Start the app initialization
initializeApp();
