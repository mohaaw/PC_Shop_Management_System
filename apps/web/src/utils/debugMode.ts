/**
 * Debug Mode Utility
 * 
 * Provides debug mode functionality via query parameter (?debug=true)
 * When enabled, shows detailed logs, extended loading states, and error details
 */

/**
 * Check if debug mode is enabled via query parameter
 * @returns true if ?debug=true is present in URL
 */
export function isDebugMode(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  
  const params = new URLSearchParams(window.location.search);
  const debugParam = params.get('debug');
  
  return debugParam === 'true' || debugParam === '1' || debugParam === '';
}

/**
 * Debug logger - only logs when debug mode is enabled
 * @param args - Arguments to log
 */
export function debugLog(...args: unknown[]): void {
  if (isDebugMode()) {
    console.log('[DEBUG]', ...args);
  }
}

/**
 * Debug error logger - always logs errors, but adds debug prefix when enabled
 * @param args - Arguments to log
 */
export function debugError(...args: unknown[]): void {
  if (isDebugMode()) {
    console.error('[DEBUG ERROR]', ...args);
  } else {
    console.error(...args);
  }
}

/**
 * Debug warn logger - always logs warnings, but adds debug prefix when enabled
 * @param args - Arguments to log
 */
export function debugWarn(...args: unknown[]): void {
  if (isDebugMode()) {
    console.warn('[DEBUG WARN]', ...args);
  } else {
    console.warn(...args);
  }
}

/**
 * Get debug mode info as a string for display
 */
export function getDebugInfo(): string {
  const params = new URLSearchParams(window.location.search);
  return {
    debugMode: isDebugMode(),
    url: window.location.href,
    params: Object.fromEntries(params.entries()),
    timestamp: new Date().toISOString(),
  }.toString();
}

/**
 * Enable debug mode by adding query parameter
 */
export function enableDebugMode(): void {
  if (typeof window === 'undefined') {
    return;
  }
  
  const params = new URLSearchParams(window.location.search);
  params.set('debug', 'true');
  
  const newUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
  window.history.pushState({}, '', newUrl);
  
  console.log('[DEBUG MODE] Enabled - Detailed logs will now appear in console');
}

/**
 * Disable debug mode by removing query parameter
 */
export function disableDebugMode(): void {
  if (typeof window === 'undefined') {
    return;
  }
  
  const params = new URLSearchParams(window.location.search);
  params.delete('debug');
  
  const queryString = params.toString();
  const newUrl = queryString 
    ? `${window.location.pathname}?${queryString}${window.location.hash}`
    : `${window.location.pathname}${window.location.hash}`;
  
  window.history.pushState({}, '', newUrl);
  
  console.log('[DEBUG MODE] Disabled');
}

/**
 * Toggle debug mode on/off
 */
export function toggleDebugMode(): void {
  if (isDebugMode()) {
    disableDebugMode();
  } else {
    enableDebugMode();
  }
}

// Export a debug object for easy access in browser console
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>)['debugMode'] = {
    isDebugMode,
    enable: enableDebugMode,
    disable: disableDebugMode,
    toggle: toggleDebugMode,
    log: debugLog,
    info: getDebugInfo,
  };
}
