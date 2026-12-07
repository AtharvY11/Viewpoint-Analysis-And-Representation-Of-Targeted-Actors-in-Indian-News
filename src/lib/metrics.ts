import { VartaTuple, Polarity, Intensity } from '@/types';

export interface EntityNsi {
  entity: string;
  polarity: Polarity;
  intensity: Intensity;
  nsi: number | null; // null if excluded
}

export interface MetricsSummary {
  totalEntities: number;
  coveragePct: number;
  averageIntensity: number;
  documentNsi: number;
  needsReviewCount: number;
  polarityCounts: {
    positive: number;
    negative: number;
    factual: number;
    none: number;
  };
  intensityCounts: {
    low: number;
    medium: number;
    high: number;
  };
  entityNsiList: EntityNsi[];
}

/**
 * Calculates Net Sentiment Index (NSI) per entity:
 * NSI = sign × (intensity / 3)
 * Positive: +1, Negative: -1, Factual: 0, null: excluded.
 * Low: 1, Medium: 2, High: 3.
 */
export function calculateEntityNsi(t: VartaTuple): number | null {
  if (!t.opinion_on_target_entity || !t.polarity_towards_target_entity || !t.intensity) {
    return null;
  }

  let sign = 0;
  if (t.polarity_towards_target_entity === 'Positive') sign = 1;
  else if (t.polarity_towards_target_entity === 'Negative') sign = -1;
  else if (t.polarity_towards_target_entity === 'Factual') sign = 0;

  let weight = 0;
  if (t.intensity === 'High') weight = 3;
  else if (t.intensity === 'Medium') weight = 2;
  else if (t.intensity === 'Low') weight = 1;

  return (sign * weight) / 3;
}

/**
 * Calculates all summary metrics deterministically.
 */
export function calculateMetrics(tuples: VartaTuple[]): MetricsSummary {
  const totalEntities = tuples.length;
  if (totalEntities === 0) {
    return {
      totalEntities: 0,
      coveragePct: 0,
      averageIntensity: 0,
      documentNsi: 0,
      needsReviewCount: 0,
      polarityCounts: { positive: 0, negative: 0, factual: 0, none: 0 },
      intensityCounts: { low: 0, medium: 0, high: 0 },
      entityNsiList: [],
    };
  }

  let entitiesWithOpinionOn = 0;
  let intensitySum = 0;
  let intensityCount = 0;
  let needsReviewCount = 0;

  const polarityCounts = { positive: 0, negative: 0, factual: 0, none: 0 };
  const intensityCounts = { low: 0, medium: 0, high: 0 };
  const entityNsiList: EntityNsi[] = [];

  const nsiValues: number[] = [];

  for (const t of tuples) {
    if (t.needs_review) needsReviewCount++;

    const hasOpinionOn = !!(t.opinion_on_target_entity && t.opinion_on_target_entity.trim() !== '');
    if (hasOpinionOn) {
      entitiesWithOpinionOn++;
    }

    // Polarity tally
    if (t.polarity_towards_target_entity === 'Positive') polarityCounts.positive++;
    else if (t.polarity_towards_target_entity === 'Negative') polarityCounts.negative++;
    else if (t.polarity_towards_target_entity === 'Factual') polarityCounts.factual++;
    else polarityCounts.none++;

    // Intensity tally
    if (t.intensity === 'High') {
      intensityCounts.high++;
      intensitySum += 3;
      intensityCount++;
    } else if (t.intensity === 'Medium') {
      intensityCounts.medium++;
      intensitySum += 2;
      intensityCount++;
    } else if (t.intensity === 'Low') {
      intensityCounts.low++;
      intensitySum += 1;
      intensityCount++;
    }

    // NSI
    const nsi = calculateEntityNsi(t);
    entityNsiList.push({
      entity: t.target_entity,
      polarity: t.polarity_towards_target_entity,
      intensity: t.intensity,
      nsi,
    });

    if (nsi !== null) {
      nsiValues.push(nsi);
    }
  }

  const coveragePct = Math.round((entitiesWithOpinionOn / totalEntities) * 100);
  const averageIntensity = intensityCount > 0 ? Number((intensitySum / intensityCount).toFixed(2)) : 0;
  const documentNsi = nsiValues.length > 0
    ? Number((nsiValues.reduce((a, b) => a + b, 0) / nsiValues.length).toFixed(2))
    : 0;

  return {
    totalEntities,
    coveragePct,
    averageIntensity,
    documentNsi,
    needsReviewCount,
    polarityCounts,
    intensityCounts,
    entityNsiList,
  };
}

/**
 * Evaluation against ground truth:
 * - Entity token-overlap F1 (≥ 0.5 greedy match)
 * - Polarity Macro-F1 over {Positive, Negative, Factual}
 * - Intensity MAE (Low=1, Med=2, High=3)
 * - Rule violation count
 */
