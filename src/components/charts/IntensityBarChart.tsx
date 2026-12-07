import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { VartaTuple } from '@/types';

interface IntensityBarChartProps {
  tuples: VartaTuple[];
}

export const IntensityBarChart: React.FC<IntensityBarChartProps> = ({ tuples }) => {
  // Aggregate Low, Medium, High stacked by polarity
  const categories = ['Low', 'Medium', 'High'];
  const chartData = categories.map((cat) => {
    let positive = 0;
    let negative = 0;
    let factual = 0;

    tuples.forEach((t) => {
      if (t.intensity === cat) {
        if (t.polarity_towards_target_entity === 'Positive') positive++;
        else if (t.polarity_towards_target_entity === 'Negative') negative++;
        else if (t.polarity_towards_target_entity === 'Factual') factual++;
      }
    });

    return {
      name: cat,
      Positive: positive,
      Negative: negative,
      Factual: factual,
    };
  });

  return (
    <div className="w-full h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis dataKey="name" stroke="#2E3D28" fontSize={11} tickLine={false} />
          <YAxis stroke="#2E3D28" fontSize={11} allowDecimals={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#E8E9DF',
              borderColor: '#2E3D28',
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
          <Bar dataKey="Positive" stackId="a" fill="#A9B887" />
          <Bar dataKey="Negative" stackId="a" fill="#2E3D28" />
          <Bar dataKey="Factual" stackId="a" fill="rgba(46, 61, 40, 0.35)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
