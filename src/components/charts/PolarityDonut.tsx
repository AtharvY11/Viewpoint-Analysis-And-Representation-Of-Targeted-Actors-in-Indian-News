import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface PolarityDonutProps {
  positive: number;
  negative: number;
  factual: number;
  none: number;
}

export const PolarityDonut: React.FC<PolarityDonutProps> = ({
  positive,
  negative,
  factual,
  none,
}) => {
  const total = positive + negative + factual + none;

  const data = [
    { name: 'Positive', value: positive, color: '#A9B887' },
    { name: 'Negative', value: negative, color: '#2E3D28' },
    { name: 'Factual', value: factual, color: 'rgba(46, 61, 40, 0.35)' },
    { name: 'No Opinion', value: none, color: '#DADBCF' },
  ].filter((d) => d.value > 0);

  return (
    <div className="relative w-full h-56 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            innerRadius={55}
            outerRadius={75}
            paddingAngle={3}
            dataKey="value"
            stroke="#E8E9DF"
            strokeWidth={1.5}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#E8E9DF',
              borderColor: '#2E3D28',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#2E3D28',
            }}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Center Label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-2xl font-serif font-black text-olive dark:text-paper">{total}</span>
        <span className="text-[10px] uppercase font-mono text-olive/60 dark:text-paper/60">Entities</span>
      </div>
    </div>
  );
};
