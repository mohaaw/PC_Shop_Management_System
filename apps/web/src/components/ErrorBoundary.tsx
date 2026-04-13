import { Component, ErrorInfo, ReactNode } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { ErrorOutline } from '@mui/icons-material';
import { isDebugMode, debugLog, debugError } from '../utils/debugMode';
import i18n from '../i18n/config';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

// Helper function to get translations without hooks
const t = (key: string): string => {
  try {
    return i18n.t(key) || key;
  } catch {
    return key;
  }
};

/**
 * ErrorBoundary - Catches React errors and displays fallback UI
 *
 * Features:
 * - Catches JavaScript errors in child components
 * - Displays user-friendly error message
 * - Logs error details to console
 * - Provides reload functionality
 * - Prevents white screen of death
 * - Enhanced debug logging when ?debug=true
 *
 * Accessibility:
 * - Uses semantic HTML
 * - Proper ARIA roles for error region
 * - Keyboard accessible buttons
 * - High contrast error colors
 */
export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Log error when derived
    console.error('[ErrorBoundary] getDerivedStateFromError triggered:', error.message);
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // ============================================
    // ALWAYS LOG - Even without debug mode
    // ============================================
    console.error('[ErrorBoundary] componentDidCatch - ErrorBoundary triggered');
    console.error('[ErrorBoundary] Error:', error.message);
    console.error('[ErrorBoundary] Stack:', error.stack);
    console.error('[ErrorBoundary] Component stack:', errorInfo.componentStack);

    // Log to window for visibility (accessible from browser console)
    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>)['lastError'] = {
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
      };
    }

    // Debug mode specific logging
    if (isDebugMode()) {
      console.error('[ErrorBoundary] DEBUG MODE - Additional details:');
      console.error('[ErrorBoundary] Current URL:', window.location.href);
      console.error('[ErrorBoundary] Local Storage keys:', Object.keys(localStorage));
    }

    // Update state with error info
    this.setState({ error, errorInfo });
  }

  public render() {
    // Debug logging for render
    if (isDebugMode()) {
      debugLog('[ErrorBoundary] Rendering...');
      debugLog('[ErrorBoundary] State:', {
        hasError: this.state.hasError,
        errorMessage: this.state.error?.message,
        hasErrorInfo: !!this.state.errorInfo,
      });
    }
    
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        debugLog('[ErrorBoundary] Using custom fallback');
        return this.props.fallback;
      }

      debugLog('[ErrorBoundary] Rendering default error UI');

      // Default error UI with enhanced error display
      return (
        <Box
          role="alert"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            p: 3,
            bgcolor: 'background.default',
          }}
        >
          <Box
            sx={{
              p: 4,
              textAlign: 'center',
              maxWidth: 600,
              width: '100%',
              border: '1px solid',
              borderColor: 'error.light',
              bgcolor: 'error.lighter',
              borderRadius: 2,
            }}
          >
            <ErrorOutline
              sx={{
                fontSize: 64,
                color: 'error.main',
                mb: 2,
              }}
            />
            <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
              {t('errors.errorBoundaryError')}
            </Typography>

            {/* Full Error Message Display */}
            {this.state.error && (
              <Box sx={{ mb: 3, textAlign: 'left' }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1, fontWeight: 600 }}
                >
                  {t('errors.errorMessage')}:
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    mb: 2,
                    p: 2,
                    bgcolor: 'rgba(0,0,0,0.05)',
                    borderRadius: 1,
                    fontFamily: 'monospace',
                    fontSize: '0.85rem',
                    wordBreak: 'break-word',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {this.state.error.message}
                </Typography>

                {/* Error Name */}
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1, fontWeight: 600 }}
                >
                  {t('errors.errorType')}:
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ mb: 2, fontFamily: 'monospace', fontSize: '0.85rem' }}
                >
                  {this.state.error.name}
                </Typography>

                {/* Stack Trace in Dev Mode */}
                {this.state.error.stack && isDebugMode() && (
                  <>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1, fontWeight: 600 }}
                    >
                      {t('errors.stackTrace')}:
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        mb: 2,
                        p: 2,
                        bgcolor: 'rgba(0,0,0,0.1)',
                        borderRadius: 1,
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        overflow: 'auto',
                        maxHeight: 300,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-all',
                      }}
                    >
                      {this.state.error.stack}
                    </Typography>
                  </>
                )}

                {/* Component Stack in Dev Mode */}
                {this.state.errorInfo?.componentStack && isDebugMode() && (
                  <>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1, fontWeight: 600 }}
                    >
                      {t('errors.componentStack')}:
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        p: 2,
                        bgcolor: 'rgba(0,0,0,0.1)',
                        borderRadius: 1,
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        overflow: 'auto',
                        maxHeight: 300,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-all',
                      }}
                    >
                      {this.state.errorInfo.componentStack}
                    </Typography>
                  </>
                )}

                {/* Debug Info */}
                {isDebugMode() && (
                  <Box sx={{ mt: 2, p: 2, bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 1 }}>
                    <Typography variant="caption" fontWeight={600}>
                      {t('errors.debugInfo')}:
                    </Typography>
                    <Typography variant="caption" component="div">
                      URL: {window.location.href}
                    </Typography>
                    <Typography variant="caption" component="div">
                      Time: {new Date().toLocaleString()}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}

            <Button
              variant="contained"
              color="primary"
              onClick={() => window.location.reload()}
              sx={{ minWidth: 120 }}
            >
              {t('errors.reloadPage')}
            </Button>
          </Box>
        </Box>
      );
    }

    return this.props.children;
  }
}
