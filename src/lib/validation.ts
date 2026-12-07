import { VartaTuple, Polarity, Intensity } from '@/types';

export interface TupleValidationResult {
  valid: boolean;
  violations: string[];
}

/**
 * Validates a 5-tuple strictly according to §1 rules:
 * 1. If opinion_by_target_entity or opinion_on_target_entity is absent -> empty string "" (never null).
 * 2. If opinion_on_target_entity == "" -> polarity AND intensity MUST be null.
 * 3. Intensity maps to Low=1, Medium=2, High=3, or null.
 * 4. Polarity must be "Positive" | "Negative" | "Factual" | null.
 */
export function validateTuple(t: Partial<VartaTuple>): TupleValidationResult {
  const violations: string[] = [];

  if (!t.target_entity || typeof t.target_entity !== 'string' || t.target_entity.trim() === '') {
    violations.push('target_entity is required and cannot be empty.');
  }

  // Opinion by must be string, never null/undefined
  if (t.opinion_by_target_entity === null || t.opinion_by_target_entity === undefined) {
    violations.push('opinion_by_target_entity cannot be null or undefined (must be a string).');
  }

  // Opinion on must be string, never null/undefined
  if (t.opinion_on_target_entity === null || t.opinion_on_target_entity === undefined) {
    violations.push('opinion_on_target_entity cannot be null or undefined (must be a string).');
  }

  const opinionOn = (t.opinion_on_target_entity || '').trim();

  // Rule: If opinion_on_target_entity == "" -> polarity AND intensity MUST be null
  if (opinionOn === '') {
    if (t.polarity_towards_target_entity !== null && t.polarity_towards_target_entity !== undefined) {
      violations.push('When opinion_on_target_entity is empty, polarity_towards_target_entity MUST be null.');
    }
    if (t.intensity !== null && t.intensity !== undefined) {
      violations.push('When opinion_on_target_entity is empty, intensity MUST be null.');
    }
  } else {
    // If opinion_on exists, polarity must be valid
    const validPolarities: Polarity[] = ['Positive', 'Negative', 'Factual'];
    if (!t.polarity_towards_target_entity || !validPolarities.includes(t.polarity_towards_target_entity)) {
      violations.push('When opinion_on_target_entity is present, polarity must be Positive, Negative, or Factual.');
    }

    const validIntensities: Intensity[] = ['High', 'Medium', 'Low'];
    if (!t.intensity || !validIntensities.includes(t.intensity)) {
      violations.push('When opinion_on_target_entity is present, intensity must be High, Medium, or Low.');
    }
  }

  return {
    valid: violations.length === 0,
    violations,
  };
}

/**
 * Normalises a 5-tuple:
 * - Trims strings
 * - Converts null/undefined opinion strings to ""
 * - Enforces null polarity and intensity if opinion_on is ""
 */
export function normaliseTuple(t: Partial<VartaTuple>): VartaTuple {
  const target_entity = (t.target_entity || '').trim();
  const opinion_by = (t.opinion_by_target_entity || '').trim();
  const opinion_on = (t.opinion_on_target_entity || '').trim();

  if (opinion_on === '') {
    return {
      target_entity,
      opinion_by_target_entity: opinion_by,
      opinion_on_target_entity: '',
      polarity_towards_target_entity: null,
      intensity: null,
      confidence: t.confidence,
      needs_review: t.needs_review ?? false,
    };
  }

  let polarity: Polarity = null;
  if (t.polarity_towards_target_entity === 'Positive' || t.polarity_towards_target_entity === 'Negative' || t.polarity_towards_target_entity === 'Factual') {
    polarity = t.polarity_towards_target_entity;
  }

  let intensity: Intensity = null;
  if (t.intensity === 'High' || t.intensity === 'Medium' || t.intensity === 'Low') {
    intensity = t.intensity;
  }

  return {
    target_entity,
    opinion_by_target_entity: opinion_by,
    opinion_on_target_entity: opinion_on,
    polarity_towards_target_entity: polarity,
    intensity: intensity,
    confidence: t.confidence,
    needs_review: t.needs_review ?? false,
  };
}
