import React from 'react';
import { useI18n } from '@/i18n';
import { ShieldCheck, BookOpen, Cpu, Sparkles } from 'lucide-react';

export const About: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-8">
        <span className="text-xs font-mono uppercase tracking-widest text-olive/70 dark:text-paper/70">
          Computational Journalism & Linguistics
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-olive dark:text-paper mt-2">
          About VARTA (वार्ता)
        </h1>
        <p className="text-base text-olive/80 dark:text-paper/80 mt-3 leading-relaxed">
          VARTA is a specialized research project dedicated to structured opinion tuple extraction from vernacular and English Indian news.
        </p>
      </div>

      <div className="space-y-8 text-olive/90 dark:text-paper/90 text-sm leading-relaxed">
        <div className="bg-paper-dark/40 dark:bg-olive/60 p-6 rounded-[14px] border border-olive/20 dark:border-paper/20">
          <h2 className="text-lg font-serif font-bold mb-2 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-olive dark:text-sage" />
            The 5-Tuple Formulation
          </h2>
          <p>
            Standard sentiment analysis collapses complex news discourse into a blunt document-level score. VARTA decomposes news reporting into entity-centric 5-tuples:
          </p>
          <ul className="list-disc pl-5 mt-3 space-y-1 font-mono text-xs">
            <li><strong>target_entity</strong>: The stakeholder being framed or speaking.</li>
            <li><strong>opinion_by_target_entity</strong>: Direct claims, quotes, or statements by this actor.</li>
            <li><strong>opinion_on_target_entity</strong>: Editorial descriptions, praise, or critiques directed at this actor.</li>
            <li><strong>polarity_towards_target_entity</strong>: Positive (▲), Negative (▼), or Factual (●).</li>
            <li><strong>intensity</strong>: Low (1), Medium (2), or High (3).</li>
          </ul>
        </div>

        <div className="bg-paper-dark/40 dark:bg-olive/60 p-6 rounded-[14px] border border-olive/20 dark:border-paper/20">
          <h2 className="text-lg font-serif font-bold mb-2 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-olive dark:text-sage" />
            Supported Languages & Architecture
          </h2>
          <p>
            The production model is rigorously trained on <strong>English</strong> and <strong>Hindi (Devanagari script)</strong>. Future checkpoints will incorporate Tamil, Telugu, and Bengali.
          </p>
        </div>
      </div>
    </div>
  );
};
