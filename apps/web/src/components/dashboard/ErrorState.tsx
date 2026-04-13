import { Box, Button, Paper, Typography, Link, Stack, Chip } from '@mui/material';
import { ErrorOutline, Refresh, BugReport, Dns } from '@mui/icons-material';
import { isDebugMode } from '../../utils/debugMode';

export interface ErrorStateProps {
  error: Error | null;
  onRetry?: () => void;
}

/**
 * ErrorState - Displays error message with retry option
 * 
 * Features:
 * - Clear error message
 * - Full error details in debug mode
 * - Network status indicator
 * - API endpoint info
 * - Retry button
 * - User-friendly error display
 * 
 * Debug Mode (?debug=true):
 * - Shows full error stack trace
 * - Shows error context
 * - Shows network status
 * - Shows API endpoint that failed
 */
export default function ErrorState({ error, onRetry }: ErrorStateProps) {
  const debugMode = isDebugMode();
  const errorMessage = error instanceof Error ? error.message : 'Failed to load dashboard data';
  const errorName = error instanceof Error ? error.name : 'Unknown Error';
  const errorStack = error instanceof Error ? error.stack : undefined;
  
  // Try to determine if it's a network error
  const isNetworkError = 
    errorMessage.includes('Network') ||
    errorMessage.includes('fetch') ||
    errorMessage.includes('ETIMEDOUT') ||
    errorMessage.includes('ECONNREFUSED') ||
    errorMessage.includes('ERR_NETWORK') ||
    !navigator.onLine;
  
  // Get API endpoint info
  const apiUrl = import.meta.env.VITE_API_URL || 'not configured';
  
  // Log error details to console
  console.error('========================================');
  console.error('[ErrorState] Error displayed to user');
  console.error('[ErrorState] Error message:', errorMessage);
  console.error('[ErrorState] Error name:', errorName);
  console.error('[ErrorState] Is network error:', isNetworkError);
  console.error('[ErrorState] API URL:', apiUrl);
  if (debugMode) {
    console.error('[ErrorState] Full error object:', error);
    console.error('[ErrorState] Error stack:', errorStack);
    console.error('[ErrorState] Online status:', navigator.onLine);
  }
  console.error('========================================');

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        p: 3,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: 'center',
          maxWidth: 600,
          width: '100%',
          border: '1px solid',
          borderColor: 'error.light',
          bgcolor: 'error.lighter',
        }}
      >
        <ErrorOutline
          sx={{
            fontSize: 64,
            color: 'error.main',
            mb: 2,
          }}
        />
        <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
          Oops! Something went wrong
        </Typography>
        
        {/* Error Message */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            p: 2,
            bgcolor: 'rgba(0,0,0,0.05)',
            borderRadius: 1,
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            wordBreak: 'break-word',
            textAlign: 'left',
          }}
        >
          {errorMessage}
        </Typography>
        
        {/* Error Type */}
        <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 2 }}>
          <Chip
            label={errorName}
            color="error"
            size="small"
            variant="outlined"
          />
          {isNetworkError && (
            <Chip
              label="Network Error"
              color="warning"
              size="small"
              icon={<Dns />}
              variant="outlined"
            />
          )}
        </Stack>
        
        {/* Network Status */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Network Status:{' '}
            <Typography
              component="span"
              color={navigator.onLine ? 'success.main' : 'error.main'}
              fontWeight={600}
            >
              {navigator.onLine ? 'Online' : 'Offline'}
            </Typography>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            API Endpoint:{' '}
            <Typography
              component="span"
              color="text.primary"
              sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
            >
              {apiUrl}
            </Typography>
          </Typography>
        </Box>
        
        {/* Debug Info - Only shown in debug mode */}
        {debugMode && errorStack && (
          <Box
            sx={{
              mb: 3,
              p: 2,
              bgcolor: 'rgba(0,0,0,0.1)',
              borderRadius: 1,
              textAlign: 'left',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <BugReport fontSize="small" color="warning" />
              <Typography variant="caption" fontWeight={600}>
                Debug Mode - Stack Trace
              </Typography>
            </Stack>
            <Typography
              variant="caption"
              sx={{
                fontFamily: 'monospace',
                fontSize: '0.7rem',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                display: 'block',
                maxHeight: 200,
                overflow: 'auto',
              }}
            >
              {errorStack}
            </Typography>
          </Box>
        )}
        
        {/* Action Buttons */}
        <Stack direction="row" spacing={2} justifyContent="center">
          {onRetry && (
            <Button
              variant="contained"
              color="error"
              startIcon={<Refresh />}
              onClick={onRetry}
            >
              Try Again
            </Button>
          )}
          <Button
            variant="outlined"
            color="primary"
            onClick={() => window.location.reload()}
          >
            Reload Page
          </Button>
        </Stack>
        
        {/* Debug Mode Hint */}
        {!debugMode && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              For detailed error info, add{' '}
              <Link
                href={`${window.location.pathname}?debug=true`}
                underline="hover"
                sx={{ fontFamily: 'monospace' }}
              >
                ?debug=true
              </Link>
              {' '}to the URL
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
