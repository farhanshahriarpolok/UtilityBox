import { describe, expect, it } from 'vitest';
import { calculateSizeDelta, formatBytes } from '@/utils/formatBytes';

describe('formatBytes', () => {
  it('formats zero, bytes, KB, and MB cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(-10)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(2 * 1024 * 1024)).toBe('2.00 MB');
  });
});

describe('calculateSizeDelta', () => {
  it('calculates savings when output is smaller', () => {
    expect(calculateSizeDelta(1000, 400)).toEqual({
      deltaBytes: 600,
      percentChange: 60,
      isSmaller: true,
      isLarger: false,
      isEqual: false,
    });
  });

  it('calculates increase when output is larger', () => {
    expect(calculateSizeDelta(1000, 1250)).toEqual({
      deltaBytes: -250,
      percentChange: 25,
      isSmaller: false,
      isLarger: true,
      isEqual: false,
    });
  });

  it('handles equal sizes and zero original size', () => {
    expect(calculateSizeDelta(500, 500)).toEqual({
      deltaBytes: 0,
      percentChange: 0,
      isSmaller: false,
      isLarger: false,
      isEqual: true,
    });
    expect(calculateSizeDelta(0, 100).percentChange).toBe(0);
  });
});
