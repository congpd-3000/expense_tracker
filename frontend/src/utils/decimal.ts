import Decimal from 'decimal.js';

/**
 * Format a decimal amount for display with 2 decimal places
 * @param amount - Amount as string or number
 * @returns Formatted string (e.g., "1,234.56")
 */
export function formatAmount(amount: string | number): string {
  const decimal = new Decimal(amount);
  return decimal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Add two decimal amounts with precision
 * @param a - First amount
 * @param b - Second amount
 * @returns Sum as string
 */
export function addAmounts(a: string | number, b: string | number): string {
  const decimalA = new Decimal(a);
  const decimalB = new Decimal(b);
  return decimalA.plus(decimalB).toFixed(2);
}

/**
 * Subtract two decimal amounts with precision
 * @param a - First amount
 * @param b - Second amount
 * @returns Difference as string
 */
export function subtractAmounts(a: string | number, b: string | number): string {
  const decimalA = new Decimal(a);
  const decimalB = new Decimal(b);
  return decimalA.minus(decimalB).toFixed(2);
}

/**
 * Validate amount format (positive, max 2 decimals)
 * @param amount - Amount to validate
 * @returns True if valid
 */
export function isValidAmount(amount: string): boolean {
  try {
    const decimal = new Decimal(amount);
    // Check if positive and has at most 2 decimal places
    return decimal.isPositive() && decimal.decimalPlaces() <= 2;
  } catch {
    return false;
  }
}

/**
 * Parse amount from string to Decimal
 * @param amount - Amount string
 * @returns Decimal instance
 */
export function parseAmount(amount: string): Decimal {
  return new Decimal(amount);
}
