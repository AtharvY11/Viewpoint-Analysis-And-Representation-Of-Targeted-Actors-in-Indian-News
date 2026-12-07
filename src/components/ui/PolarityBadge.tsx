import React from 'react';
import { Polarity } from '@/types';
import { useI18n } from '@/i18n';

interface PolarityBadgeProps {
  polarity: Polarity;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showLabel?: boolean;
}

export const PolarityBadge: React.FC<PolarityBadgeProps> = ({
  polarity,
  size = 'md',
  className = '',
  showLabel = true,
}) => {
  const { t } = useI18n();

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3.5 py-1.5 gap-2',
  }[size];

  if (polarity === 'Positive') {
    return (
      <span
        className={`inline-flex items-center font-semibold rounded-full pattern-solid-sage shadow-sm border border-olive/20 ${sizeClasses} ${className}`}
        role="status"
        aria-label="Polarity: Positive"
      >
        <span className="text-[10px] leading-none" aria-hidden="true">▲</span>
        {showLabel && <span>{t('common.positive')}</span>}
      </span>
    );
  }

  if (polarity === 'Negative') {
    return (
      <span
        className={`inline-flex items-center font-semibold rounded-full pattern-diagonal-hatch shadow-sm border border-paper/40 ${sizeClasses} ${className}`}
        role="status"
        aria-label="Polarity: Negative"
      >
        <span className="text-[10px] leading-none" aria-hidden="true">▼</span>
        {showLabel && <span>{t('common.negative')}</span>}
      </span>
    );
  }

  if (polarity === 'Factual') {
    return (
      <span
        className={`inline-flex items-center font-semibold rounded-full pattern-dotted shadow-sm border border-olive/30 ${sizeClasses} ${className}`}
        role="status"
        aria-label="Polarity: Factual"
      >
        <span className="text-[10px] leading-none" aria-hidden="true">●</span>
        {showLabel && <span>{t('common.factual')}</span>}
      </span>
    );
  }

  // Null / None
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full bg-paper-dark/80 text-olive/70 border border-olive/20 ${sizeClasses} ${className}`}
      role="status"
      aria-label="No opinion expressed"
    >
      <span className="text-[11px] leading-none" aria-hidden="true">—</span>
      {showLabel && <span className="italic">{t('common.noOpinion')}</span>}
    </span>
  );
};
