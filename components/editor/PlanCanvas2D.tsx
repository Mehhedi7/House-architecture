"use client";

import { useRef, useState } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import {
  computeStairMetrics,
  findOverlappingRoomIds,
  snapValue,
} from "@/lib/geometry";
import { formatFeetInches } from "@/lib/units";
import { UI_TEXT } from "@/lib/constants";

type DragState =
  | {
      mode: "move-room";
      id: string;
      startXFt: number;
      startYFt: number;
      origX: number;
      origY: number;
    }
  | {
      mode: "resize-room";
      id: string;
      handle: "se" | "e" | "s";
      startXFt: number;
      startYFt: number;
      origW: number;
      origL: number;
    }
  | {
      mode: "move-stair";
      id: string;
      startXFt: number;
      startYFt: number;
      origX: number;
      origY: number;
    }
  | {
      mode: "move-furniture";
      id: string;
      startXFt: number;
      startYFt: number;
      origX: number;
      origY: number;
    }
  | {
      mode: "resize-furniture";
      id: string;
      startXFt: number;
      startYFt: number;
      origW: number;
      origL: number;
    }
  | null;

export function PlanCanvas2D({ readOnly = false }: { readOnly?: boolean }) {
  const {
    design,
    data,
    activeFloorIndex,
    selected,
    gridSnapFt,
    lang,
    setSelected,
    updateRoom,
    updateStair,
    updateFurniture,
    pushSnapshot,
  } = usePlannerStore();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [drag, setDrag] = useState<DragState>(null);
  const [zoom, setZoom] = useState(1);

  if (!design) return null;

  const t = UI_TEXT[lang];
  const plotW = Number(design.plot_width) || 30;
  const plotL = Number(design.plot_length) || 40;
  const floor = data.floors[activeFloorIndex] || {
    floorIndex: activeFloorIndex,
    name: "Floor",
    rooms: [],
    stairs: [],
    furniture: [],
    openings: [],
  };

  const overlappingIds = findOverlappingRoomIds(floor.rooms);
  const pad = 4; // feet padding around plot in SVG coordinates
  const vbW = (plotW + pad * 2) / zoom;
  const vbH = (plotL + pad * 2) / zoom;
  const vbX = -pad + (plotW + pad * 2 - vbW) / 2;
  const vbY = -pad + (plotL + pad * 2 - vbH) / 2;

  function clientToFeet(clientX: number, clientY: number) {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const scale = Math.min(rect.width / vbW, rect.height / vbH);
    const drawnW = vbW * scale;
    const drawnH = vbH * scale;
    const offsetX = rect.left + (rect.width - drawnW) / 2;
    const offsetY = rect.top + (rect.height - drawnH) / 2;
    return {
      x: vbX + (clientX - offsetX) / scale,
      y: vbY + (clientY - offsetY) / scale,
    };
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!drag || readOnly) return;
    const pt = clientToFeet(e.clientX, e.clientY);
    const dx = pt.x - drag.startXFt;
    const dy = pt.y - drag.startYFt;

    if (drag.mode === "move-room") {
      updateRoom(drag.id, {
        x: snapValue(drag.origX + dx, gridSnapFt),
        y: snapValue(drag.origY + dy, gridSnapFt),
      });
    } else if (drag.mode === "resize-room") {
      const nextW =
        drag.handle === "s"
          ? drag.origW
          : Math.max(2, snapValue(drag.origW + dx, gridSnapFt));
      const nextL =
        drag.handle === "e"
          ? drag.origL
          : Math.max(2, snapValue(drag.origL + dy, gridSnapFt));
      updateRoom(drag.id, { width: nextW, length: nextL });
    } else if (drag.mode === "move-stair") {
      updateStair(drag.id, {
        x: Math.max(0, Math.min(plotW - 2, snapValue(drag.origX + dx, gridSnapFt))),
        y: Math.max(0, Math.min(plotL - 2, snapValue(drag.origY + dy, gridSnapFt))),
      });
    } else if (drag.mode === "move-furniture") {
      updateFurniture(drag.id, {
        x: Math.max(0, Math.min(plotW - 1, snapValue(drag.origX + dx, gridSnapFt))),
        y: Math.max(0, Math.min(plotL - 1, snapValue(drag.origY + dy, gridSnapFt))),
      });
    } else if (drag.mode === "resize-furniture") {
      updateFurniture(drag.id, {
        width: Math.max(1, snapValue(drag.origW + dx, gridSnapFt)),
        length: Math.max(1, snapValue(drag.origL + dy, gridSnapFt)),
      });
    }
  }

  function handlePointerUp() {
    setDrag(null);
  }

  const gridLinesX = [];
  for (let x = 0; x <= plotW; x += gridSnapFt) {
    gridLinesX.push(x);
  }
  const gridLinesY = [];
  for (let y = 0; y <= plotL; y += gridSnapFt) {
    gridLinesY.push(y);
  }

  return (
    <div className="relative w-full h-full bg-white flex flex-col overflow-hidden select-none">
      {/* Overlap warning */}
      {overlappingIds.size > 0 && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 rounded-full border border-amber-400 bg-amber-50 px-3.5 py-1 text-xs font-medium text-amber-900 shadow-xs">
          {t.overlapWarning}
        </div>
      )}

      {/* Zoom controls */}
      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-xl border border-zinc-200 bg-white/95 p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
          className="w-8 h-8 rounded-lg hover:bg-zinc-100 text-sm font-medium text-zinc-800 cursor-pointer"
          aria-label="Zoom out"
        >
          −
        </button>
        <span className="px-1.5 text-xs font-mono text-zinc-600">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.15).toFixed(2)))}
          className="w-8 h-8 rounded-lg hover:bg-zinc-100 text-sm font-medium text-zinc-800 cursor-pointer"
          aria-label="Zoom in"
        >
          +
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="w-full h-full touch-none"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerDown={(e) => {
          if (e.target === svgRef.current) setSelected(null);
        }}
      >
        {/* Plot Background */}
        <rect
          x={0}
          y={0}
          width={plotW}
          height={plotL}
          fill="#ffffff"
          stroke="#09090b"
          strokeWidth={0.18}
        />

        {/* Grid lines */}
        <g pointerEvents="none">
          {gridLinesX.map((x) => (
            <line
              key={`gx_${x}`}
              x1={x}
              y1={0}
              x2={x}
              y2={plotL}
              stroke="#09090b"
              strokeWidth={x % 5 === 0 ? 0.05 : 0.02}
              opacity={x % 5 === 0 ? 0.18 : 0.08}
            />
          ))}
          {gridLinesY.map((y) => (
            <line
              key={`gy_${y}`}
              x1={0}
              y1={y}
              x2={plotW}
              y2={y}
              stroke="#09090b"
              strokeWidth={y % 5 === 0 ? 0.05 : 0.02}
              opacity={y % 5 === 0 ? 0.18 : 0.08}
            />
          ))}
        </g>

        {/* Plot dimensions */}
        <text
          x={plotW / 2}
          y={-0.8}
          textAnchor="middle"
          fontSize={0.95}
          fill="#52525b"
          fontFamily="monospace"
        >
          {formatFeetInches(plotW)}
        </text>
        <text
          x={-1.1}
          y={plotL / 2}
          textAnchor="middle"
          fontSize={0.95}
          fill="#52525b"
          fontFamily="monospace"
          transform={`rotate(-90 -1.1 ${plotL / 2})`}
        >
          {formatFeetInches(plotL)}
        </text>

        {/* Rooms */}
        {floor.rooms.map((room) => {
          const isSelected =
            selected?.kind === "room" && selected.id === room.id;
          const isOverlap = overlappingIds.has(room.id);
          const area = Math.round(room.width * room.length);

          return (
            <g key={room.id}>
              <rect
                x={room.x}
                y={room.y}
                width={room.width}
                height={room.length}
                fill={isOverlap ? "#fef2f2" : "#ffffff"}
                fillOpacity={0.9}
                stroke={isOverlap ? "#dc2626" : "#09090b"}
                strokeWidth={isSelected ? 0.28 : 0.16}
                className={readOnly ? "" : "cursor-move"}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelected({ kind: "room", id: room.id });
                  if (readOnly) return;
                  pushSnapshot();
                  const pt = clientToFeet(e.clientX, e.clientY);
                  (e.target as Element).setPointerCapture?.(e.pointerId);
                  setDrag({
                    mode: "move-room",
                    id: room.id,
                    startXFt: pt.x,
                    startYFt: pt.y,
                    origX: room.x,
                    origY: room.y,
                  });
                }}
              />

              {/* Room Labels */}
              <g pointerEvents="none">
                <text
                  x={room.x + room.width / 2}
                  y={room.y + room.length / 2 - 0.45}
                  textAnchor="middle"
                  fontSize={Math.min(1.0, room.width * 0.14)}
                  fontWeight={600}
                  fill="#09090b"
                >
                  {room.name}
                </text>
                <text
                  x={room.x + room.width / 2}
                  y={room.y + room.length / 2 + 0.55}
                  textAnchor="middle"
                  fontSize={Math.min(0.78, room.width * 0.11)}
                  fill="#52525b"
                  fontFamily="monospace"
                >
                  {formatFeetInches(room.width)} × {formatFeetInches(room.length)}
                </text>
                <text
                  x={room.x + room.width / 2}
                  y={room.y + room.length / 2 + 1.45}
                  textAnchor="middle"
                  fontSize={Math.min(0.7, room.width * 0.1)}
                  fill="#71717a"
                  fontFamily="monospace"
                >
                  {area} sq ft
                </text>
              </g>

              {/* Resize Handles */}
              {isSelected && !readOnly && (
                <>
                  {/* Bottom-Right Corner */}
                  <rect
                    x={room.x + room.width - 0.55}
                    y={room.y + room.length - 0.55}
                    width={1.1}
                    height={1.1}
                    fill="#14532d"
                    stroke="#ffffff"
                    strokeWidth={0.12}
                    className="cursor-nwse-resize"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      pushSnapshot();
                      const pt = clientToFeet(e.clientX, e.clientY);
                      (e.target as Element).setPointerCapture?.(e.pointerId);
                      setDrag({
                        mode: "resize-room",
                        id: room.id,
                        handle: "se",
                        startXFt: pt.x,
                        startYFt: pt.y,
                        origW: room.width,
                        origL: room.length,
                      });
                    }}
                  />
                  {/* Right Edge */}
                  <rect
                    x={room.x + room.width - 0.4}
                    y={room.y + room.length / 2 - 0.5}
                    width={0.8}
                    height={1.0}
                    fill="#09090b"
                    stroke="#ffffff"
                    strokeWidth={0.1}
                    className="cursor-ew-resize"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      pushSnapshot();
                      const pt = clientToFeet(e.clientX, e.clientY);
                      (e.target as Element).setPointerCapture?.(e.pointerId);
                      setDrag({
                        mode: "resize-room",
                        id: room.id,
                        handle: "e",
                        startXFt: pt.x,
                        startYFt: pt.y,
                        origW: room.width,
                        origL: room.length,
                      });
                    }}
                  />
                  {/* Bottom Edge */}
                  <rect
                    x={room.x + room.width / 2 - 0.5}
                    y={room.y + room.length - 0.4}
                    width={1.0}
                    height={0.8}
                    fill="#09090b"
                    stroke="#ffffff"
                    strokeWidth={0.1}
                    className="cursor-ns-resize"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      pushSnapshot();
                      const pt = clientToFeet(e.clientX, e.clientY);
                      (e.target as Element).setPointerCapture?.(e.pointerId);
                      setDrag({
                        mode: "resize-room",
                        id: room.id,
                        handle: "s",
                        startXFt: pt.x,
                        startYFt: pt.y,
                        origW: room.width,
                        origL: room.length,
                      });
                    }}
                  />
                </>
              )}
            </g>
          );
        })}

        {/* Stairs */}
        {floor.stairs.map((stair) => {
          const isSelected =
            selected?.kind === "stair" && selected.id === stair.id;
          const m = computeStairMetrics(stair, Number(design.floor_height) || 10);
          const stepLines = Math.min(18, m.numTreads);

          return (
            <g
              key={stair.id}
              className={readOnly ? "" : "cursor-move"}
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelected({ kind: "stair", id: stair.id });
                if (readOnly) return;
                pushSnapshot();
                const pt = clientToFeet(e.clientX, e.clientY);
                (e.target as Element).setPointerCapture?.(e.pointerId);
                setDrag({
                  mode: "move-stair",
                  id: stair.id,
                  startXFt: pt.x,
                  startYFt: pt.y,
                  origX: stair.x,
                  origY: stair.y,
                });
              }}
            >
              <rect
                x={stair.x}
                y={stair.y}
                width={m.boxWidth}
                height={m.boxLength}
                fill="#fafafa"
                stroke={isSelected ? "#14532d" : "#09090b"}
                strokeWidth={isSelected ? 0.24 : 0.14}
              />
              {Array.from({ length: stepLines }, (_, idx) => {
                const pos = ((idx + 1) / (stepLines + 1)) * m.boxLength;
                return (
                  <line
                    key={idx}
                    x1={stair.x}
                    y1={stair.y + pos}
                    x2={stair.x + m.boxWidth}
                    y2={stair.y + pos}
                    stroke="#09090b"
                    strokeWidth={0.07}
                  />
                );
              })}
              <text
                x={stair.x + m.boxWidth / 2}
                y={stair.y + m.boxLength / 2}
                textAnchor="middle"
                fontSize={0.75}
                fontWeight={600}
                fill="#09090b"
                pointerEvents="none"
              >
                STAIR ({m.numRisers})
              </text>
            </g>
          );
        })}

        {/* Furniture */}
        {floor.furniture.map((item) => {
          const isSelected =
            selected?.kind === "furniture" && selected.id === item.id;
          return (
            <g key={item.id}>
              <rect
                x={item.x}
                y={item.y}
                width={item.width}
                height={item.length}
                fill="#ffffff"
                stroke={isSelected ? "#14532d" : "#09090b"}
                strokeWidth={isSelected ? 0.2 : 0.1}
                strokeDasharray={isSelected ? undefined : "0.3 0.15"}
                className={readOnly ? "" : "cursor-move"}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelected({ kind: "furniture", id: item.id });
                  if (readOnly) return;
                  pushSnapshot();
                  const pt = clientToFeet(e.clientX, e.clientY);
                  (e.target as Element).setPointerCapture?.(e.pointerId);
                  setDrag({
                    mode: "move-furniture",
                    id: item.id,
                    startXFt: pt.x,
                    startYFt: pt.y,
                    origX: item.x,
                    origY: item.y,
                  });
                }}
              />
              <text
                x={item.x + item.width / 2}
                y={item.y + item.length / 2 + 0.22}
                textAnchor="middle"
                fontSize={Math.min(0.65, item.width * 0.18)}
                fill="#27272a"
                pointerEvents="none"
              >
                {item.label}
              </text>
              {isSelected && !readOnly && (
                <rect
                  x={item.x + item.width - 0.45}
                  y={item.y + item.length - 0.45}
                  width={0.9}
                  height={0.9}
                  fill="#14532d"
                  stroke="#ffffff"
                  strokeWidth={0.1}
                  className="cursor-nwse-resize"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    pushSnapshot();
                    const pt = clientToFeet(e.clientX, e.clientY);
                    (e.target as Element).setPointerCapture?.(e.pointerId);
                    setDrag({
                      mode: "resize-furniture",
                      id: item.id,
                      startXFt: pt.x,
                      startYFt: pt.y,
                      origW: item.width,
                      origL: item.length,
                    });
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Doors & Windows */}
        {floor.openings.map((op) => {
          const room = floor.rooms.find((r) => r.id === op.roomId);
          if (!room) return null;
          const isSelected =
            selected?.kind === "opening" && selected.id === op.id;

          let x1 = room.x;
          let y1 = room.y;
          let x2 = room.x;
          let y2 = room.y;

          if (op.wall === "north") {
            x1 = room.x + Math.min(op.offsetFt, Math.max(0, room.width - op.widthFt));
            y1 = room.y;
            x2 = x1 + Math.min(op.widthFt, room.width);
            y2 = room.y;
          } else if (op.wall === "south") {
            x1 = room.x + Math.min(op.offsetFt, Math.max(0, room.width - op.widthFt));
            y1 = room.y + room.length;
            x2 = x1 + Math.min(op.widthFt, room.width);
            y2 = y1;
          } else if (op.wall === "west") {
            x1 = room.x;
            y1 = room.y + Math.min(op.offsetFt, Math.max(0, room.length - op.widthFt));
            x2 = room.x;
            y2 = y1 + Math.min(op.widthFt, room.length);
          } else {
            x1 = room.x + room.width;
            y1 = room.y + Math.min(op.offsetFt, Math.max(0, room.length - op.widthFt));
            x2 = x1;
            y2 = y1 + Math.min(op.widthFt, room.length);
          }

          return (
            <g
              key={op.id}
              className="cursor-pointer"
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelected({ kind: "opening", id: op.id });
              }}
            >
              {/* White gap */}
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#ffffff"
                strokeWidth={0.34}
              />
              {/* Door or Window mark */}
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isSelected ? "#14532d" : "#09090b"}
                strokeWidth={op.type === "window" ? 0.22 : 0.1}
                strokeDasharray={op.type === "door" ? "0.25 0.15" : undefined}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
