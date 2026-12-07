import { describe, it, expect } from 'vitest';
import { findSpanOffset, normalizeNfc } from '../lib/spans';

describe('Hindi NFC Span Matching & Normalization (§10 & §14)', () => {
  it('locates exact substrings in Hindi Devanagari text with matras and conjuncts', () => {
    const document = 'भारतीय रेलवे ने दावा किया कि नई सुरक्षा प्रणालियों से यात्रा समय घटेगा।';
    const target = 'नई सुरक्षा प्रणालियों से यात्रा समय घटेगा';

    const span = findSpanOffset(document, target);
    expect(span).not.toBeNull();
    if (span) {
      expect(document.substring(span.start, span.end)).toBe(target);
    }
  });

  it('handles NFC normalized Devanagari characters with punctuation danda', () => {
    const document = 'किसान संयुक्त मोर्चा ने बजट आवंटन को निराशाजनक फैसला बताया।';
    const target = 'बजट आवंटन को निराशाजनक फैसला बताया';

    const span = findSpanOffset(document, target);
    expect(span).not.toBeNull();
  });

  it('returns null for paraphrased opinions not literally present in text', () => {
    const document = 'The Ministry announced a large tax break for businesses.';
    const paraphrased = 'a massive subsidy plan for foreign corporations';

    const span = findSpanOffset(document, paraphrased);
    expect(span).toBeNull();
  });
});
