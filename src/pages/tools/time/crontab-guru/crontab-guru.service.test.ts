import { expect, describe, it } from 'vitest';
import { validateCrontab, explainCrontab, main } from './service';

describe('crontab-guru service', () => {
  it('validates correct crontab expressions', () => {
    expect(validateCrontab('35 16 * * 0-5')).toBe(true);
    expect(validateCrontab('* * * * *')).toBe(true);
    expect(validateCrontab('0 12 1 * *')).toBe(true);
  });

  it('invalidates incorrect crontab expressions', () => {
    expect(validateCrontab('invalid expression')).toBe(false);
    expect(validateCrontab('61 24 * * *')).toBe(false);
  });

  it('explains valid crontab expressions', () => {
    expect(explainCrontab('35 16 * * 0-5')).toMatch(/At 04:35 PM/);
    expect(explainCrontab('* * * * *')).toMatch(/Every minute/);
  });

  it('returns error for invalid crontab explanation', () => {
    expect(main('invalid expression')).toContain(
      'Invalid crontab expression: "invalid expression"'
    );
  });

  it('uses Traditional Chinese for zh-TW', () => {
    const previous = localStorage.getItem('lang');
    try {
      localStorage.setItem('lang', 'zh-TW');
      expect(explainCrontab('*/5 * * * *')).toContain('每 5 分鐘');
    } finally {
      if (previous === null) localStorage.removeItem('lang');
      else localStorage.setItem('lang', previous);
    }
  });
});
