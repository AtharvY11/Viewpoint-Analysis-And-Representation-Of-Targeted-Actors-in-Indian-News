import { describe, it, expect } from 'vitest';
import { analyzeScript } from '../lib/scriptDetection';

describe('Script & Language Detection Rules', () => {
  it('detects English Latin script', () => {
    const text = 'The Ministry of Finance announced an ambitious fiscal roadmap today.';
    const res = analyzeScript(text);
    expect(res.detectedLanguage).toBe('English');
    expect(res.hasUnsupportedScript).toBe(false);
  });

  it('detects Hindi Devanagari script', () => {
    const text = 'वित्त मंत्रालय ने आज संसद में घोषणा की कि पूंजीगत व्यय बढ़ाया जाएगा।';
    const res = analyzeScript(text);
    expect(res.detectedLanguage).toBe('Hindi');
    expect(res.hasUnsupportedScript).toBe(false);
  });

  it('blocks analysis if >20% characters are Bengali, Tamil, or Telugu', () => {
    // Bengali text
    const bengaliText = 'অর্থমন্ত্রক আজ সংসদে বাজেট পেশ করেছে এবং এটি অত্যন্ত প্রশংসনীয়।';
    const res = analyzeScript(bengaliText);
    expect(res.hasUnsupportedScript).toBe(true);
    expect(res.unsupportedMessage).toBe('VARTA currently supports English and Hindi. Support for other Indian languages is planned.');
  });

  it('identifies romanised Hinglish patterns with helpful hint', () => {
    const hinglish = 'Sarkar ne kaha ki hum inflation ko swiftly control karenge lekin opposition ne bola ki yeh theek nahi hai.';
    const res = analyzeScript(hinglish);
    expect(res.isHinglish).toBe(true);
    expect(res.hinglishHint).toBe('Hindi works best in Devanagari script.');
  });
});
