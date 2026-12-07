import React from 'react';
import { Intensity } from '@/types';
import { useI18n } from '@/i18n';

interface IntensityMeterProps {
  intensity: Intensity;
  size?: 'sm' | 'md';
  className?: string;
  showLabel?: boolean;
}

export const IntensityMeter: React.FC<IntensityMeterProps> = ({
  intensity,
  size = 'md',
  className = '',
  showLabel = true,
}) => {
  const { t } = useI18n();

  const activePips = intensity === 'High' ? 3 : intensity === 'Medium' ? 2 : intensity === 'Low' ? 1 : 0;
  const labelText = intensity ? t(`common.${intensity.toLowerCase()}`) : '—';

  const pipSize = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';

  return (
    <div
      className={`inline-flex items-center gap-2 ${className}`}
      title={`Intensity: ${intensity || 'None'}`}
      role="meter"
      aria-valuenow={activePips}
      aria-valuemin={0}
      aria-valuemax={3}
      aria-label={`Intensity level ${labelText}`}
    >
      <div className="flex items-center gap-1">
        {[1, 2, 3].map((pip) => {
          const filled = pip <= activePips;
          return (
            <span
              key={pip}
              className={`rounded-full transition-colors ${pipSize} ${
                filled
                  ? 'bg-olive dark:bg-sage border border-olive dark:border-sage'
                  : 'bg-olive/15 dark:bg-paper/20 border border-olive/20 dark:border-paper/30'
              }`}
            />
          );
        })}
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-olive/80 dark:text-paper/80">
          {labelText}
        </span>
      )}
    </div>
  );
};
