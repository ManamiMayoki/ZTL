import React from 'react';
import type { SchoolMetric } from '@/types/domain';

export const ConstellationSvgFallback: React.FC<{
  schools: SchoolMetric[];
  selectedSchoolId: string;
  onSelectSchool: (id: string) => void;
}> = ({ schools, selectedSchoolId, onSelectSchool }) => {
  return (
    <div className="w-full h-full flex items-center justify-center p-4 bg-[#070B1A] rounded-2xl border border-white/10">
      <svg viewBox="0 0 600 380" className="w-full h-full max-h-[380px]" role="img" aria-label="2D Skills Constellation Fallback">
        <defs>
          <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        <circle cx="300" cy="190" r="145" fill="none" stroke="rgba(99,102,241,0.25)" strokeDasharray="4 4" />
        <circle cx="300" cy="190" r="95" fill="none" stroke="rgba(34,211,238,0.25)" />
        <circle cx="300" cy="190" r="38" fill="url(#coreGrad)" />
        <text x="300" y="194" textAnchor="middle" fill="#F8FAFC" fontSize="14" fontWeight="700">
          Dhaleshwari
        </text>
        {schools.map((sc, idx) => {
          const angle = (idx / Math.max(1, schools.length)) * Math.PI * 2;
          const r = idx % 2 === 0 ? 145 : 95;
          const cx = 300 + Math.cos(angle) * r;
          const cy = 190 + Math.sin(angle) * r * 0.72;
          const color =
            sc.alignmentScore >= 70 ? '#10B981' : sc.alignmentScore >= 58 ? '#22D3EE' : '#F59E0B';
          const isSel = sc.schoolId === selectedSchoolId;
          return (
            <g
              key={sc.schoolId}
              className="cursor-pointer"
              onClick={() => onSelectSchool(sc.schoolId)}
            >
              <line x1="300" y1="190" x2={cx} y2={cy} stroke="rgba(255,255,255,0.12)" />
              <circle
                cx={cx}
                cy={cy}
                r={isSel ? 14 : 10}
                fill={color}
                stroke={isSel ? '#F8FAFC' : 'none'}
                strokeWidth="2.5"
              />
              <text x={cx} y={cy + 22} textAnchor="middle" fill="#CBD5E1" fontSize="12">
                {sc.schoolId} ({sc.alignmentScore}%)
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const GenericNetworkSvgFallback: React.FC<{
  title: string;
  nodes: { id: string; label: string; color: string; sub?: string }[];
  onSelect?: (id: string) => void;
}> = ({ title, nodes, onSelect }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-[#070B1A] rounded-2xl border border-white/10">
      <p className="text-sm font-semibold text-cyan-300 mb-2">{title} (2D Reduced-Motion View)</p>
      <svg viewBox="0 0 640 320" className="w-full h-full max-h-[300px]" role="img" aria-label={title}>
        {nodes.slice(0, 14).map((node, idx) => {
          const cols = 5;
          const row = Math.floor(idx / cols);
          const col = idx % cols;
          const x = 80 + col * 120;
          const y = 70 + row * 95;
          return (
            <g
              key={node.id}
              className="cursor-pointer"
              onClick={() => onSelect?.(node.id)}
            >
              {idx > 0 && (
                <line
                  x1={80 + ((idx - 1) % cols) * 120}
                  y1={70 + Math.floor((idx - 1) / cols) * 95}
                  x2={x}
                  y2={y}
                  stroke="rgba(99,102,241,0.35)"
                />
              )}
              <circle cx={x} cy={y} r="18" fill={node.color} fillOpacity="0.88" />
              <text x={x} y={y + 32} textAnchor="middle" fill="#F8FAFC" fontSize="12">
                {node.label.slice(0, 14)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
