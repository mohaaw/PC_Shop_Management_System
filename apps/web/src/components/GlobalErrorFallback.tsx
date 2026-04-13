import { Box, Button, Paper, Typography, Stack, Link, Chip, Divider } from '@mui/material';
import { ErrorOutline, Refresh, Login, BugReport, Code } from '@mui/icons-material';
import { isDebugMode } from '../utils/debugMode';
import i18n from '../i18n/config';

// Helper function to get translations without hooks (safe for error fallback)
const t = (key: string): string => {
  try {
    return i18n.t(key) || key;
  } catch {
    return key;
  }
};

/**
 * GlobalErrorFallback - Global error fallback component
 *
 * Features:
 * - User-friendly error message
 * - Reload button to retry
 * - Go to Login button for authentication reset
 * - Error details logged to console
 * - Full error display in debug mode
 * - Network status indicator
 * - Matches app design system
 *
 * Accessibility:
 * - Uses semantic HTML
 * - Proper ARIA roles for alert region
 * - Keyboard accessible buttons
 * - High contrast error colors
 * - Focus management ready
 * 
 * Debug Mode (?debug=true):
 * - Shows error details from window.lastError
 * - Shows component stack trace
 * - Shows environment info
 */
export default function GlobalErrorFallback() {
  const debugMode = isDebugMode();
  
  // Try to get error info from window (set by ErrorBoundary)
  const windowError = typeof window !== 'undefined' 
    ? (window as unknown as Record<string, unknown>)['lastError'] as {
        error?: { name: string; message: string; stack?: string };
        componentStack?: string;
        timestamp?: string;
      } | null
    : null;
  
  const errorMessage = windowError?.error?.message || 'An unexpected error occurred';
  const errorName = windowError?.error?.name || 'Unknown Error';
  const errorStack = windowError?.error?.stack;
  const componentStack = windowError?.componentStack;

  // Log error details
  console.error('[GlobalErrorFallback] Global error fallback rendered:', errorMessage);
  if (debugMode && windowError) {
    console.error('[GlobalErrorFallback] Full error from window:', windowError);
  }

  const handleReload = () => {
    if (debugMode) {
      console.log('[GlobalErrorFallback] User initiated page reload');
    }
    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>)['lastError'] = null;
    }
    window.location.reload();
  };

  const handleGoToLogin = () => {
    if (debugMode) {
      console.log('[GlobalErrorFallback] User navigating to login');
    }
    // Clear any potentially corrupted state
    localStorage.removeItem('token');
    sessionStorage.clear();
    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>)['lastError'] = null;
    }
    window.location.href = '/login';
  };

  return (
    <Box
      role="alert"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        p: 3,
        bgcolor: 'background.default',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          textAlign: 'center',
          maxWidth: 700,
          width: '100%',
          border: '1px solid',
          borderColor: 'error.light',
          bgcolor: 'background.paper',
          borderRadius: 2,
        }}
      >
        <ErrorOutline
          sx={{
            fontSize: 72,
            color: 'error.main',
            mb: 2,
          }}
          aria-hidden="true"
        />

        <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
          {t('errors.globalErrorFallbackError')}
        </Typography>

        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          {t('errors.couldBeNetworkIssue')}
        </Typography>

        {/* Error Details Box */}
        <Box
          sx={{
            mb: 3,
            p: 2,
            bgcolor: 'error.lighter',
            border: '1px solid',
            borderColor: 'error.light',
            borderRadius: 1,
            textAlign: 'left',
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <ErrorOutline fontSize="small" color="error" />
            <Typography variant="subtitle2" fontWeight={600}>
              {t('errors.errorDetails')}
            </Typography>
          </Stack>
          
          {/* Error Message */}
          <Typography
            variant="body2"
            sx={{
              mb: 1,
              p: 1.5,
              bgcolor: 'rgba(0,0,0,0.05)',
              borderRadius: 1,
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              wordBreak: 'break-word',
            }}
          >
            {errorMessage}
          </Typography>
          
          {/* Error Type Chip */}
          <Chip
            label={errorName}
            color="error"
            size="small"
            variant="outlined"
            sx={{ mb: 1 }}
          />
          
          {/* Network Status */}
          <Box sx={{ mt: 1, mb: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {t('errors.network')}:{' '}
              <Typography
                component="span"
                color={navigator.onLine ? 'success.main' : 'error.main'}
                fontWeight={600}
              >
                {navigator.onLine ? t('errors.online') : t('errors.offline')}
              </Typography>
              {' '}|{' '}
              {t('errors.api')}:{' '}
              <Typography
                component="span"
                sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
              >
                {import.meta.env.VITE_API_URL || 'not configured'}
              </Typography>
            </Typography>
          </Box>

          {/* Debug Mode Info */}
          {debugMode && (
            <>
              <Divider sx={{ my: 2 }} />

              {/* Stack Trace */}
              {errorStack && (
                <Box sx={{ mb: 2 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Code fontSize="small" color="warning" />
                    <Typography variant="caption" fontWeight={600}>
                      {t('errors.stackTrace')}
                    </Typography>
                  </Stack>
                  <Box
                    sx={{
                      p: 1.5,
                      bgcolor: 'rgba(0,0,0,0.1)',
                      borderRadius: 1,
                      maxHeight: 150,
                      overflow: 'auto',
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontFamily: 'monospace',
                        fontSize: '0.7rem',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-all',
                      }}
                    >
                      {errorStack}
                    </Typography>
                  </Box>
                </Box>
              )}

              {/* Component Stack */}
              {componentStack && (
                <Box sx={{ mb: 2 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <BugReport fontSize="small" color="warning" />
                    <Typography variant="caption" fontWeight={600}>
                      {t('errors.componentStack')}
                    </Typography>
                  </Stack>
                  <Box
                    sx={{
                      p: 1.5,
                      bgcolor: 'rgba(0,0,0,0.1)',
                      borderRadius: 1,
                      maxHeight: 150,
                      overflow: 'auto',
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontFamily: 'monospace',
                        fontSize: '0.7rem',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-all',
                      }}
                    >
                      {componentStack}
                    </Typography>
                  </Box>
                </Box>
              )}
              
              {/* Timestamp */}
              {windowError?.timestamp && (
                <Typography variant="caption" color="text.secondary">
                  Error occurred: {new Date(windowError.timestamp).toLocaleString()}
                </Typography>
              )}

              {/* Console Hint */}
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {t('errors.checkConsoleForDetails')}.{' '}
                <Typography component="span" sx={{ fontFamily: 'monospace' }}>
                  window.lastError
                </Typography>
              </Typography>
            </>
          )}
        </Box>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          justifyContent="center"
          sx={{ mb: 3 }}
        >
          <Button
            variant="contained"
            color="primary"
            startIcon={<Refresh />}
            onClick={handleReload}
            size="large"
            sx={{ minWidth: 140 }}
          >
            {t('errors.reloadPage')}
          </Button>

          <Button
            variant="outlined"
            color="secondary"
            startIcon={<Login />}
            onClick={handleGoToLogin}
            size="large"
            sx={{ minWidth: 140 }}
          >
            {t('errors.goToLogin')}
          </Button>
        </Stack>

        <Typography variant="caption" color="text.secondary">
          {t('errors.ifProblemPersists')}{' '}
          <Link
            href="/login"
            underline="hover"
            onClick={(e) => {
              e.preventDefault();
              handleGoToLogin();
            }}
          >
            {t('errors.returnToLogin')}
          </Link>
          .
          {!debugMode && (
            <>
              {' '}{t('errors.forDetailedErrorInfo')}{' '}
              <Link
                href={`${window.location.pathname}?debug=true`}
                underline="hover"
                sx={{ fontFamily: 'monospace' }}
              >
                ?debug=true
              </Link>
              {' '}{t('errors.toTheUrl')}.
            </>
          )}
        </Typography>
      </Paper>
    </Box>
  );
}
