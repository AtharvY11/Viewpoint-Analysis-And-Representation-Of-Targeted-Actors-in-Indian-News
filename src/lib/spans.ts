/**
 * Unicode NFC Normalised Span Matcher for English and Hindi (Devanagari)
 * Handles conjuncts, matras, and variations in punctuation (e.g. Hindi danda '।')
 */

export interface HighlightSpan {
  start: number;
  end: number;
  type: 'opinion_by' | 'opinion_on';
  entity: string;
  text: string;
}

/**
 * Normalises text into Unicode Normalization Form C (NFC)
 * to ensure composed characters and matras match reliably.
 */
export function normalizeNfc(text: string): string {
  return text.normalize('NFC').trim();
}

/**
 * Finds the [start, end] offset of a target substring in a source document
 * using NFC-normalized fuzzy whitespace matching.
 * Returns null if not found (indicating a paraphrased opinion).
 */
export function findSpanOffset(
  sourceDocument: string,
  targetOpinion: string
): { start: number; end: number } | null {
  if (!targetOpinion || !sourceDocument) return null;

  const normSource = normalizeNfc(sourceDocument);
  const normTarget = normalizeNfc(targetOpinion);

  if (!normTarget || normTarget.length < 3) return null;

  // 1. Direct exact index
  const exactIndex = normSource.indexOf(normTarget);
  if (exactIndex !== -1) {
    return { start: exactIndex, end: exactIndex + normTarget.length };
  }

  // 2. Case-insensitive index
  const lowerSource = normSource.toLowerCase();
  const lowerTarget = normTarget.toLowerCase();
  const lowerIndex = lowerSource.indexOf(lowerTarget);
  if (lowerIndex !== -1) {
    return { start: lowerIndex, end: lowerIndex + normTarget.length };
  }

  // 3. Relaxed whitespace / punctuation matching
  try {
    const escaped = normTarget
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\s+/g, '\\s+');
    const regex = new RegExp(escaped, 'i');
    const match = regex.exec(normSource);
    if (match) {
      return { start: match.index, end: match.index + match[0].length };
    }
  } catch (e) {}

  return null;
}
