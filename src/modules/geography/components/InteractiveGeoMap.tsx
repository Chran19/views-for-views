"use client";

import React, { useMemo, useState, useRef, useEffect } from "react";
import { geoNaturalEarth1, geoAlbersUsa, geoMercator, geoPath, geoGraticule } from "d3-geo";
import { GeographicEntity, DatasetId, Continent } from "../types";
import { ZoomIn, ZoomOut, RotateCcw, Crosshair } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface InteractiveGeoMapProps {
  entities: GeographicEntity[];
  datasetId: DatasetId;
  activeContinent?: Continent | "all";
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
  activeContinent = "all",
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
  const { theme } = useTheme();
  const isDark = theme === "dark";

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

  // US Territories that geoAlbersUsa omits (FIPS: AS=60, GU=66, MP=69, PR=72, VI=78)
  const US_TERRITORY_INSETS: Record<string, { abbr: string; x: number; y: number; w: number; h: number }> = useMemo(
    () => ({
      "72": { abbr: "PR", x: 545, y: 418, w: 72, h: 52 },
      "78": { abbr: "VI", x: 623, y: 418, w: 72, h: 52 },
      "66": { abbr: "GU", x: 701, y: 418, w: 72, h: 52 },
      "69": { abbr: "MP", x: 779, y: 418, w: 72, h: 52 },
      "60": { abbr: "AS", x: 857, y: 418, w: 72, h: 52 },
    }),
    []
  );

  // Compute rendered SVG paths for all entities
  const paths = useMemo(() => {
    return entities.map((entity) => {
      const feature = {
        type: "Feature" as const,
        id: entity.id,
        properties: { name: entity.name },
        geometry: entity.geometry as any,
      };

      let pathData = pathGenerator(feature as any) || "";
      let projectedCenter = projection(entity.center) || [0, 0];
      let insetBox: { abbr: string; x: number; y: number; w: number; h: number } | null = null;

      if (datasetId === "us-states" && !pathData) {
        const box = US_TERRITORY_INSETS[entity.id] || US_TERRITORY_INSETS[String(Number(entity.id))];
        if (box) {
          insetBox = box;
          const insetProj = geoMercator().fitExtent(
            [
              [box.x + 6, box.y + 6],
              [box.x + box.w - 6, box.y + box.h - 16],
            ],
            feature as any
          );
          pathData = geoPath().projection(insetProj)(feature as any) || "";
          projectedCenter = [box.x + box.w / 2, box.y + (box.h - 10) / 2];
        }
      }

      return {
        entity,
        pathData,
        projectedCenter,
        insetBox,
      };
    });
  }, [entities, pathGenerator, projection, datasetId, US_TERRITORY_INSETS]);

  // Target entity coordinates
  const targetProjectedCenter = useMemo(() => {
    if (!targetEntity) return null;
    const matched = paths.find((p) => p.entity.id === targetEntity.id);
    if (matched) return matched.projectedCenter;
    return projection(targetEntity.center) || null;
  }, [targetEntity, paths, projection]);

  // Reset or auto-focus zoom & pan when dataset or continent filter changes
  useEffect(() => {
    if (datasetId === "world-countries" && activeContinent !== "all") {
      const presets: Partial<Record<Continent, { zoom: number; pan: { x: number; y: number } }>> = {
        Europe: { zoom: 2.6, pan: { x: -45, y: 175 } },
        Africa: { zoom: 1.9, pan: { x: -40, y: -25 } },
        Asia: { zoom: 1.8, pan: { x: -240, y: 65 } },
        "North America": { zoom: 1.8, pan: { x: 245, y: 105 } },
        "South America": { zoom: 2.1, pan: { x: 165, y: -115 } },
        Oceania: { zoom: 2.2, pan: { x: -340, y: -115 } },
      };
      const preset = presets[activeContinent];
      if (preset) {
        setZoom(preset.zoom);
        setPan(preset.pan);
        return;
      }
    }
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [datasetId, activeContinent]);

  // Handle Mouse / Touch Pointer Dragging
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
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

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const focusOnTarget = () => {
    if (!targetProjectedCenter) return;
    const targetZoom = datasetId === "world-countries" ? 3.0 : 2.2;
    setZoom(targetZoom);
    setPan({
      x: (width / 2 - targetProjectedCenter[0]) * targetZoom * 0.65,
      y: (height / 2 - targetProjectedCenter[1]) * targetZoom * 0.65,
    });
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

  const palette = isDark
    ? {
      oceanStart: "#0c1311",
      oceanMid: "#090f0d",
      oceanEnd: "#060a08",
      graticule: "#27322b",
      landBase: "#1c2420",
      landStroke: "#38443c",
      landHover: "#2a352f",
      landHoverStroke: "#9c9487",
      correctFill: "#2f7a5b",
      correctStroke: "#68b894",
      missedFill: "#8b2635",
      missedStroke: "#d47683",
      targetFill: "#b58e45",
      targetStroke: "#ebd094",
      guessedFill: "#2c4a6e",
      guessedStroke: "#7da2ce",
      highlightFill: "#3d6a63",
      highlightStroke: "#8ec5bc",
      labelText: "#ede8df",
      compassStroke: "#c5a059",
    }
    : {
      oceanStart: "#efe9da",
      oceanMid: "#e7dfc9",
      oceanEnd: "#ded4ba",
      graticule: "#c6b99c",
      landBase: "#dfd5be",
      landStroke: "#9c8b6e",
      landHover: "#d2c5a8",
      landHoverStroke: "#5c4f3c",
      correctFill: "#1b4d3e",
      correctStroke: "#12362b",
      missedFill: "#8b2635",
      missedStroke: "#5f1621",
      targetFill: "#b88a36",
      targetStroke: "#6f4e14",
      guessedFill: "#2b4668",
      guessedStroke: "#1b2e46",
      highlightFill: "#315b50",
      highlightStroke: "#1e3d35",
      labelText: "#1b1917",
      compassStroke: "#8a6d33",
    };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-border bg-card shadow-lg transition-all overscroll-contain ${className}`}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp();
        setHoveredEntity(null);
      }}
    >
      {/* Interactive Map Overlay Controls */}
      {interactive && (
        <div className="absolute right-4 top-4 z-20 flex flex-col gap-1 rounded-xl border border-border bg-surface/90 p-1 shadow-md backdrop-blur-md">
          <button
            type="button"
            onClick={zoomIn}
            aria-label="Zoom in"
            title="Zoom In"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/80 transition-colors hover:bg-muted hover:text-foreground active:scale-95"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={zoomOut}
            aria-label="Zoom out"
            title="Zoom Out"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/80 transition-colors hover:bg-muted hover:text-foreground active:scale-95"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          {targetEntity && !isSilhouette && (
            <button
              type="button"
              onClick={focusOnTarget}
              aria-label="Center on Target"
              title="Center on Highlighted Region"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-accent transition-colors hover:bg-muted active:scale-95"
            >
              <Crosshair className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={resetView}
            aria-label="Reset View"
            title="Reset Map View"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/80 transition-colors hover:bg-muted hover:text-foreground active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Compact Cartographic Legend */}
      <div className="pointer-events-none absolute bottom-3 right-3 z-20 hidden sm:flex items-center gap-3 rounded-xl border border-border/80 bg-surface/85 px-3 py-1.5 text-[10px] font-semibold text-muted-foreground shadow-sm backdrop-blur-md">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: palette.targetFill }} />
          Target
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: palette.correctFill }} />
          Found
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: palette.guessedFill }} />
          Guessed
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: palette.missedFill }} />
          Missed
        </span>
      </div>

      {/* Hover Tooltip for Revealed / Filled / Missed Regions */}
      {hoveredEntity &&
        (showLabels ||
          Boolean(correctEntityId) ||
          filledEntityIds.includes(hoveredEntity.id) ||
          missedEntityIds.includes(hoveredEntity.id)) &&
        mousePos && (
          <div
            className="pointer-events-none absolute z-30 rounded-lg border border-border bg-surface/95 px-2.5 py-1 text-xs font-semibold text-foreground shadow-lg backdrop-blur-md"
            style={{
              left: Math.min(mousePos.x + 12, 680),
              top: Math.max(mousePos.y - 28, 12),
            }}
          >
            {hoveredEntity.flagEmoji ? `${hoveredEntity.flagEmoji} ` : ""}
            {hoveredEntity.name}
          </div>
        )}

      {/* Target Result Indicator on Map when Round Over */}
      {correctEntityId && targetEntity && (
        <div className="absolute left-4 top-4 z-20 flex items-center gap-2.5 rounded-xl border border-primary/40 bg-surface/95 px-3.5 py-2 shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          <span className="text-2xl">{targetEntity.flagEmoji}</span>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Target Location</span>
            <h4 className="font-serif text-sm font-bold text-foreground">{targetEntity.name}</h4>
          </div>
        </div>
      )}

      {/* SVG Vector Map Canvas */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className={`h-full w-full select-none touch-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <defs>
          <radialGradient id="oceanGrad" cx="50%" cy="50%" r="75%">
            <stop offset="0%" stopColor={palette.oceanStart} />
            <stop offset="60%" stopColor={palette.oceanMid} />
            <stop offset="100%" stopColor={palette.oceanEnd} />
          </radialGradient>
          <filter id="targetGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="successGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ocean Background Layer */}
        <rect width={width} height={height} fill="url(#oceanGrad)" />

        {/* Subtle Cartographic Frame & Compass Rose Watermark */}
        <rect
          x="10"
          y="10"
          width={width - 20}
          height={height - 20}
          fill="none"
          stroke={palette.compassStroke}
          strokeWidth="0.75"
          opacity={0.3}
        />
        <g transform={`translate(46, ${height - 46})`} opacity={0.35}>
          <circle r="18" fill="none" stroke={palette.compassStroke} strokeWidth="0.9" />
          <circle r="13" fill="none" stroke={palette.compassStroke} strokeWidth="0.5" strokeDasharray="2,2" />
          <path d="M0,-22 L3,-4 L22,0 L4,3 L0,22 L-3,4 L-22,0 L-4,-3 Z" fill={palette.compassStroke} />
          <text y="-25" textAnchor="middle" fill={palette.compassStroke} fontSize="7" fontWeight="bold">N</text>
        </g>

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
              stroke={palette.graticule}
              strokeWidth={0.5 / Math.sqrt(zoom)}
              strokeDasharray="2,4"
              opacity={0.65}
            />
          )}

          {/* Render All Geographic Country/State Features */}
          {paths.map(({ entity, pathData, projectedCenter, insetBox }) => {
            const isTarget = targetEntity?.id === entity.id;
            const isCorrect = correctEntityId === entity.id;
            const isGuessed = guessedEntityIds.includes(entity.id);
            const isFilled = filledEntityIds.includes(entity.id);
            const isMissed = missedEntityIds.includes(entity.id);
            const isHighlighted = highlightedEntityId === entity.id;
            const isHovered = hoveredEntity?.id === entity.id;

            // Compute Fill and Stroke Color Palette
            let fillColor = palette.landBase;
            let strokeColor = palette.landStroke;
            let strokeWidth = 0.65;
            let filter = "";

            if (isCorrect || isFilled) {
              fillColor = palette.correctFill;
              strokeColor = palette.correctStroke;
              strokeWidth = 1.4;
              filter = "url(#successGlow)";
            } else if (isMissed) {
              fillColor = palette.missedFill;
              strokeColor = palette.missedStroke;
              strokeWidth = 1.2;
            } else if (isTarget && !isSilhouette) {
              fillColor = palette.targetFill;
              strokeColor = palette.targetStroke;
              strokeWidth = 2.0;
              filter = "url(#targetGlow)";
            } else if (isGuessed) {
              fillColor = palette.guessedFill;
              strokeColor = palette.guessedStroke;
              strokeWidth = 1.1;
            } else if (isHighlighted) {
              fillColor = palette.highlightFill;
              strokeColor = palette.highlightStroke;
              strokeWidth = 1.4;
            } else if (isHovered) {
              fillColor = palette.landHover;
              strokeColor = palette.landHoverStroke;
              strokeWidth = 0.95;
            }

            return (
              <g key={entity.id}>
                {insetBox && (
                  <g>
                    <rect
                      x={insetBox.x}
                      y={insetBox.y}
                      width={insetBox.w}
                      height={insetBox.h}
                      rx={6}
                      fill={isDark ? "rgba(18, 24, 21, 0.72)" : "rgba(252, 250, 245, 0.72)"}
                      stroke={isTarget ? palette.targetFill : palette.landStroke}
                      strokeWidth={(isTarget ? 1.5 : 0.75) / Math.sqrt(zoom)}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredEntity(entity)}
                      onMouseLeave={() => setHoveredEntity(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onEntityClick) {
                          onEntityClick(entity, entity.center);
                        }
                      }}
                    />
                    <text
                      x={insetBox.x + insetBox.w / 2}
                      y={insetBox.y + insetBox.h - 4}
                      textAnchor="middle"
                      fill={palette.labelText}
                      fontSize={7.5}
                      fontWeight="bold"
                      opacity={0.75}
                      className="pointer-events-none"
                    >
                      {insetBox.abbr}
                    </text>
                  </g>
                )}
                <path
                  d={pathData}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth / Math.sqrt(zoom)}
                  filter={filter}
                  className="transition-all duration-200 cursor-pointer hover:brightness-105"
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
                    fill={isFilled || isMissed ? "#ffffff" : palette.labelText}
                    fontSize={Math.max(8.5 / zoom, 5.5)}
                    className="pointer-events-none font-bold drop-shadow-sm"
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
                stroke={correctEntityId ? palette.correctFill : palette.targetFill}
                strokeWidth={2 / Math.sqrt(zoom)}
                className="animate-ping opacity-75"
              />
              <circle
                r={5 / Math.sqrt(zoom)}
                fill="#ffffff"
                stroke={correctEntityId ? palette.correctFill : palette.targetFill}
                strokeWidth={2.5 / Math.sqrt(zoom)}
              />
              {correctEntityId && (
                <g transform={`translate(0, ${-18 / Math.sqrt(zoom)})`}>
                  <rect
                    x={-54 / Math.sqrt(zoom)}
                    y={-14 / Math.sqrt(zoom)}
                    width={108 / Math.sqrt(zoom)}
                    height={18 / Math.sqrt(zoom)}
                    rx={5 / Math.sqrt(zoom)}
                    fill={isDark ? "#151916" : "#fcfaf5"}
                    stroke={palette.correctFill}
                    strokeWidth={1.2 / Math.sqrt(zoom)}
                    opacity={0.96}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={palette.labelText}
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
          {selectedClickPoint && projection(selectedClickPoint) && (
            <g
              transform={`translate(${projection(selectedClickPoint)![0]}, ${projection(selectedClickPoint)![1]
                })`}
            >
              <circle
                r={6 / Math.sqrt(zoom)}
                fill={palette.missedFill}
                stroke="#ffffff"
                strokeWidth={2 / Math.sqrt(zoom)}
              />
              <circle
                r={14 / Math.sqrt(zoom)}
                fill="none"
                stroke={palette.missedFill}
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
