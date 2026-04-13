import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import updateLocale from 'dayjs/plugin/updateLocale';

// Initialize dayjs plugins
dayjs.extend(relativeTime);
dayjs.extend(updateLocale);

dayjs.updateLocale('en', {
  relativeTime: {
    future: 'in %s',
    past: '%s ago',
    s: 'a few seconds',
    m: '1 min',
    mm: '%d mins',
    h: '1 hour',
    hh: '%d hours',
    d: '1 day',
    dd: '%d days',
    M: '1 month',
    MM: '%d months',
    y: '1 year',
    yy: '%d years',
  },
});

/**
 * Format a number as currency
 * @param value - The number to format
 * @param currency - Currency code (default: USD)
 * @param locale - Locale string (default: en-US)
 */
export function formatCurrency(value: number, currency: string = 'USD', locale: string = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a number with thousands separator
 * @param value - The number to format
 * @param locale - Locale string (default: en-US)
 */
export function formatNumber(value: number, locale: string = 'en-US'): string {
  return new Intl.NumberFormat(locale).format(value);
}

/**
 * Format a percentage value
 * @param value - The percentage value (e.g., 0.12 for 12%)
 * @param showSign - Whether to show + sign for positive values
 */
export function formatPercentage(value: number, showSign: boolean = true): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
  
  if (showSign && value > 0) {
    return `+${formatted}`;
  }
  return formatted;
}

/**
 * Format a date to relative time (e.g., "2 hours ago")
 * @param date - Date string or Date object
 */
export function formatRelativeTime(date: string | Date): string {
  return dayjs(date).fromNow();
}

/**
 * Format a date to short format (e.g., "Mar 3, 2024")
 * @param date - Date string or Date object
 * @param format - Custom format string
 */
export function formatDate(date: string | Date, format: string = 'MMM D, YYYY'): string {
  return dayjs(date).format(format);
}

/**
 * Format a date to time format (e.g., "2:30 PM")
 * @param date - Date string or Date object
 */
export function formatTime(date: string | Date): string {
  return dayjs(date).format('h:mm A');
}

/**
 * Format a date to datetime format
 * @param date - Date string or Date object
 */
export function formatDateTime(date: string | Date): string {
  return dayjs(date).format('MMM D, YYYY h:mm A');
}

/**
 * Truncate text with ellipsis
 * @param text - The text to truncate
 * @param maxLength - Maximum length before truncation
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

/**
 * Get color for percentage change
 * @param value - The percentage value
 * @param inverse - If true, negative is good (e.g., for costs)
 */
export function getChangeColor(value: number, inverse: boolean = false): 'success' | 'error' {
  if (inverse) {
    return value < 0 ? 'success' : 'error';
  }
  return value >= 0 ? 'success' : 'error';
}
