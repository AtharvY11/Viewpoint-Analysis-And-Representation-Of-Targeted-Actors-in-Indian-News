import { describe, it, expect } from 'vitest';
import { calculateEntityNsi, calculateMetrics, evaluatePredictions } from '../lib/metrics';
import { VartaTuple } from '../types';

describe('Metrics Calculation Engine (§7.3 & §7.4)', () => {
  it('calculates individual entity NSI correctly according to formula', () => {
    // Positive with High intensity (3) -> +1 * (3/3) = +1.0
    const posHigh: VartaTuple = {
      target_entity: 'Ministry',
      opinion_by_target_entity: '',
      opinion_on_target_entity: 'Excellent progress',
      polarity_towards_target_entity: 'Positive',
      intensity: 'High',
    };
    expect(calculateEntityNsi(posHigh)).toBe(1.0);

    // Negative with Medium intensity (2) -> -1 * (2/3) = -0.666...
    const negMed: VartaTuple = {
      target_entity: 'Opposition',
      opinion_by_target_entity: '',
      opinion_on_target_entity: 'Severe failure',
      polarity_towards_target_entity: 'Negative',
      intensity: 'Medium',
    };
    expect(calculateEntityNsi(negMed)).toBeCloseTo(-0.667, 2);

    // Factual -> 0 * (weight/3) = 0
    const factLow: VartaTuple = {
      target_entity: 'Committee',
      opinion_by_target_entity: '',
      opinion_on_target_entity: 'Submitted report',
      polarity_towards_target_entity: 'Factual',
      intensity: 'Low',
    };
    expect(calculateEntityNsi(factLow)).toBe(0);

    // Empty opinion_on -> null (excluded)
    const noOp: VartaTuple = {
      target_entity: 'Observer',
      opinion_by_target_entity: 'Comment',
      opinion_on_target_entity: '',
      polarity_towards_target_entity: null,
      intensity: null,
    };
    expect(calculateEntityNsi(noOp)).toBeNull();
  });

  it('computes Document NSI, coverage, and intensity averages', () => {
    const tuples: VartaTuple[] = [
      {
        target_entity: 'A',
        opinion_by_target_entity: '',
        opinion_on_target_entity: 'Praise',
        polarity_towards_target_entity: 'Positive',
        intensity: 'High', // +1.0
      },
      {
        target_entity: 'B',
        opinion_by_target_entity: '',
        opinion_on_target_entity: 'Critique',
        polarity_towards_target_entity: 'Negative',
        intensity: 'Low', // -0.333
      },
      {
        target_entity: 'C',
        opinion_by_target_entity: 'Speech',
        opinion_on_target_entity: '',
        polarity_towards_target_entity: null,
        intensity: null, // Excluded from NSI
      },
    ];

    const metrics = calculateMetrics(tuples);
    expect(metrics.totalEntities).toBe(3);
    expect(metrics.coveragePct).toBe(67); // 2 out of 3 = 67%
    expect(metrics.averageIntensity).toBe(2.0); // (3 + 1) / 2 = 2.0
    expect(metrics.documentNsi).toBeCloseTo(0.33, 2); // (1.0 - 0.333) / 2 = 0.33
  });

  it('evaluates predictions vs ground truth with token-overlap F1', () => {
    const gold: VartaTuple[] = [
      {
        target_entity: 'Ministry of Finance',
        opinion_by_target_entity: '',
        opinion_on_target_entity: 'Lauded budget',
        polarity_towards_target_entity: 'Positive',
        intensity: 'High',
      },
    ];

    const pred: VartaTuple[] = [
      {
        target_entity: 'Ministry of Finance',
        opinion_by_target_entity: '',
        opinion_on_target_entity: 'Lauded budget',
        polarity_towards_target_entity: 'Positive',
        intensity: 'High',
      },
    ];

    const evalResult = evaluatePredictions(pred, gold);
    expect(evalResult.entityF1).toBe(1.0);
    expect(evalResult.polarityMacroF1).toBe(1.0);
    expect(evalResult.intensityMae).toBe(0);
    expect(evalResult.ruleViolations).toBe(0);
  });
});
