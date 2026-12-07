import React from 'react';
import { VartaTuple } from '@/types';

interface StanceNetworkProps {
  tuples: VartaTuple[];
  className?: string;
}

export const StanceNetwork: React.FC<StanceNetworkProps> = ({ tuples, className = '' }) => {
  // Generate circular layout coordinates
  const width = 500;
  const height = 340;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 110;

  const nodeCount = tuples.length || 1;
  const nodes = tuples.map((t, idx) => {
    const angle = (idx / nodeCount) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);
    return {
      entity: t.target_entity,
      tuple: t,
      x,
      y,
    };
  });

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[500px] h-auto select-none overflow-visible"
      >
        <defs>
          {/* Arrow markers for polarity relations */}
          <marker id="arrowPositive" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#A9B887" />
          </marker>
          <marker id="arrowNegative" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#2E3D28" />
          </marker>
          <marker id="arrowFactual" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="rgba(46, 61, 40, 0.4)" />
          </marker>
        </defs>

        {/* Directed Relational Edges */}
        {nodes.map((source, sIdx) => {
          return nodes.map((target, tIdx) => {
            if (sIdx >= tIdx) return null; // Unidirectional / mutual link
            const hasRelation = source.tuple.opinion_on_target_entity || target.tuple.opinion_on_target_entity;
            if (!hasRelation) return null;

            const polarity = source.tuple.polarity_towards_target_entity || target.tuple.polarity_towards_target_entity;
            let stroke = 'rgba(46, 61, 40, 0.3)';
            let marker = 'url(#arrowFactual)';
            let dasharray = '3 3';

            if (polarity === 'Positive') {
              stroke = '#A9B887';
              marker = 'url(#arrowPositive)';
              dasharray = 'none';
            } else if (polarity === 'Negative') {
              stroke = '#2E3D28';
              marker = 'url(#arrowNegative)';
              dasharray = '4 2';
            }

            return (
              <line
                key={`${sIdx}-${tIdx}`}
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke={stroke}
                strokeWidth={2.5}
                strokeDasharray={dasharray}
                markerEnd={marker}
              />
            );
          });
        })}

        {/* Entity Nodes */}
        {nodes.map((node, idx) => {
          const initials = node.entity.slice(0, 2).toUpperCase();
          const isNegative = node.tuple.polarity_towards_target_entity === 'Negative';
          const isPositive = node.tuple.polarity_towards_target_entity === 'Positive';

          return (
            <g key={idx} className="cursor-pointer group">
              {/* Outer halo */}
              <circle
                cx={node.x}
                cy={node.y}
                r={24}
                className="fill-paper dark:fill-olive stroke-olive/30 dark:stroke-paper/30 transition-transform group-hover:scale-110"
                strokeWidth={2}
              />
              {/* Inner polarity pip */}
              <circle
                cx={node.x}
                cy={node.y}
                r={19}
                fill={isPositive ? '#A9B887' : isNegative ? '#2E3D28' : '#DADBCF'}
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fontSize={10}
                fontWeight="bold"
                fill={isNegative ? '#E8E9DF' : '#2E3D28'}
                className="font-mono pointer-events-none"
              >
                {initials}
              </text>
              {/* Entity Name Label */}
              <text
                x={node.x}
                y={node.y > centerY ? node.y + 36 : node.y - 28}
                textAnchor="middle"
                fontSize={11}
                fontWeight="600"
                className="fill-olive dark:fill-paper font-serif pointer-events-none"
              >
                {node.entity.length > 18 ? node.entity.slice(0, 16) + '...' : node.entity}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
