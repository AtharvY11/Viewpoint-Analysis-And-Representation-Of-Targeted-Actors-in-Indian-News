import React, { useState } from 'react';
import { VartaTuple } from '@/types';

interface NarrativeRibbonProps {
  text: string;
  tuples: VartaTuple[];
  className?: string;
}

export const NarrativeRibbon: React.FC<NarrativeRibbonProps> = ({
  text,
  tuples,
  className = '',
}) => {
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);

  // Split into sentences (handling Hindi danda '।' and English '.')
  const rawSentences = text
    .split(/(?<=[।.\?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Map each sentence to the primary entity opinion it contains
  const sentenceMap = rawSentences.map((sentence, idx) => {
    let matchedTuple: VartaTuple | null = null;
    for (const t of tuples) {
      if (
        (t.opinion_on_target_entity && sentence.includes(t.opinion_on_target_entity)) ||
        (t.opinion_by_target_entity && sentence.includes(t.opinion_by_target_entity)) ||
        sentence.includes(t.target_entity)
      ) {
        matchedTuple = t;
        break;
      }
    }
    return {
      index: idx,
      text: sentence,
      tuple: matchedTuple,
    };
  });

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between text-xs text-olive/70 dark:text-paper/70 font-mono">
        <span>Document Progression (Start → End)</span>
        <span>{rawSentences.length} Sentences</span>
      </div>

      {/* Horizontal Strip */}
      <div className="flex w-full h-8 rounded-lg overflow-hidden border border-olive/20 dark:border-paper/20 shadow-xs">
        {sentenceMap.map((seg) => {
          let bgClass = 'bg-paper-dark dark:bg-olive/60';
          if (seg.tuple) {
            if (seg.tuple.polarity_towards_target_entity === 'Positive') {
              bgClass = 'bg-sage';
            } else if (seg.tuple.polarity_towards_target_entity === 'Negative') {
              bgClass = 'bg-olive dark:bg-paper/80';
            } else if (seg.tuple.polarity_towards_target_entity === 'Factual') {
              bgClass = 'bg-olive/25 dark:bg-paper/30';
            }
          }

          const isSelected = activeSentenceIdx === seg.index;

          return (
            <div
              key={seg.index}
              onClick={() => setActiveSentenceIdx(isSelected ? null : seg.index)}
              title={`Sentence #${seg.index + 1}: ${seg.tuple ? seg.tuple.target_entity : 'Narrative bridge'}`}
              className={`flex-1 transition-all cursor-pointer hover:brightness-110 relative ${bgClass} ${
                isSelected ? 'ring-2 ring-amber-500 z-10' : ''
              }`}
            />
          );
        })}
      </div>

      {/* Selected sentence viewer */}
      {activeSentenceIdx !== null && (
        <div className="p-3.5 rounded-xl bg-paper-dark/60 dark:bg-olive/80 border border-olive/20 text-xs text-olive dark:text-paper animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-1 font-mono text-[10px] text-olive/60 dark:text-paper/60 uppercase">
            <span>Sentence #{activeSentenceIdx + 1}</span>
            {sentenceMap[activeSentenceIdx].tuple && (
              <span className="font-bold">
                Entity: {sentenceMap[activeSentenceIdx].tuple?.target_entity} (
                {sentenceMap[activeSentenceIdx].tuple?.polarity_towards_target_entity || 'Factual'})
              </span>
            )}
          </div>
          <p className="italic leading-relaxed">
            "{sentenceMap[activeSentenceIdx].text}"
          </p>
        </div>
      )}
    </div>
  );
};