export function evaluatePredictions(
  predicted: VartaTuple[],
  gold: VartaTuple[]
): {
  entityF1: number;
  polarityMacroF1: number;
  intensityMae: number;
  ruleViolations: number;
} {
  if (!gold || gold.length === 0 || !predicted || predicted.length === 0) {
    return { entityF1: 0, polarityMacroF1: 0, intensityMae: 0, ruleViolations: 0 };
  }

  // Token-overlap helper
  const tokenSet = (str: string) => new Set(str.toLowerCase().split(/\s+/).filter(Boolean));
  const tokenF1 = (a: string, b: string) => {
    const setA = tokenSet(a);
    const setB = tokenSet(b);
    let intersection = 0;
    setA.forEach((w) => {
      if (setB.has(w)) intersection++;
    });
    if (setA.size + setB.size === 0) return 0;
    return (2 * intersection) / (setA.size + setB.size);
  };

  let matchedPairs = 0;
  let intensityDiffSum = 0;
  let intensityPairs = 0;

  const polarityConfusion = {
    Positive: { tp: 0, fp: 0, fn: 0 },
    Negative: { tp: 0, fp: 0, fn: 0 },
    Factual: { tp: 0, fp: 0, fn: 0 },
  };

  const intensityVal = (i: Intensity) => (i === 'High' ? 3 : i === 'Medium' ? 2 : i === 'Low' ? 1 : null);

  const matchedGoldIndices = new Set<number>();

  for (const pred of predicted) {
    let bestMatchIdx = -1;
    let bestF1 = 0;

    for (let gIdx = 0; gIdx < gold.length; gIdx++) {
      if (matchedGoldIndices.has(gIdx)) continue;
      const score = tokenF1(pred.target_entity, gold[gIdx].target_entity);
      if (score >= 0.5 && score > bestF1) {
        bestF1 = score;
        bestMatchIdx = gIdx;
      }
    }

    if (bestMatchIdx !== -1) {
      matchedPairs++;
      matchedGoldIndices.add(bestMatchIdx);
      const targetGold = gold[bestMatchIdx];

      // Polarity comparison
      const predPol = pred.polarity_towards_target_entity;
      const goldPol = targetGold.polarity_towards_target_entity;

      if (predPol && predPol in polarityConfusion) {
        if (predPol === goldPol) {
          polarityConfusion[predPol].tp++;
        } else {
          polarityConfusion[predPol].fp++;
        }
      }

      if (goldPol && goldPol in polarityConfusion && predPol !== goldPol) {
        polarityConfusion[goldPol].fn++;
      }

      // Intensity MAE
      const pInt = intensityVal(pred.intensity);
      const gInt = intensityVal(targetGold.intensity);
      if (pInt !== null && gInt !== null) {
        intensityDiffSum += Math.abs(pInt - gInt);
        intensityPairs++;
      }
    }
  }

  const precision = matchedPairs / (predicted.length || 1);
  const recall = matchedPairs / (gold.length || 1);
  const entityF1 = precision + recall > 0 ? Number(((2 * precision * recall) / (precision + recall)).toFixed(3)) : 0;

  // Polarity Macro-F1 over classes present in gold or prediction
  const classF1s: number[] = [];
  (['Positive', 'Negative', 'Factual'] as const).forEach((cls) => {
    const { tp, fp, fn } = polarityConfusion[cls];
    if (tp + fp + fn === 0) return; // Skip unrepresented classes
    const p = tp + fp > 0 ? tp / (tp + fp) : 0;
    const r = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = p + r > 0 ? (2 * p * r) / (p + r) : 0;
    classF1s.push(f1);
  });
  const polarityMacroF1 = classF1s.length > 0
    ? Number((classF1s.reduce((a, b) => a + b, 0) / classF1s.length).toFixed(3))
    : 0;

  const intensityMae = intensityPairs > 0 ? Number((intensityDiffSum / intensityPairs).toFixed(2)) : 0;

  const ruleViolations = predicted.filter(
    (t) => !t.opinion_on_target_entity && (t.polarity_towards_target_entity || t.intensity)
  ).length;

  return {
    entityF1,
    polarityMacroF1,
    intensityMae,
    ruleViolations,
  };
}

/**
 * Generates deterministic natural-language "Text Twin" summary paragraphs.
 */
export function generateTextTwin(
  title: string,
  tuples: VartaTuple[],
  metrics: MetricsSummary
): string {
  if (tuples.length === 0) {
    return 'No stakeholders or opinions were detected in this document.';
  }

  const sentimentDesc =
    metrics.documentNsi > 0.2
      ? 'favourably framed overall with positive editorial sentiment'
      : metrics.documentNsi < -0.2
      ? 'critically framed overall with prevalent negative scrutiny'
      : 'predominantly balanced or factual in rhetorical tone';

  let text = `Analysis of "${title}" detected ${metrics.totalEntities} key stakeholder${
    metrics.totalEntities > 1 ? 's' : ''
  }. The document exhibits an overall Net Sentiment Index (NSI) of ${metrics.documentNsi > 0 ? '+' : ''}${
    metrics.documentNsi
  }, indicating a narrative that is ${sentimentDesc}. Approximately ${metrics.coveragePct}% of stakeholders are subject to external evaluative opinion, with an average intensity of ${metrics.averageIntensity} out of 3.0.\n\n`;

  const details = tuples.map((t) => {
    if (!t.opinion_on_target_entity) {
      return `${t.target_entity} is quoted expressing direct stances ("${t.opinion_by_target_entity.slice(0, 70)}..."), but receives no evaluative framing from other sources.`;
    }
    return `${t.target_entity} is framed ${t.polarity_towards_target_entity}ly with ${t.intensity} intensity ("${t.opinion_on_target_entity.slice(0, 80)}...").`;
  });

  return text + details.join(' ');
}
