import React from 'react';
import type { EvolutionRecord } from '../models/types';
import { format, parseISO } from 'date-fns';

interface EvolutionChartProps {
  records: EvolutionRecord[];
  metric: 'mood' | 'cognition' | 'mobility';
}

export const EvolutionChart: React.FC<EvolutionChartProps> = ({ records, metric }) => {
  // Ordena os registros por data crescente e pega apenas os últimos 7 registros (uma semana)
  const sortedRecords = [...records]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7);

  if (sortedRecords.length < 2) {
    return (
      <div className="h-48 border-2 border-dashed border-gray-200 rounded-3xl flex items-center justify-center p-6 text-center text-sm text-gray-400 font-bold bg-white leading-relaxed">
        Cadastre a evolução diária por pelo menos 2 dias para exibir o gráfico de evolução do paciente.
      </div>
    );
  }

  // Constantes de desenho do SVG
  const width = 500;
  const height = 220;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 45;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Mapeia valor Y (1 a 5) para coordenadas SVG (Y cresce de cima para baixo no SVG)
  const mapY = (value: number) => {
    const ratio = (value - 1) / 4;
    return height - paddingBottom - ratio * chartHeight;
  };

  // Mapeia índice X para coordenadas SVG
  const mapX = (index: number) => {
    const ratio = index / (sortedRecords.length - 1);
    return paddingLeft + ratio * chartWidth;
  };

  // Gera os pontos das coordenadas
  const points = sortedRecords.map((r, i) => ({
    x: mapX(i),
    y: mapY(r[metric])
  }));

  // Cria a string do path da linha
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Cria a área sombreada com gradiente abaixo da linha
  const areaPath = `
    ${linePath} 
    L ${points[points.length - 1].x} ${height - paddingBottom} 
    L ${points[0].x} ${height - paddingBottom} 
    Z
  `;

  // Definição de cores e gradientes para cada métrica
  const metricColors = {
    mood: { stroke: '#D97706', fill: 'url(#gradient-mood)' },       // Humor = Amarelo
    cognition: { stroke: '#059669', fill: 'url(#gradient-cognition)' }, // Cognição = Verde
    mobility: { stroke: '#2563EB', fill: 'url(#gradient-mobility)' }   // Mobilidade = Azul
  };

  const color = metricColors[metric];

  return (
    <div className="bg-white p-4 rounded-3xl border-2 border-gray-200 shadow-sm w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
        <defs>
          <linearGradient id="gradient-mood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D97706" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="gradient-cognition" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="gradient-mobility" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Linhas de grade horizontais e rótulos do eixo Y (Notas 1 a 5) */}
        {[1, 2, 3, 4, 5].map((level) => (
          <g key={level}>
            <line
              x1={paddingLeft}
              y1={mapY(level)}
              x2={width - paddingRight}
              y2={mapY(level)}
              stroke="#F3F4F6"
              strokeWidth="2"
              strokeDasharray={level % 2 === 0 ? "none" : "4 4"}
            />
            <text
              x={paddingLeft - 10}
              y={mapY(level) + 4}
              textAnchor="end"
              className="text-[12px] font-extrabold fill-gray-400"
            >
              {level}
            </text>
          </g>
        ))}

        {/* Preenchimento sob a curva */}
        <path d={areaPath} fill={color.fill} />

        {/* Linha da curva principal */}
        <path
          d={linePath}
          fill="none"
          stroke={color.stroke}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Pontos de dados circulares de alto contraste */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="6"
            fill="white"
            stroke={color.stroke}
            strokeWidth="3"
          />
        ))}

        {/* Rótulos do eixo X (Datas formatadas como dd/MM) */}
        {sortedRecords.map((r, i) => {
          const dateObj = parseISO(r.date);
          const label = format(dateObj, 'dd/MM');
          return (
            <text
              key={i}
              x={mapX(i)}
              y={height - 15}
              textAnchor="middle"
              className="text-[12px] font-extrabold fill-gray-500"
            >
              {label}
            </text>
          );
        })}
      </svg>
    </div>
  );
};
