"use client";

import React, { useMemo, useState, useRef, useEffect } from "react";
import { geoNaturalEarth1, geoAlbersUsa, geoMercator, geoPath, geoGraticule } from "d3-geo";
import { GeographicEntity, DatasetId } from "../types";
import { ZoomIn, ZoomOut, RotateCcw, Crosshair, MapPin } from "lucide-react";

interface InteractiveGeoMapProps {
  entities: GeographicEntity[];
  datasetId: DatasetId;
  targetEntity?: GeographicEntity | null;
  guessedEntityIds?: string[];
  filledEntityIds?: string[];
  missedEntityIds?: string[];
  correctEntityId?: string | null;
  isSilhouette?: boolean;
  highlightedEntityId?: string | null;
  onEntityClick?: (entity: GeographicEntity, coordinates: [number, number]) => void;
  showLabels?: boolean;
  interactive?: boolean;
  selectedClickPoint?: [number, number] | null;
  className?: string;
}

export default function InteractiveGeoMap({
  entities,
  datasetId,
  targetEntity,
  guessedEntityIds = [],
  filledEntityIds = [],
  missedEntityIds = [],
  correctEntityId,
  isSilhouette = false,
  highlightedEntityId,
  onEntityClick,
  showLabels = false,
  interactive = true,
  selectedClickPoint,
  className = "",
}: InteractiveGeoMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  // Pan & Zoom state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredEntity, setHoveredEntity] = useState<GeographicEntity | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  const width = 960;
  const height = 500;

  // D3 Projection configured based on dataset
  const projection = useMemo(() => {
    if (datasetId === "us-states") {
      return geoAlbersUsa()
        .scale(1000)
        .translate([width / 2, height / 2]);
    } else if (datasetId === "india-states") {
      return geoMercator()
        .center([82.5, 22.0])
        .scale(1050)
        .translate([width / 2, height / 2]);
    } else {
      // Default: World Countries (Natural Earth)
      return geoNaturalEarth1()
        .scale(155)
        .translate([width / 2, height / 2 + 10]);
    }
  }, [datasetId, width, height]);

  const pathGenerator = useMemo(() => {
    return geoPath().projection(projection);
  }, [projection]);

  // Generate Graticule (Lat/Long grid lines) for world
  const graticulePath = useMemo(() => {
    if (datasetId !== "world-countries") return null;
    try {
      const graticule = geoGraticule().step([30, 30]);
      return pathGenerator(graticule() as any) || "";
    } catch {
      return null;
    }
  }, [datasetId, pathGenerator]);

  // Compute rendered SVG paths for all entities
  const paths = useMemo(() => {
    return entities.map((entity) => {
      const feature = {
        type: "Feature" as const,
        id: entity.id,
        properties: { name: entity.name },
        geometry: entity.geometry as any,
      };

      const pathData = pathGenerator(feature as any) || "";
      const projectedCenter = projection(entity.center) || [0, 0];

      return {
        entity,
        pathData,
        projectedCenter,
      };
    });
  }, [entities, pathGenerator, projection]);

  // Target entity coordinates
  const targetProjectedCenter = useMemo(() => {
    if (!targetEntity) return null;
    return projection(targetEntity.center) || null;
  }, [targetEntity, projection]);

  // Reset zoom & pan when dataset changes
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [datasetId]);

  // Handle Mouse / Touch Dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!interactive) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && interactive) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }

    if (svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Non-passive native wheel event listener to prevent whole-page scrolling on map zoom
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || !interactive) return;

    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
      setZoom((prev) => Math.min(Math.max(0.7, prev * zoomFactor), 8));
    };

    svgEl.addEventListener("wheel", onWheelNative, { passive: false });
    return () => {
      svgEl.removeEventListener("wheel", onWheelNative);
    };
  }, [interactive]);

  const zoomIn = () => setZoom((z) => Math.min(z * 1.3, 8));
  const zoomOut = () => setZoom((z) => Math.max(z / 1.3, 0.7));
  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 shadow-2xl backdrop-blur-xl transition-all overscroll-contain ${className}`}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        handleMouseUp();
        setHoveredEntity(null);
      }}
    >
      {/* Interactive Map Overlay Controls */}
      {interactive && (
        <div className="absolute right-4 top-4 z-20 flex flex-col gap-1.5 rounded-2xl border border-white/10 bg-slate-950/80 p-1.5 shadow-xl backdrop-blur-md">
          <button
            onClick={zoomIn}
            aria-label="Zoom in"
            title="Zoom In"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={zoomOut}
            aria-label="Zoom out"
            title="Zoom Out"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={resetView}
            aria-label="Reset View"
            title="Reset Map View"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Target Result Indicator on Map when Round Over */}
      {correctEntityId && targetEntity && (
        <div className="absolute left-4 top-4 z-20 flex items-center gap-2.5 rounded-2xl border border-emerald-500/40 bg-slate-950/90 px-3.5 py-2 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          <span className="text-2xl">{targetEntity.flagEmoji}</span>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Target Location</span>
            <h4 className="text-xs font-black text-white">{targetEntity.name}</h4>
          </div>
        </div>
      )}

      {/* SVG Vector Map Canvas */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className={`h-full w-full select-none touch-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
      >
        <defs>
          <radialGradient id="oceanGrad" cx="50%" cy="50%" r="75%">
            <stop offset="0%" stopColor="#0b1329" />
            <stop offset="60%" stopColor="#050a18" />
            <stop offset="100%" stopColor="#020612" />
          </radialGradient>
          <filter id="targetGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="successGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ocean Background Layer */}
        <rect width={width} height={height} fill="url(#oceanGrad)" />

        {/* Transformed Map Layer */}
        <g
          transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
          style={{
            transformOrigin: "center center",
            transition: isDragging ? "none" : "transform 0.15s ease-out",
          }}
        >
          {/* Graticule Grid Lines */}
          {graticulePath && (
            <path
              d={graticulePath}
              fill="none"
              stroke="#1e293b"
              strokeWidth={0.5 / Math.sqrt(zoom)}
              strokeDasharray="2,4"
              opacity={0.6}
            />
          )}

          {/* Render All Geographic Country/State Features */}
          {paths.map(({ entity, pathData, projectedCenter }) => {
            const isTarget = targetEntity?.id === entity.id;
            const isCorrect = correctEntityId === entity.id;
            const isGuessed = guessedEntityIds.includes(entity.id);
            const isFilled = filledEntityIds.includes(entity.id);
            const isMissed = missedEntityIds.includes(entity.id);
            const isHighlighted = highlightedEntityId === entity.id;
            const isHovered = hoveredEntity?.id === entity.id;

            // Compute Fill and Stroke Color Palette
            let fillColor = "#1e293b"; // base slate-800
            let strokeColor = "#334155"; // slate-700
            let strokeWidth = 0.6;
            let filter = "";

            if (isCorrect || isFilled) {
              fillColor = "#10b981"; // Emerald-500
              strokeColor = "#34d399";
              strokeWidth = 1.6;
              filter = "url(#successGlow)";
            } else if (isMissed) {
              fillColor = "#f43f5e"; // Rose-500
              strokeColor = "#fda4af";
              strokeWidth = 1.4;
            } else if (isTarget && !isSilhouette) {
              fillColor = "#6366f1"; // Indigo-500
              strokeColor = "#c7d2fe"; // Indigo-200
              strokeWidth = 2.2;
              filter = "url(#targetGlow)";
            } else if (isGuessed) {
              fillColor = "#f59e0b"; // Amber-500
              strokeColor = "#fde68a";
              strokeWidth = 1.2;
            } else if (isHighlighted) {
              fillColor = "#38bdf8"; // Sky-400
              strokeColor = "#bae6fd";
              strokeWidth = 1.5;
            } else if (isHovered) {
              fillColor = "#334155"; // Slate-700
              strokeColor = "#94a3b8";
              strokeWidth = 1.0;
            }

            return (
              <g key={entity.id}>
                <path
                  d={pathData}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth / Math.sqrt(zoom)}
                  filter={filter}
                  className="transition-all duration-200 cursor-pointer hover:brightness-110"
                  onMouseEnter={() => setHoveredEntity(entity)}
                  onMouseLeave={() => setHoveredEntity(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onEntityClick) {
                      onEntityClick(entity, entity.center);
                    }
                  }}
                />

                {(showLabels || isFilled || isMissed) && zoom > 1.4 && (
                  <text
                    x={projectedCenter[0]}
                    y={projectedCenter[1]}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#ffffff"
                    fontSize={Math.max(8.5 / zoom, 5.5)}
                    className="pointer-events-none font-bold drop-shadow-md"
                  >
                    {entity.name}
                  </text>
                )}
              </g>
            );
          })}

          {/* Animated Pulse Marker over Target */}
          {targetEntity && targetProjectedCenter && !isSilhouette && (
            <g transform={`translate(${targetProjectedCenter[0]}, ${targetProjectedCenter[1]})`}>
              <circle
                r={12 / Math.sqrt(zoom)}
                fill="none"
                stroke={correctEntityId ? "#10b981" : "#6366f1"}
                strokeWidth={2 / Math.sqrt(zoom)}
                className="animate-ping opacity-75"
              />
              <circle
                r={5 / Math.sqrt(zoom)}
                fill="#ffffff"
                stroke={correctEntityId ? "#10b981" : "#6366f1"}
                strokeWidth={2.5 / Math.sqrt(zoom)}
              />
              {correctEntityId && (
                <g transform={`translate(0, ${-18 / Math.sqrt(zoom)})`}>
                  <rect
                    x={-50 / Math.sqrt(zoom)}
                    y={-14 / Math.sqrt(zoom)}
                    width={100 / Math.sqrt(zoom)}
                    height={18 / Math.sqrt(zoom)}
                    rx={6 / Math.sqrt(zoom)}
                    fill="#0f172a"
                    stroke="#10b981"
                    strokeWidth={1.2 / Math.sqrt(zoom)}
                    opacity={0.95}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#f8fafc"
                    fontSize={Math.max(9 / Math.sqrt(zoom), 7)}
                    fontWeight="bold"
                    y={-4 / Math.sqrt(zoom)}
                  >
                    {targetEntity.name}
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Selected Click Pin Marker for Find-It Mode */}
          {selectedClickPoint && (
            <g
              transform={`translate(${projection(selectedClickPoint)?.[0] || 0}, ${
                projection(selectedClickPoint)?.[1] || 0
              })`}
            >
              <circle
                r={6 / Math.sqrt(zoom)}
                fill="#ef4444"
                stroke="#ffffff"
                strokeWidth={2 / Math.sqrt(zoom)}
              />
              <circle
                r={14 / Math.sqrt(zoom)}
                fill="none"
                stroke="#ef4444"
                strokeWidth={1.5 / Math.sqrt(zoom)}
                className="animate-ping"
              />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
