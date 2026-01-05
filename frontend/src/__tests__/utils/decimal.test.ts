import { describe, it, expect } from 'vitest';
import {
  formatAmount,
  addAmounts,
  subtractAmounts,
  isValidAmount,
  parseAmount,
} from '../../utils/decimal';

// T048: Unit test for decimal formatting
describe('Decimal Utilities', () => {
  describe('formatAmount', () => {
    it('formats integer amounts with 2 decimal places', () => {
      expect(formatAmount('100')).toBe('100.00');
      expect(formatAmount('1000')).toBe('1,000.00');
      expect(formatAmount('1000000')).toBe('1,000,000.00');
    });

    it('formats decimal amounts with 2 decimal places', () => {
      expect(formatAmount('100.5')).toBe('100.50');
      expect(formatAmount('100.99')).toBe('100.99');
      expect(formatAmount('1234.56')).toBe('1,234.56');
    });

    it('adds thousand separators (commas)', () => {
      expect(formatAmount('1234.56')).toBe('1,234.56');
      expect(formatAmount('1234567.89')).toBe('1,234,567.89');
      expect(formatAmount('9999999999.99')).toBe('9,999,999,999.99');
    });

    it('rounds to 2 decimal places', () => {
      expect(formatAmount('100.999')).toBe('101.00');
      expect(formatAmount('100.001')).toBe('100.00');
      expect(formatAmount('100.556')).toBe('100.56');
    });

    it('handles zero', () => {
      expect(formatAmount('0')).toBe('0.00');
      expect(formatAmount('0.00')).toBe('0.00');
    });

    it('handles small decimal amounts', () => {
      expect(formatAmount('0.01')).toBe('0.01');
      expect(formatAmount('0.99')).toBe('0.99');
      expect(formatAmount('0.5')).toBe('0.50');
    });

    it('preserves precision for large amounts', () => {
      expect(formatAmount('5000000.00')).toBe('5,000,000.00');
      expect(formatAmount('9999999999.99')).toBe('9,999,999,999.99');
    });

    it('handles string inputs without leading zeros', () => {
      expect(formatAmount('50')).toBe('50.00');
      expect(formatAmount('50.5')).toBe('50.50');
    });

    it('throws error for invalid input', () => {
      expect(() => formatAmount('abc')).toThrow();
      expect(() => formatAmount('')).toThrow();
    });

    it('handles negative numbers (for display purposes)', () => {
      expect(formatAmount('-100')).toBe('-100.00');
      expect(formatAmount('-1234.56')).toBe('-1,234.56');
    });
  });

  describe('addAmounts', () => {
    it('adds two positive amounts', () => {
      expect(addAmounts('100.50', '50.25')).toBe('150.75');
      expect(addAmounts('1000.00', '500.00')).toBe('1500.00');
    });

    it('adds multiple decimal amounts precisely', () => {
      expect(addAmounts('0.1', '0.2')).toBe('0.30');
      expect(addAmounts('0.01', '0.02')).toBe('0.03');
    });

    it('handles zero', () => {
      expect(addAmounts('100.00', '0')).toBe('100.00');
      expect(addAmounts('0', '50.00')).toBe('50.00');
      expect(addAmounts('0', '0')).toBe('0.00');
    });

    it('adds large amounts without precision loss', () => {
      expect(addAmounts('5000000.00', '3000000.00')).toBe('8000000.00');
      expect(addAmounts('9999999.99', '0.01')).toBe('10000000.00');
    });

    it('preserves 2 decimal places', () => {
      expect(addAmounts('100.5', '50.3')).toBe('150.80');
      expect(addAmounts('10', '20')).toBe('30.00');
    });

    it('throws error for invalid inputs', () => {
      expect(() => addAmounts('abc', '100')).toThrow();
      expect(() => addAmounts('100', 'xyz')).toThrow();
    });
  });

  describe('subtractAmounts', () => {
    it('subtracts two positive amounts', () => {
      expect(subtractAmounts('100.50', '50.25')).toBe('50.25');
      expect(subtractAmounts('1000.00', '500.00')).toBe('500.00');
    });

    it('subtracts decimal amounts precisely', () => {
      expect(subtractAmounts('0.3', '0.1')).toBe('0.20');
      expect(subtractAmounts('1.00', '0.99')).toBe('0.01');
    });

    it('handles zero result', () => {
      expect(subtractAmounts('100.00', '100.00')).toBe('0.00');
    });

    it('handles zero operands', () => {
      expect(subtractAmounts('100.00', '0')).toBe('100.00');
      expect(subtractAmounts('0', '0')).toBe('0.00');
    });

    it('returns negative result when second amount is larger', () => {
      expect(subtractAmounts('50.00', '100.00')).toBe('-50.00');
    });

    it('subtracts large amounts without precision loss', () => {
      expect(subtractAmounts('5000000.00', '3000000.00')).toBe('2000000.00');
      expect(subtractAmounts('9999999.99', '0.01')).toBe('9999999.98');
    });

    it('preserves 2 decimal places', () => {
      expect(subtractAmounts('100.5', '50.3')).toBe('50.20');
      expect(subtractAmounts('100', '30')).toBe('70.00');
    });

    it('throws error for invalid inputs', () => {
      expect(() => subtractAmounts('abc', '100')).toThrow();
      expect(() => subtractAmounts('100', 'xyz')).toThrow();
    });
  });

  describe('isValidAmount', () => {
    it('accepts valid positive amounts', () => {
      expect(isValidAmount('100')).toBe(true);
      expect(isValidAmount('100.00')).toBe(true);
      expect(isValidAmount('100.5')).toBe(true);
      expect(isValidAmount('100.99')).toBe(true);
    });

    it('accepts minimum valid amount', () => {
      expect(isValidAmount('0.01')).toBe(true);
    });

    it('accepts maximum valid amount', () => {
      expect(isValidAmount('9999999999.99')).toBe(true);
    });

    it('accepts amounts with 1 decimal place', () => {
      expect(isValidAmount('50.5')).toBe(true);
    });

    it('accepts amounts with no decimal places', () => {
      expect(isValidAmount('100')).toBe(true);
      expect(isValidAmount('5000')).toBe(true);
    });

    it('rejects negative amounts', () => {
      expect(isValidAmount('-100')).toBe(false);
      expect(isValidAmount('-0.01')).toBe(false);
    });

    it('rejects zero', () => {
      expect(isValidAmount('0')).toBe(false);
      expect(isValidAmount('0.00')).toBe(false);
    });

    it('rejects amounts with more than 2 decimal places', () => {
      expect(isValidAmount('100.999')).toBe(false);
      expect(isValidAmount('100.001')).toBe(false);
      expect(isValidAmount('0.123')).toBe(false);
    });

    it('rejects amounts exceeding maximum', () => {
      expect(isValidAmount('10000000000')).toBe(false);
      expect(isValidAmount('10000000000.00')).toBe(false);
    });

    it('rejects invalid strings', () => {
      expect(isValidAmount('abc')).toBe(false);
      expect(isValidAmount('')).toBe(false);
      expect(isValidAmount('100.5.5')).toBe(false);
    });

    it('rejects amounts with special characters', () => {
      expect(isValidAmount('$100')).toBe(false);
      expect(isValidAmount('100$')).toBe(false);
      expect(isValidAmount('1,000')).toBe(false); // Comma not allowed in input
    });

    it('rejects amounts with spaces', () => {
      expect(isValidAmount('100 ')).toBe(false);
      expect(isValidAmount(' 100')).toBe(false);
      expect(isValidAmount('100 .00')).toBe(false);
    });
  });

  describe('parseAmount', () => {
    it('parses valid amount strings to Decimal', () => {
      const result = parseAmount('100.50');
      expect(result.toString()).toBe('100.50');
    });

    it('parses integer strings', () => {
      const result = parseAmount('100');
      expect(result.toString()).toBe('100');
    });

    it('parses amounts with 1 decimal place', () => {
      const result = parseAmount('50.5');
      expect(result.toString()).toBe('50.5');
    });

    it('parses zero', () => {
      const result = parseAmount('0');
      expect(result.toString()).toBe('0');
    });

    it('parses small decimals', () => {
      const result = parseAmount('0.01');
      expect(result.toString()).toBe('0.01');
    });

    it('parses large amounts', () => {
      const result = parseAmount('9999999999.99');
      expect(result.toString()).toBe('9999999999.99');
    });

    it('throws error for invalid input', () => {
      expect(() => parseAmount('abc')).toThrow();
      expect(() => parseAmount('')).toThrow();
      expect(() => parseAmount('100.5.5')).toThrow();
    });

    it('returns Decimal instance', () => {
      const result = parseAmount('100.50');
      expect(result.constructor.name).toBe('Decimal');
    });
  });

  describe('Precision tests (avoiding floating-point errors)', () => {
    it('handles 0.1 + 0.2 correctly', () => {
      // JavaScript: 0.1 + 0.2 = 0.30000000000000004
      // Decimal.js: 0.1 + 0.2 = 0.3
      expect(addAmounts('0.1', '0.2')).toBe('0.30');
    });

    it('handles repeated additions without drift', () => {
      let sum = '0';
      for (let i = 0; i < 10; i++) {
        sum = addAmounts(sum, '0.1');
      }
      expect(sum).toBe('1.00');
    });

    it('handles large amount calculations', () => {
      const largeAmount = '9999999.99';
      const result = addAmounts(largeAmount, '0.01');
      expect(result).toBe('10000000.00');
    });

    it('handles subtraction precision', () => {
      expect(subtractAmounts('1.00', '0.99')).toBe('0.01');
      expect(subtractAmounts('10.00', '9.99')).toBe('0.01');
    });
  });

  describe('Edge cases', () => {
    it('handles amounts at boundary (9,999,999,999.99)', () => {
      const max = '9999999999.99';
      expect(isValidAmount(max)).toBe(true);
      expect(formatAmount(max)).toBe('9,999,999,999.99');
    });

    it('handles amounts just over boundary', () => {
      const overMax = '10000000000.00';
      expect(isValidAmount(overMax)).toBe(false);
    });

    it('handles minimum valid amount (0.01)', () => {
      const min = '0.01';
      expect(isValidAmount(min)).toBe(true);
      expect(formatAmount(min)).toBe('0.01');
    });

    it('handles very small invalid amount (0.001)', () => {
      expect(isValidAmount('0.001')).toBe(false);
    });
  });
});
