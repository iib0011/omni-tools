import { describe, expect, it } from 'vitest';
import { calculateTransferSeconds, formatTransferDuration } from './service';

describe('data transfer time', () => {
  it('distinguishes decimal bytes from bits per second', () => {
    expect(
      calculateTransferSeconds({
        size: '1',
        sizeUnit: 'GB',
        rate: '100',
        rateUnit: 'Mbps'
      })
    ).toBe(80);
  });

  it('supports binary sizes and byte rates', () => {
    expect(
      calculateTransferSeconds({
        size: '1',
        sizeUnit: 'GiB',
        rate: '1',
        rateUnit: 'GB/s'
      })
    ).toBeCloseTo(1.073741824);
  });

  it('rejects empty, negative, zero rate, and non-finite values', () => {
    const input = {
      size: '1',
      sizeUnit: 'GB',
      rate: '100',
      rateUnit: 'Mbps'
    } as const;
    expect(calculateTransferSeconds({ ...input, size: '' })).toBeNull();
    expect(calculateTransferSeconds({ ...input, size: '-1' })).toBeNull();
    expect(calculateTransferSeconds({ ...input, rate: '0' })).toBeNull();
    expect(calculateTransferSeconds({ ...input, rate: 'Infinity' })).toBeNull();
  });

  it('formats a readable duration across days and sub-second values', () => {
    expect(formatTransferDuration(90061)).toBe(
      '1 day 1 hour 1 minute 1 second'
    );
    expect(formatTransferDuration(0.25)).toBe('0.25 seconds');
    expect(formatTransferDuration(0)).toBe('0 seconds');
  });
});
