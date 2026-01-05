import {
  startOfDay,
  endOfDay,
  startOfWeek as dateFnsStartOfWeek,
  endOfWeek as dateFnsEndOfWeek,
  startOfMonth as dateFnsStartOfMonth,
  endOfMonth as dateFnsEndOfMonth,
  format,
} from 'date-fns';

/**
 * Get start of week (Monday)
 * @param date - Reference date
 * @returns Start of week date
 */
export function startOfWeek(date: Date = new Date()): Date {
  return dateFnsStartOfWeek(date, { weekStartsOn: 1 }); // Monday
}

/**
 * Get end of week (Sunday)
 * @param date - Reference date
 * @returns End of week date
 */
export function endOfWeek(date: Date = new Date()): Date {
  return dateFnsEndOfWeek(date, { weekStartsOn: 1 }); // Monday
}

/**
 * Get start of month
 * @param date - Reference date
 * @returns Start of month date
 */
export function startOfMonth(date: Date = new Date()): Date {
  return dateFnsStartOfMonth(date);
}

/**
 * Get end of month
 * @param date - Reference date
 * @returns End of month date
 */
export function endOfMonth(date: Date = new Date()): Date {
  return dateFnsEndOfMonth(date);
}

/**
 * Get start of day
 * @param date - Reference date
 * @returns Start of day date
 */
export function getStartOfDay(date: Date = new Date()): Date {
  return startOfDay(date);
}

/**
 * Get end of day
 * @param date - Reference date
 * @returns End of day date
 */
export function getEndOfDay(date: Date = new Date()): Date {
  return endOfDay(date);
}

/**
 * Format date to ISO string (YYYY-MM-DD)
 * @param date - Date to format
 * @returns ISO date string
 */
export function formatDateISO(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Format date for display
 * @param date - Date to format
 * @returns Formatted date string
 */
export function formatDateDisplay(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'MMM dd, yyyy');
}
