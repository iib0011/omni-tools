import { describe, expect, it } from 'vitest';
import { censorText } from './service';

describe('censor text containing Han characters', () => {
  const settings = {
    wordsToCensor: '機密\n地址',
    censoredBySymbol: true,
    censorSymbol: '█',
    eachLetter: true,
    censorWord: '已遮蔽'
  };

  it('matches terms without whitespace and masks one symbol per character', () => {
    expect(censorText('請勿轉寄機密資料或地址。', settings)).toBe(
      '請勿轉寄██資料或██。'
    );
    expect(censorText('𠮷田', { ...settings, wordsToCensor: '𠮷田' })).toBe(
      '██'
    );
  });

  it('preserves whole-word matching for English', () => {
    expect(
      censorText('mail email MAIL', {
        ...settings,
        wordsToCensor: 'mail',
        censoredBySymbol: false
      })
    ).toBe('已遮蔽 email 已遮蔽');
  });
});
