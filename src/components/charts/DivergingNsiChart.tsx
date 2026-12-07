import React from 'react';
import { EntityNsi } from '@/lib/metrics';

interface DivergingNsiChartProps {
  entityNsiList: EntityNsi[];
}

export const DivergingNsiChart: React.FC<DivergingNsiChartProps> = ({ entityNsiList }) => {
  const validEntities = entityNsiList.filter((e) => e.nsi !== null);

  if (validEntities.length === 0) {
    return (
      <div className="p-6 text-center text-xs text-olive/60 dark:text-paper/60 italic">
        No entities with evaluative opinions to plot on NSI axis.
      </div>
    );
  }

  return (
    <div className="space-y-3 py-2">
      <div className="flex items-center justify-between text-[11px] font-mono text-olive/70 dark:text-paper/70 px-1 border-b border-olive/15 dark:border-paper/15 pb-1">
        <span>← Negative (−1.0)</span>
        <span>Neutral (0.0)</span>
        <span>Positive (+1.0) →</span>
      </div>

      <div className="space-y-2.5">
        {validEntities.map((item, idx) => {
          const nsi = item.nsi || 0;
          const isPos = nsi >= 0;
          const absPct = Math.min(100, Math.round(Math.abs(nsi) * 100));

          return (
            <div key={idx} className="flex items-center gap-3 text-xs">
              <span className="w-36 truncate font-medium text-olive dark:text-paper text-right">
                {item.entity}
              </span>

              {/* Diverging Bar Track */}
              <div className="flex-1 flex h-5 bg-paper-dark dark:bg-olive/60 rounded-md overflow-hidden relative border border-olive/15 dark:border-paper/15">
                {/* Center Zero Line */}
                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-olive/30 dark:bg-paper/30 z-10" />

                {/* Left Half (Negative) */}
                <div className="w-1/2 flex justify-end">
                  {!isPos && (
                    <div
                      className="bg-olive dark:bg-paper/80 h-full rounded-l-xs transition-all"
                      style={{ width: `${absPct}%` }}
                    />
                  )}
                </div>

                {/* Right Half (Positive) */}
                <div className="w-1/2 flex justify-start">
                  {isPos && (
                    <div
                      className="bg-sage h-full rounded-r-xs transition-all"
                      style={{ width: `${absPct}%` }}
                    />
                  )}
                </div>
              </div>

              <span className="w-12 font-mono text-[11px] font-bold text-olive dark:text-paper text-left">
                {nsi > 0 ? `+${nsi.toFixed(2)}` : nsi.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
