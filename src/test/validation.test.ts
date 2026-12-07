import { describe, it, expect } from 'vitest';
import { validateTuple, normaliseTuple } from '../lib/validation';

describe('Tuple Validation (§1 Rules)', () => {
  it('passes for a valid 5-tuple with positive framing', () => {
    const res = validateTuple({
      target_entity: 'Ministry of Finance',
      opinion_by_target_entity: 'Targeted fuel tax rationalization will control inflation',
      opinion_on_target_entity: 'An ambitious fiscal roadmap',
      polarity_towards_target_entity: 'Positive',
      intensity: 'Medium',
    });
    expect(res.valid).toBe(true);
    expect(res.violations).toHaveLength(0);
  });

  it('fails if target_entity is empty or missing', () => {
    const res = validateTuple({
      target_entity: '',
      opinion_by_target_entity: 'Claim',
      opinion_on_target_entity: 'Framing',
      polarity_towards_target_entity: 'Negative',
      intensity: 'High',
    });
    expect(res.valid).toBe(false);
    expect(res.violations).toContain('target_entity is required and cannot be empty.');
  });

  it('enforces that opinion_by cannot be null (must be string)', () => {
    const res = validateTuple({
      target_entity: 'Reserve Bank of India',
      opinion_by_target_entity: null as any,
      opinion_on_target_entity: '',
      polarity_towards_target_entity: null,
      intensity: null,
    });
    expect(res.valid).toBe(false);
    expect(res.violations).toContain('opinion_by_target_entity cannot be null or undefined (must be a string).');
  });

  it('STRICT §1 RULE: If opinion_on == "", polarity AND intensity MUST be null', () => {
    // Violation case 1: polarity is present when opinion_on is empty
    const res1 = validateTuple({
      target_entity: 'Reserve Bank of India',
      opinion_by_target_entity: 'Inflation is moderating',
      opinion_on_target_entity: '',
      polarity_towards_target_entity: 'Positive',
      intensity: null,
    });
    expect(res1.valid).toBe(false);
    expect(res1.violations).toContain('When opinion_on_target_entity is empty, polarity_towards_target_entity MUST be null.');

    // Violation case 2: intensity is present when opinion_on is empty
    const res2 = validateTuple({
      target_entity: 'Reserve Bank of India',
      opinion_by_target_entity: 'Inflation is moderating',
      opinion_on_target_entity: '',
      polarity_towards_target_entity: null,
      intensity: 'High',
    });
    expect(res2.valid).toBe(false);
    expect(res2.violations).toContain('When opinion_on_target_entity is empty, intensity MUST be null.');

    // Valid case: both are null
    const resValid = validateTuple({
      target_entity: 'Reserve Bank of India',
      opinion_by_target_entity: 'Inflation is moderating',
      opinion_on_target_entity: '',
      polarity_towards_target_entity: null,
      intensity: null,
    });
    expect(resValid.valid).toBe(true);
  });

  it('normaliseTuple trims strings and forces null polarity/intensity when opinion_on is empty', () => {
    const norm = normaliseTuple({
      target_entity: '  वित्त मंत्रालय  ',
      opinion_by_target_entity: '  बजट आवंटन  ',
      opinion_on_target_entity: '   ',
      polarity_towards_target_entity: 'Positive',
      intensity: 'High',
    });

    expect(norm.target_entity).toBe('वित्त मंत्रालय');
    expect(norm.opinion_by_target_entity).toBe('बजट आवंटन');
    expect(norm.opinion_on_target_entity).toBe('');
    expect(norm.polarity_towards_target_entity).toBeNull();
    expect(norm.intensity).toBeNull();
  });
});
