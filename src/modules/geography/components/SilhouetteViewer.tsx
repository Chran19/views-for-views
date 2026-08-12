"use client";

import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { GeographicEntity } from "../types";
import { Sparkles, Eye } from "lucide-react";

interface SilhouetteViewerProps {
  entity: GeographicEntity;
  showHint?: boolean;
  className?: string;
}

export default function SilhouetteViewer({
  entity,
  showHint = false,
  className = "",
}: SilhouetteViewerProps) {
  const width = 450;
  const height = 350;

  // Auto-fit projection to target entity's geometry
  const pathData = useMemo(() => {
    const feature = {
      type: "Feature" as const,
      id: entity.id,
      properties: {},
      geometry: entity.geometry as any,
    };

    const projection = geoMercator().fitSize([width - 60, height - 60], feature as any);
    const pathGen = geoPath().projection(projection);

    return pathGen(feature as any) || "";
  }, [entity, width, height]);

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-slate-950 via-indigo-950/30 to-slate-950 p-6 shadow-2xl backdrop-blur-xl ${className}`}
    >
      <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400">
        <Sparkles className="h-3.5 w-3.5" />
        <span>Silhouette Mystery</span>
      </div>

      {showHint && (
        <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
          <Eye className="h-3.5 w-3.5" />
          <span>Continent: {entity.continent}</span>
        </div>
      )}

      <div className="my-4 flex items-center justify-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-64 w-full max-w-[400px] drop-shadow-[0_0_25px_rgba(99,102,241,0.3)] transition-transform hover:scale-105"
        >
          <defs>
            <linearGradient id="silhouetteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="50%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
            <filter id="shapeShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#6366f1" floodOpacity="0.4" />
            </filter>
          </defs>

          <g transform="translate(30, 30)">
            <path
              d={pathData}
              fill="url(#silhouetteGrad)"
              stroke="#c7d2fe"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              filter="url(#shapeShadow)"
              className="animate-in fade-in zoom-in-95 duration-500"
            />
          </g>
        </svg>
      </div>

      <p className="text-center text-xs font-medium text-slate-400">
        Identify the region solely by its geographical outline and perimeter.
      </p>
    </div>
  );
}
