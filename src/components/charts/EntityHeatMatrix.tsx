import React from 'react';
import { VartaTuple, Polarity } from '@/types';

interface EntityHeatMatrixProps {
  tuples: VartaTuple[];
}

export const EntityHeatMatrix: React.FC<EntityHeatMatrixProps> = ({ tuples }) => {
  const polarities: Polarity[] = ['Positive', 'Negative', 'Factual'];

  const getIntensityValue = (t: VartaTuple): number => {
    if (t.intensity === 'High') return 3;
    if (t.intensity === 'Medium') return 2;
    if (t.intensity === 'Low') return 1;
    return 0;
  };

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-olive/20 dark:border-paper/20 text-olive/70 dark:text-paper/70 font-mono text-[10px] uppercase">
            <th className="py-2 pr-4 font-semibold">Entity</th>
            {polarities.map((p) => (
              <th key={p} className="py-2 px-3 font-semibold text-center w-24">
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-olive/10 dark:divide-paper/10 font-sans">
          {tuples.map((t, idx) => {
            const intVal = getIntensityValue(t);
            return (
              <tr key={idx} className="hover:bg-olive/5 dark:hover:bg-paper/5">
                <td className="py-2.5 pr-4 font-semibold text-olive dark:text-paper truncate max-w-[160px]">
                  {t.target_entity}
                </td>
                {polarities.map((pol) => {
                  const isMatch = t.polarity_towards_target_entity === pol;
                  let bgStyle = 'bg-paper-dark/30 dark:bg-olive/40 text-olive/30 dark:text-paper/30';

                  if (isMatch) {
                    if (pol === 'Positive') {
                      bgStyle = intVal === 3 ? 'bg-sage font-bold text-olive' : intVal === 2 ? 'bg-sage/75 text-olive' : 'bg-sage/40 text-olive';
                    } else if (pol === 'Negative') {
                      bgStyle = intVal === 3 ? 'bg-olive text-paper font-bold' : intVal === 2 ? 'bg-olive/80 text-paper' : 'bg-olive/50 text-paper';
                    } else {
                      bgStyle = 'bg-olive/20 text-olive dark:text-paper font-semibold';
                    }
                  }

                  return (
                    <td key={pol} className="py-2 px-3 text-center">
                      <div className={`py-1.5 px-2 rounded-md font-mono text-[11px] transition-all ${bgStyle}`}>
                        {isMatch ? `Lvl ${intVal}` : '—'}
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
