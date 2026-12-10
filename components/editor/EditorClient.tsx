"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { withSupabaseRetry } from "@/lib/supabase/retry";
import { DesignRecord } from "@/lib/types";
import { usePlannerStore } from "@/store/usePlannerStore";
import { getFloorLabel, UI_TEXT } from "@/lib/constants";
import {
  exportJsonDesign,
  exportPdfPlans,
  exportPng3D,
} from "@/lib/exportUtils";
import { PlanCanvas2D } from "./PlanCanvas2D";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";

const Wireframe3D = dynamic(
  () => import("./Wireframe3D").then((m) => m.Wireframe3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-white text-xs text-zinc-500">
        Loading 3D Wireframe...
      </div>
    ),
  }
);

export function EditorClient({
  initialDesign,
  readOnly = false,
}: {
  initialDesign: DesignRecord;
  readOnly?: boolean;
}) {
  const {
    design,
    data,
    activeFloorIndex,
    viewMode,
    render2DMode,
    render3DMode,
    showRoof3D,
    showAllFloors3D,
    explodedGapFt,
    gridSnapFt,
    lang,
    saveStatus,
    past,
    future,
    initDesign,
    setViewMode,
    setRender2DMode,
    setRender3DMode,
    setShowRoof3D,
    setActiveFloor,
    setShowAllFloors3D,
    setExplodedGapFt,
    setGridSnapFt,
    setLang,
    setSaveStatus,
    updateDesignMeta,
    addFloor,
    removeFloor,
    updateFloorSize,
    undo,
    redo,
    rotateSelected,
    deleteSelected,
  } = usePlannerStore();

  const [mobileSheet, setMobileSheet] = useState<"none" | "left" | "right">(
    "none"
  );
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFloorSizeModal, setShowFloorSizeModal] = useState(false);
  const [showAddFloorModal, setShowAddFloorModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    initDesign(initialDesign);
  }, [initialDesign, initDesign]);

  // Auto-save to Supabase
  const saveToDb = useCallback(async () => {
    if (readOnly || !design) return;
    setSaveStatus("saving");
    const supabase = createClient();
    try {
      await withSupabaseRetry(async () => {
        const { error } = await supabase
          .from("gp_designs")
          .update({
            data,
            floors: Math.min(6, Math.max(1, data.floors.length)),
          })
          .eq("id", design.id);
        if (error) throw error;
      });
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }, [design, data, readOnly, setSaveStatus]);

  useEffect(() => {
    if (readOnly || saveStatus !== "unsaved") return;
    const timer = setTimeout(() => {
      saveToDb();
    }, 1200);
    return () => clearTimeout(timer);
  }, [saveStatus, readOnly, saveToDb]);

  // Keyboard shortcuts
  useEffect(() => {
    if (readOnly) return;
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        rotateSelected();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [readOnly, undo, redo, deleteSelected, rotateSelected]);

  if (!design) return null;
  const t = UI_TEXT[lang];

  async function handleToggleShare() {
    if (!design) return;
    const nextEnabled = !design.share_enabled;
    const slug =
      design.share_slug ||
      `${design.id.slice(0, 8)}-${Math.random().toString(36).slice(2, 6)}`;
    const supabase = createClient();
    const { error } = await supabase
      .from("gp_designs")
      .update({ share_enabled: nextEnabled, share_slug: slug })
      .eq("id", design.id);

    if (!error) {
      updateDesignMeta({ share_enabled: nextEnabled, share_slug: slug });
    }
  }

  const shareUrl =
    typeof window !== "undefined" && design.share_slug
      ? `${window.location.origin}/share/${design.share_slug}`
      : "";

  return (
    <div className="h-dvh w-full flex flex-col bg-white overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b border-zinc-200 px-2.5 sm:px-4 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {!readOnly && (
            <Link
              href="/dashboard"
              className="min-h-9 px-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 flex items-center text-xs font-medium text-zinc-700 shrink-0"
            >
              ←
            </Link>
          )}
          <div className="truncate">
            <div className="text-sm font-semibold text-zinc-900 truncate">
              {design.name}
            </div>
            {!readOnly && (
              <div className="text-[10px] text-zinc-500">
                {saveStatus === "saving"
                  ? t.saving
                  : saveStatus === "error"
                  ? "Save failed — retrying"
                  : t.saved}
              </div>
            )}
          </div>
        </div>

        {/* Center 2D/3D Toggle */}
        <div className="flex rounded-xl bg-zinc-100 p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("2d")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-all ${
              viewMode === "2d"
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-600"
            }`}
          >
            {t.plan2d}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-all ${
              viewMode === "3d"
                ? "bg-white text-zinc-900 shadow-xs"
                : "text-zinc-600"
            }`}
          >
            {t.wireframe3d}
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {!readOnly && (
            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                onClick={undo}
                disabled={past.length === 0}
                className="min-h-8 px-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-40 text-xs cursor-pointer"
                title="Ctrl+Z"
              >
                ↶ {t.undo}
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={future.length === 0}
                className="min-h-8 px-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-40 text-xs cursor-pointer"
                title="Ctrl+Y"
              >
                ↷ {t.redo}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "bn" : "en")}
            className="min-h-8 px-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-medium cursor-pointer"
          >
            {lang === "en" ? "বাংলা" : "EN"}
          </button>

          {!readOnly && (
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="min-h-8 px-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs font-medium cursor-pointer"
            >
              {t.share}
            </button>
          )}

          <div className="hidden md:flex items-center gap-1">
            {viewMode === "3d" && (
              <button
                type="button"
                onClick={() => exportPng3D("ghor-3d-canvas", design.name)}
                className="min-h-8 px-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs cursor-pointer"
              >
                {t.exportPng}
              </button>
            )}
            <button
              type="button"
              onClick={() => exportPdfPlans(design, data)}
              className="min-h-8 px-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs cursor-pointer"
            >
              {t.exportPdf}
            </button>
            <button
              type="button"
              onClick={() => exportJsonDesign(design, data)}
              className="min-h-8 px-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-xs cursor-pointer"
            >
              {t.exportJson}
            </button>
          </div>
        </div>
      </header>

      {/* Floor Tabs & Mode Controls */}
      <div className="h-11 border-b border-zinc-200 px-3 flex items-center justify-between gap-3 bg-[#f8f8f6] overflow-x-auto shrink-0">
        <div className="flex items-center gap-1 shrink-0">
          {data.floors.map((f) => {
            const isActive = activeFloorIndex === f.floorIndex;
            const canRemove = !readOnly && f.floorIndex > 0 && isActive;
            return (
              <div
                key={f.floorIndex}
                className={`inline-flex items-center rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[#14532d] text-white"
                    : "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveFloor(f.floorIndex)}
                  className={`py-1 cursor-pointer ${
                    canRemove ? "pl-3 pr-1.5" : "px-3"
                  }`}
                >
                  {getFloorLabel(f.floorIndex, lang)}
                </button>
                {canRemove && (
                  <button
                    type="button"
                    onClick={() => removeFloor(f.floorIndex)}
                    title={`Remove ${getFloorLabel(f.floorIndex, lang)}`}
                    aria-label={`Remove ${getFloorLabel(f.floorIndex, lang)}`}
                    className="pr-2 pl-1 py-1 text-white/80 hover:text-white cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
          {!readOnly && (
            <button
              type="button"
              onClick={() => setShowAddFloorModal(true)}
              className="px-2.5 py-1 rounded-lg border border-[#14532d] bg-[#14532d]/5 hover:bg-[#14532d]/15 text-xs font-medium text-[#14532d] cursor-pointer whitespace-nowrap"
              title="Add or manage floors"
            >
              + {lang === "bn" ? "তলা" : "Floor"}
            </button>
          )}
          {!readOnly && (() => {
            const activeFloor = data.floors[activeFloorIndex];
            const fw = activeFloor?.floorWidth ?? Number(design.plot_width);
            const fl = activeFloor?.floorLength ?? Number(design.plot_length);
            return (
              <button
                type="button"
                onClick={() => setShowFloorSizeModal(true)}
                className="ml-1 px-2.5 py-1 rounded-lg border border-zinc-300 bg-white hover:border-[#14532d] text-[11px] font-mono text-zinc-700 cursor-pointer whitespace-nowrap"
                title="Change active floor size"
              >
                {fw}&apos;×{fl}&apos; ✎
              </button>
            );
          })()}
        </div>

        {viewMode === "2d" ? (
          <div className="flex items-center gap-2.5 text-xs shrink-0">
            <div className="flex rounded-lg bg-zinc-200/70 p-0.5">
              <button
                type="button"
                onClick={() => setRender2DMode("colored")}
                className={`px-2 py-0.5 rounded-md text-xs font-medium cursor-pointer ${
                  render2DMode === "colored"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-zinc-600"
                }`}
              >
                Colored
              </button>
              <button
                type="button"
                onClick={() => setRender2DMode("line")}
                className={`px-2 py-0.5 rounded-md text-xs font-medium cursor-pointer ${
                  render2DMode === "line"
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-zinc-600"
                }`}
              >
                Line only
              </button>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-zinc-500 hidden sm:inline">{t.snapGrid}:</span>
              {([0.5, 1] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setGridSnapFt(s)}
                  className={`px-2 py-0.5 rounded-md border text-xs cursor-pointer ${
                    gridSnapFt === s
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white text-zinc-700"
                  }`}
                >
                  {s === 0.5 ? '6"' : "1'"}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-xs shrink-0">
            <div className="flex rounded-lg bg-zinc-200/70 p-0.5">
              {(
                [
                  { id: "realistic", label: "Realistic" },
                  { id: "wireframe", label: "Wireframe" },
                  { id: "both", label: "Both" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRender3DMode(m.id)}
                  className={`px-2 py-0.5 rounded-md text-xs font-medium cursor-pointer ${
                    render3DMode === m.id
                      ? "bg-white text-zinc-900 shadow-xs"
                      : "text-zinc-600"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {render3DMode !== "wireframe" && (
              <button
                type="button"
                onClick={() => setShowRoof3D(!showRoof3D)}
                className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer whitespace-nowrap ${
                  showRoof3D
                    ? "border-[#14532d] bg-[#14532d] text-white"
                    : "border-zinc-300 bg-white text-zinc-800"
                }`}
              >
                Show roof
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowAllFloors3D(!showAllFloors3D)}
              className="px-2.5 py-1 rounded-lg border border-zinc-300 bg-white text-zinc-800 cursor-pointer whitespace-nowrap"
            >
              {showAllFloors3D ? t.showAllFloors : t.showOnlyThis}
            </button>
            <label className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-zinc-600">{t.explodedView}:</span>
              <input
                type="range"
                min={0}
                max={15}
                step={0.5}
                value={explodedGapFt}
                onChange={(e) => setExplodedGapFt(Number(e.target.value))}
                className="w-20 accent-[#14532d]"
              />
            </label>
          </div>
        )}
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {!readOnly && (
          <aside className="hidden lg:block w-64 border-r border-zinc-200 shrink-0 min-h-0">
            <LeftPanel />
          </aside>
        )}

        <main className="flex-1 min-w-0 min-h-0 relative">
          {viewMode === "2d" ? (
            <PlanCanvas2D readOnly={readOnly} />
          ) : (
            <Wireframe3D />
          )}
        </main>

        <aside className="hidden lg:block w-72 border-l border-zinc-200 shrink-0 min-h-0">
          <RightPanel />
        </aside>
      </div>

      {/* Mobile Bottom Controls */}
      <div className="lg:hidden border-t border-zinc-200 bg-white p-2 flex items-center gap-2 shrink-0">
        {!readOnly && (
          <button
            type="button"
            onClick={() =>
              setMobileSheet((s) => (s === "left" ? "none" : "left"))
            }
            className="flex-1 min-h-10 rounded-xl bg-[#14532d] text-white text-xs font-medium cursor-pointer"
          >
            + Add ({t.rooms} / {t.stairs})
          </button>
        )}
        <button
          type="button"
          onClick={() =>
            setMobileSheet((s) => (s === "right" ? "none" : "right"))
          }
          className="flex-1 min-h-10 rounded-xl border border-zinc-300 bg-white text-zinc-900 text-xs font-medium cursor-pointer"
        >
          {t.properties} / {t.summary}
        </button>
      </div>

      {/* Mobile Bottom Sheet */}
      {mobileSheet !== "none" && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/30 flex flex-col justify-end">
          <div
            className="flex-1"
            onClick={() => setMobileSheet("none")}
          />
          <div className="h-[68vh] bg-white rounded-t-2xl border-t border-zinc-200 flex flex-col overflow-hidden shadow-xl">
            <div className="px-4 py-2.5 border-b border-zinc-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-900">
                {mobileSheet === "left" ? "Add Elements" : `${t.properties} & ${t.summary}`}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheet("none")}
                className="px-2.5 py-1 rounded-lg border border-zinc-200 text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {mobileSheet === "left" ? (
                <LeftPanel onItemAdded={() => setMobileSheet("none")} />
              ) : (
                <RightPanel />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Manage Floors Modal */}
      {showAddFloorModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-zinc-200 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-zinc-900">
                  {lang === "bn" ? "তলা যোগ করুন" : "Add More Floors"}
                </h3>
                <p className="text-xs text-zinc-500">
                  Current: {data.floors.length}{" "}
                  {data.floors.length === 1 ? "floor" : "floors"} (max 15)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFloorModal(false)}
                className="w-8 h-8 rounded-lg border border-zinc-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                disabled={data.floors.length >= 15}
                onClick={() => {
                  addFloor();
                  setShowAddFloorModal(false);
                }}
                className="w-full min-h-11 rounded-xl bg-[#14532d] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-medium px-4 cursor-pointer text-left flex items-center justify-between"
              >
                <span>
                  + Add Blank {getFloorLabel(data.floors.length, lang)}
                </span>
                <span className="text-xs opacity-80">Empty</span>
              </button>

              <button
                type="button"
                disabled={data.floors.length >= 15}
                onClick={() => {
                  addFloor(activeFloorIndex);
                  setShowAddFloorModal(false);
                }}
                className="w-full min-h-11 rounded-xl border border-[#14532d] bg-[#14532d]/5 hover:bg-[#14532d]/10 disabled:opacity-50 text-[#14532d] text-sm font-medium px-4 cursor-pointer text-left flex items-center justify-between"
              >
                <span>
                  + Copy {getFloorLabel(activeFloorIndex, lang)} Layout
                </span>
                <span className="text-xs">Duplicate</span>
              </button>

              {data.floors.length > 1 && (
                <div className="pt-2 border-t border-zinc-200 space-y-1.5">
                  <div className="text-[11px] font-medium text-zinc-600">
                    {lang === "bn"
                      ? "তলা পরিচালনা (১ম তলা বাদে মুছতে পারবেন)"
                      : "Manage Floors (1st/Ground floor cannot be removed)"}
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-1">
                    {data.floors.map((f) => (
                      <div
                        key={f.floorIndex}
                        className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-zinc-800">
                          {getFloorLabel(f.floorIndex, lang)}
                        </span>
                        {f.floorIndex === 0 ? (
                          <span className="text-[11px] text-zinc-400">
                            {lang === "bn" ? "মূল তলা" : "Base (Kept)"}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => removeFloor(f.floorIndex)}
                            className="rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                          >
                            {lang === "bn" ? "মুছুন" : "Remove"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floor Size Modal */}
      {showFloorSizeModal && (() => {
        const activeFloor = data.floors[activeFloorIndex];
        if (!activeFloor) return null;
        const plotW = Number(design.plot_width) || 30;
        const plotL = Number(design.plot_length) || 40;
        const fw = activeFloor.floorWidth ?? plotW;
        const fl = activeFloor.floorLength ?? plotL;
        const fox = activeFloor.offsetX ?? 0;
        const foy = activeFloor.offsetY ?? 0;

        return (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white border border-zinc-200 p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-zinc-900">
                    {getFloorLabel(activeFloorIndex, lang)} Size
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Plot: {plotW}&apos; × {plotL}&apos;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFloorSizeModal(false)}
                  className="w-8 h-8 rounded-lg border border-zinc-200 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Width (ft)
                  </label>
                  <input
                    type="number"
                    min={4}
                    max={300}
                    step={0.5}
                    value={fw}
                    onChange={(e) =>
                      updateFloorSize(activeFloorIndex, {
                        floorWidth: Math.max(4, Number(e.target.value) || plotW),
                      })
                    }
                    className="w-full min-h-10 rounded-xl border border-zinc-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Length (ft)
                  </label>
                  <input
                    type="number"
                    min={4}
                    max={300}
                    step={0.5}
                    value={fl}
                    onChange={(e) =>
                      updateFloorSize(activeFloorIndex, {
                        floorLength: Math.max(4, Number(e.target.value) || plotL),
                      })
                    }
                    className="w-full min-h-10 rounded-xl border border-zinc-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Offset X (ft)
                  </label>
                  <input
                    type="number"
                    step={0.5}
                    value={fox}
                    onChange={(e) =>
                      updateFloorSize(activeFloorIndex, {
                        offsetX: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full min-h-10 rounded-xl border border-zinc-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Offset Y (ft)
                  </label>
                  <input
                    type="number"
                    step={0.5}
                    value={foy}
                    onChange={(e) =>
                      updateFloorSize(activeFloorIndex, {
                        offsetY: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full min-h-10 rounded-xl border border-zinc-300 px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    updateFloorSize(activeFloorIndex, {
                      floorWidth: plotW,
                      floorLength: plotL,
                      offsetX: 0,
                      offsetY: 0,
                    })
                  }
                  className="flex-1 min-h-10 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-medium text-zinc-800 cursor-pointer"
                >
                  Match Plot
                </button>
                <button
                  type="button"
                  onClick={() => setShowFloorSizeModal(false)}
                  className="flex-1 min-h-10 rounded-xl bg-[#14532d] hover:bg-[#166534] text-xs font-medium text-white cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Share & Export Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-zinc-200 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-900">
                Share &amp; Export
              </h3>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="w-8 h-8 rounded-lg border border-zinc-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <label className="flex items-center justify-between rounded-xl border border-zinc-200 p-3 cursor-pointer">
              <div>
                <div className="text-sm font-medium text-zinc-900">
                  Public Read-only Link
                </div>
                <div className="text-xs text-zinc-500">
                  Anyone with the link can view 2D &amp; 3D
                </div>
              </div>
              <input
                type="checkbox"
                checked={design.share_enabled}
                onChange={handleToggleShare}
                className="h-4 w-4 accent-[#14532d]"
              />
            </label>

            {design.share_enabled && shareUrl && (
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-xs bg-zinc-50"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 1500);
                  }}
                  className="rounded-xl bg-[#14532d] text-white px-3.5 py-2 text-xs font-medium cursor-pointer"
                >
                  {copiedLink ? "Copied" : "Copy"}
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => {
                  if (viewMode !== "3d") setViewMode("3d");
                  setTimeout(() => exportPng3D("ghor-3d-canvas", design.name), 300);
                }}
                className="min-h-10 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-medium cursor-pointer"
              >
                {t.exportPng}
              </button>
              <button
                type="button"
                onClick={() => exportPdfPlans(design, data)}
                className="min-h-10 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-medium cursor-pointer"
              >
                {t.exportPdf}
              </button>
              <button
                type="button"
                onClick={() => exportJsonDesign(design, data)}
                className="min-h-10 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-medium cursor-pointer"
              >
                {t.exportJson}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
