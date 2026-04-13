import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authService } from '../services/authService';
import { isDebugMode, debugLog, debugError } from '../utils/debugMode';

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * ProtectedRoute - Route wrapper that requires authentication
 * 
 * Features:
 * - Checks authentication status before rendering children
 * - Redirects to login if not authenticated
 * - Comprehensive debug logging for auth flow
 * - Shows loading state while checking auth
 * 
 * Debug Mode:
 * - Add ?debug=true to URL for detailed auth logging
 * - Logs token status, auth checks, and redirect decisions
 */
export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  
  // ============================================
  // DEBUG MODE CHECK
  // ============================================
  const debugMode = isDebugMode();
  
  useEffect(() => {
    // Check authentication
    const auth = authService.isAuthenticated();
    const token = authService.getToken();

    if (debugMode) {
      console.log('[ProtectedRoute] ProtectedRoute checking auth');
      console.log('[ProtectedRoute] Current path:', location.pathname);
      console.log('[ProtectedRoute] Auth status:', auth);
      console.log('[ProtectedRoute] Token exists:', !!token);

      debugLog('[ProtectedRoute] Detailed auth info:');
      debugLog('[ProtectedRoute] Token value (first 20 chars):', token ? `${token.substring(0, 20)}...` : 'N/A');
      debugLog('[ProtectedRoute] Token length:', token?.length || 0);

      // Try to decode JWT if present
      if (token) {
        try {
          const base64Url = token.split('.')[1];
          if (base64Url) {
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
              atob(base64)
                .split('')
                .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
                .join('')
            );
            const decoded = JSON.parse(jsonPayload);
            debugLog('[ProtectedRoute] Decoded JWT payload:', decoded);

            // Check expiration
            if (decoded.exp) {
              const expDate = new Date(decoded.exp * 1000);
              const now = new Date();
              const isExpired = expDate < now;
              debugLog('[ProtectedRoute] Token expiration:', expDate.toISOString());
              debugLog('[ProtectedRoute] Token expired:', isExpired);
              debugLog('[ProtectedRoute] Time until expiry:', isExpired ? 'EXPIRED' : `${Math.round((expDate.getTime() - now.getTime()) / 1000 / 60)} minutes`);
            }
          }
        } catch (err) {
          debugError('[ProtectedRoute] Failed to decode JWT:', err);
        }
      }

      debugLog('[ProtectedRoute] LocalStorage keys:', Object.keys(localStorage));
    }

    setIsAuthenticated(auth);
  }, [location, debugMode]);

  // ============================================
  // LOADING STATE
  // ============================================
  if (isAuthenticated === null) {
    if (debugMode) {
      console.log('[ProtectedRoute] Checking authentication... (loading)');
      debugLog('[ProtectedRoute] Waiting for auth check to complete...');
    }
    return null;
  }

  // ============================================
  // NOT AUTHENTICATED
  // ============================================
  if (!isAuthenticated) {
    if (debugMode) {
      console.log('[ProtectedRoute] Not authenticated, redirecting to login');
      debugError('[ProtectedRoute] AUTH FAILURE - User not authenticated');
      debugError('[ProtectedRoute] Redirecting to /login');
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ============================================
  // AUTHENTICATED
  // ============================================
  if (debugMode) {
    console.log('[ProtectedRoute] Authenticated, rendering children');
    debugLog('[ProtectedRoute] AUTH SUCCESS - User authenticated');
  }
  return <>{children}</>;
}
