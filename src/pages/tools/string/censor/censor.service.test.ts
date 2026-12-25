import { describe, expect, it } from 'vitest';
import { censorText } from './service';
import { InitialValuesType } from './types';

const createOptions = (
  overrides: Partial<InitialValuesType> = {}
): InitialValuesType => ({
  wordsToCensor: 'secret',
  censoredBySymbol: true,
  censorSymbol: '*',
  eachLetter: true,
  censorWord: '',
  ...overrides
});

describe('censorText', () => {
  it('should censor whole words only, ignoring case', () => {
    expect(censorText('A Secret, a secretary', createOptions())).toBe(
      'A ******, a secretary'
    );
  });

  it('should censor words that are not written in Latin letters', () => {
    expect(
      censorText('это секрет', createOptions({ wordsToCensor: 'секрет' }))
    ).toBe('это ******');
    expect(
      censorText(
        'यह गुप्त है',
        createOptions({ wordsToCensor: 'गुप्त', eachLetter: false })
      )
    ).toBe('यह * है');
  });

  it('should censor words that start or end with an accented letter', () => {
    expect(
      censorText('un été chaud', createOptions({ wordsToCensor: 'été' }))
    ).toBe('un *** chaud');
  });

  it('should not censor a part of a word with an accented letter', () => {
    expect(
      censorText('deux cafés', createOptions({ wordsToCensor: 'caf' }))
    ).toBe('deux cafés');
  });

  it('should censor words that end with a symbol', () => {
    expect(
      censorText('I like C++ a lot', createOptions({ wordsToCensor: 'C++' }))
    ).toBe('I like *** a lot');
  });

  it('should use a dollar sign like any other symbol', () => {
    expect(censorText('my secret', createOptions({ censorSymbol: '$' }))).toBe(
      'my $$$$$$'
    );
  });

  it('should insert the replacement word as it is', () => {
    expect(
      censorText(
        'my secret',
        createOptions({ censoredBySymbol: false, censorWord: "[$'$&]" })
      )
    ).toBe("my [$'$&]");
  });
});
