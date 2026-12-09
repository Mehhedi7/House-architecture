"use client";

import { useState } from "react";
import { usePlannerStore } from "@/store/usePlannerStore";
import {
  FURNITURE_LIBRARY,
  ROOM_LIBRARY,
  UI_TEXT,
} from "@/lib/constants";
import { StairType } from "@/lib/types";

export function LeftPanel({ onItemAdded }: { onItemAdded?: () => void }) {
  const {
    design,
    data,
    activeFloorIndex,
    selected,
    lang,
    addRoom,
    addStair,
    addFurniture,
    addOpening,
  } = usePlannerStore();

  const [tab, setTab] = useState<"rooms" | "stairs" | "furniture" | "openings">(
    "rooms"
  );
  const t = UI_TEXT[lang];
  const floor = data.floors[activeFloorIndex];
  const plotW = Number(design?.plot_width) || 30;
  const plotL = Number(design?.plot_length) || 40;

  function handleAddStair(type: StairType) {
    addStair({
      type,
      x: Math.max(1, Math.round(plotW / 2 - 2)),
      y: Math.max(1, Math.round(plotL / 2 - 4)),
      width: 3.5,
      riserHeightIn: 6.5,
      treadDepthIn: 10,
      direction: "north",
      connectFromFloor: activeFloorIndex,
      connectToFloor: activeFloorIndex + 1,
    });
    onItemAdded?.();
  }

  function handleAddOpening(type: "door" | "window") {
    const rooms = floor?.rooms || [];
    const targetRoom =
      selected?.kind === "room"
        ? rooms.find((r) => r.id === selected.id) || rooms[0]
        : rooms[0];

    if (!targetRoom) return;

    addOpening({
      roomId: targetRoom.id,
      wall: "south",
      type,
      offsetFt: 1,
      widthFt: type === "door" ? 3 : 4,
      heightFt: type === "door" ? 7 : 4,
      sillFt: type === "door" ? 0 : 3,
    });
    onItemAdded?.();
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="grid grid-cols-4 border-b border-zinc-200 p-1 gap-1 shrink-0">
        {(
          [
            { id: "rooms", label: t.rooms },
            { id: "stairs", label: t.stairs },
            { id: "furniture", label: t.furniture },
            { id: "openings", label: lang === "bn" ? "দরজা" : "Doors" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`py-2 px-1 text-[11px] font-medium rounded-lg transition-colors cursor-pointer truncate ${
              tab === item.id
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:bg-zinc-100"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {tab === "rooms" && (
          <div className="grid grid-cols-1 gap-1.5">
            {ROOM_LIBRARY.map((tmpl) => (
              <button
                key={tmpl.type}
                type="button"
                onClick={() => {
                  const count = (floor?.rooms.length || 0) % 5;
                  addRoom({
                    type: tmpl.type,
                    name: lang === "bn" ? tmpl.bn : tmpl.en,
                    x: 2 + count * 2,
                    y: 2 + count * 2,
                    width: Math.min(tmpl.defaultWidth, plotW),
                    length: Math.min(tmpl.defaultLength, plotL),
                    rotation: 0,
                  });
                  onItemAdded?.();
                }}
                className="min-h-11 w-full rounded-xl border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 px-3 py-2 text-left transition-colors cursor-pointer flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-medium text-zinc-900">
                    {lang === "bn" ? tmpl.bn : tmpl.en}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {lang === "bn" ? tmpl.en : tmpl.bn}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                  {tmpl.defaultWidth}&apos;×{tmpl.defaultLength}&apos;
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === "stairs" && (
          <div className="space-y-2">
            {(
              [
                { type: "straight", en: "Straight Stair", bn: "সোজা সিঁড়ি" },
                { type: "l_shape", en: "L-Shape Stair", bn: "L-শেপ সিঁড়ি" },
                { type: "u_shape", en: "U-Shape Stair", bn: "U-শেপ সিঁড়ি" },
              ] as const
            ).map((s) => (
              <button
                key={s.type}
                type="button"
                onClick={() => handleAddStair(s.type)}
                className="min-h-12 w-full rounded-xl border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 px-3.5 py-2.5 text-left transition-colors cursor-pointer"
              >
                <div className="text-xs font-medium text-zinc-900">
                  {lang === "bn" ? s.bn : s.en}
                </div>
                <div className="text-[11px] text-zinc-500">
                  {lang === "bn" ? s.en : s.bn} • 6.5&quot; riser / 10&quot; tread
                </div>
              </button>
            ))}
          </div>
        )}

        {tab === "furniture" && (
          <div className="grid grid-cols-1 gap-1.5">
            {FURNITURE_LIBRARY.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => {
                  addFurniture({
                    type: item.type,
                    label: lang === "bn" ? item.bn : item.en,
                    x: Math.max(1, Math.round(plotW / 2 - item.defaultWidth / 2)),
                    y: Math.max(1, Math.round(plotL / 2 - item.defaultLength / 2)),
                    width: item.defaultWidth,
                    length: item.defaultLength,
                    height: item.defaultHeight,
                    rotation: 0,
                  });
                  onItemAdded?.();
                }}
                className="min-h-11 w-full rounded-xl border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 px-3 py-2 text-left transition-colors cursor-pointer flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-medium text-zinc-900">
                    {lang === "bn" ? item.bn : item.en}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {lang === "bn" ? item.en : item.bn}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                  {item.defaultWidth}&apos;×{item.defaultLength}&apos;
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === "openings" && (
          <div className="space-y-2.5">
            {(!floor || floor.rooms.length === 0) ? (
              <p className="text-xs text-zinc-500 p-2">
                Add a room first, then tap Door or Window to place it on a wall.
              </p>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleAddOpening("door")}
                  className="min-h-11 w-full rounded-xl border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 px-3.5 py-2.5 text-left cursor-pointer"
                >
                  <div className="text-xs font-medium text-zinc-900">
                    + {lang === "bn" ? "দরজা যোগ করুন" : "Add Door (3' × 7')"}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Places on selected or first room
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddOpening("window")}
                  className="min-h-11 w-full rounded-xl border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 px-3.5 py-2.5 text-left cursor-pointer"
                >
                  <div className="text-xs font-medium text-zinc-900">
                    + {lang === "bn" ? "জানালা যোগ করুন" : "Add Window (4' × 4')"}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Places on selected or first room
                  </div>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
