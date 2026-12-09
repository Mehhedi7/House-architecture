"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { FurnitureItem } from "@/lib/types";
import { Render3DMode } from "@/store/usePlannerStore";

function SolidPart({
  size,
  position,
  color,
  mode,
  roughness = 0.75,
  metalness = 0.05,
}: {
  size: [number, number, number];
  position: [number, number, number];
  color: string;
  mode: Render3DMode;
  roughness?: number;
  metalness?: number;
}) {
  const edgesGeo = useMemo(() => {
    const b = new THREE.BoxGeometry(...size);
    const e = new THREE.EdgesGeometry(b);
    b.dispose();
    return e;
  }, [size]);

  return (
    <group position={position}>
      {mode !== "wireframe" && (
        <mesh castShadow receiveShadow>
          <boxGeometry args={size} />
          <meshStandardMaterial
            color={color}
            roughness={roughness}
            metalness={metalness}
          />
        </mesh>
      )}
      {mode !== "realistic" && (
        <lineSegments geometry={edgesGeo}>
          <lineBasicMaterial color="#18181b" />
        </lineSegments>
      )}
    </group>
  );
}

export function Furniture3D({
  item,
  offsetX,
  offsetZ,
  mode,
}: {
  item: FurnitureItem;
  offsetX: number;
  offsetZ: number;
  mode: Render3DMode;
}) {
  const cx = item.x + item.width / 2 - offsetX;
  const cz = item.y + item.length / 2 - offsetZ;
  const w = item.width;
  const l = item.length;
  const h = item.height;

  if (item.type === "bed_single" || item.type === "bed_double") {
    const isDouble = item.type === "bed_double" || w >= 4.8;
    return (
      <group position={[cx, 0, cz]}>
        {/* Wooden base frame */}
        <SolidPart size={[w, h * 0.45, l]} position={[0, h * 0.225, 0]} color="#7c4a21" mode={mode} />
        {/* Headboard */}
        <SolidPart size={[w, h * 1.4, 0.25]} position={[0, h * 0.7, -l / 2 + 0.125]} color="#5c3415" mode={mode} />
        {/* Mattress */}
        <SolidPart size={[w - 0.2, h * 0.35, l - 0.35]} position={[0, h * 0.62, 0.1]} color="#f8fafc" mode={mode} />
        {/* Blanket */}
        <SolidPart size={[w - 0.18, h * 0.12, l * 0.55]} position={[0, h * 0.84, l * 0.18]} color={isDouble ? "#94a3b8" : "#93c5fd"} mode={mode} />
        {/* Pillows */}
        {isDouble ? (
          <>
            <SolidPart size={[w * 0.35, 0.28, 0.9]} position={[-w * 0.22, h * 0.9, -l / 2 + 0.85]} color="#ffffff" mode={mode} />
            <SolidPart size={[w * 0.35, 0.28, 0.9]} position={[w * 0.22, h * 0.9, -l / 2 + 0.85]} color="#ffffff" mode={mode} />
          </>
        ) : (
          <SolidPart size={[w * 0.6, 0.28, 0.9]} position={[0, h * 0.9, -l / 2 + 0.85]} color="#ffffff" mode={mode} />
        )}
      </group>
    );
  }

  if (item.type === "sofa") {
    const arm = Math.min(0.5, w * 0.1);
    return (
      <group position={[cx, 0, cz]}>
        {/* Base */}
        <SolidPart size={[w, h * 0.45, l]} position={[0, h * 0.225, 0]} color="#475569" mode={mode} />
        {/* Backrest */}
        <SolidPart size={[w, h * 0.6, l * 0.24]} position={[0, h * 0.7, -l * 0.38]} color="#334155" mode={mode} />
        {/* Armrests */}
        <SolidPart size={[arm, h * 0.4, l]} position={[-w / 2 + arm / 2, h * 0.6, 0]} color="#334155" mode={mode} />
        <SolidPart size={[arm, h * 0.4, l]} position={[w / 2 - arm / 2, h * 0.6, 0]} color="#334155" mode={mode} />
        {/* Cushions */}
        <SolidPart size={[w - arm * 2 - 0.1, h * 0.2, l * 0.7]} position={[0, h * 0.52, l * 0.1]} color="#94a3b8" mode={mode} />
      </group>
    );
  }

  if (item.type === "dining_table") {
    const legH = h * 0.88;
    const lx = w / 2 - 0.25;
    const lz = l / 2 - 0.25;
    return (
      <group position={[cx, 0, cz]}>
        {/* Tabletop */}
        <SolidPart size={[w, 0.2, l]} position={[0, h - 0.1, 0]} color="#78350f" mode={mode} />
        {/* 4 Legs */}
        {[
          [-lx, -lz],
          [lx, -lz],
          [-lx, lz],
          [lx, lz],
        ].map(([x, z], idx) => (
          <SolidPart key={idx} size={[0.2, legH, 0.2]} position={[x, legH / 2, z]} color="#5c280a" mode={mode} />
        ))}
        {/* 4 Chairs */}
        {[
          { x: 0, z: -l / 2 - 0.75, rot: 0 },
          { x: 0, z: l / 2 + 0.75, rot: Math.PI },
          { x: -w / 2 - 0.75, z: 0, rot: Math.PI / 2 },
          { x: w / 2 + 0.75, z: 0, rot: -Math.PI / 2 },
        ].map((c, idx) => (
          <group key={idx} position={[c.x, 0, c.z]} rotation={[0, c.rot, 0]}>
            <SolidPart size={[1.2, 0.15, 1.2]} position={[0, 1.45, 0]} color="#92400e" mode={mode} />
            <SolidPart size={[1.2, 1.4, 0.15]} position={[0, 2.15, -0.52]} color="#78350f" mode={mode} />
            <SolidPart size={[1.1, 1.4, 1.1]} position={[0, 0.7, 0]} color="#5c280a" mode={mode} />
          </group>
        ))}
      </group>
    );
  }

  if (item.type === "wardrobe") {
    return (
      <group position={[cx, 0, cz]}>
        <SolidPart size={[w, h, l]} position={[0, h / 2, 0]} color="#854d0e" mode={mode} />
        {/* Door panels */}
        <SolidPart size={[w * 0.46, h - 0.3, 0.08]} position={[-w * 0.24, h / 2, l / 2 + 0.04]} color="#a16207" mode={mode} />
        <SolidPart size={[w * 0.46, h - 0.3, 0.08]} position={[w * 0.24, h / 2, l / 2 + 0.04]} color="#a16207" mode={mode} />
        {/* Handles */}
        <SolidPart size={[0.08, 0.6, 0.1]} position={[-0.25, h * 0.5, l / 2 + 0.1]} color="#e4e4e7" mode={mode} metalness={0.6} />
        <SolidPart size={[0.08, 0.6, 0.1]} position={[0.25, h * 0.5, l / 2 + 0.1]} color="#e4e4e7" mode={mode} metalness={0.6} />
      </group>
    );
  }

  if (item.type === "kitchen_counter") {
    return (
      <group position={[cx, 0, cz]}>
        {/* Cabinet base */}
        <SolidPart size={[w, h - 0.2, l]} position={[0, (h - 0.2) / 2, 0]} color="#e2e8f0" mode={mode} />
        {/* Countertop */}
        <SolidPart size={[w + 0.1, 0.2, l + 0.1]} position={[0, h - 0.1, 0]} color="#334155" mode={mode} />
        {/* Stove plate */}
        <SolidPart size={[w * 0.3, 0.08, l * 0.7]} position={[-w * 0.25, h + 0.04, 0]} color="#1e293b" mode={mode} />
        {/* Sink basin */}
        <SolidPart size={[w * 0.26, 0.08, l * 0.65]} position={[w * 0.22, h + 0.02, 0]} color="#cbd5e1" mode={mode} metalness={0.5} />
      </group>
    );
  }

  if (item.type === "sink") {
    return (
      <group position={[cx, 0, cz]}>
        <SolidPart size={[w * 0.35, h * 0.75, l * 0.4]} position={[0, h * 0.375, 0]} color="#f1f5f9" mode={mode} />
        <SolidPart size={[w, h * 0.25, l]} position={[0, h * 0.875, 0]} color="#ffffff" mode={mode} />
        <SolidPart size={[0.12, 0.35, 0.12]} position={[0, h + 0.15, -l * 0.3]} color="#94a3b8" mode={mode} metalness={0.7} />
      </group>
    );
  }

  if (item.type === "commode") {
    return (
      <group position={[cx, 0, cz]}>
        {/* Tank */}
        <SolidPart size={[w * 0.85, h * 1.4, l * 0.3]} position={[0, h * 0.7, -l * 0.35]} color="#f8fafc" mode={mode} />
        {/* Bowl */}
        <SolidPart size={[w * 0.8, h * 0.85, l * 0.65]} position={[0, h * 0.425, l * 0.15]} color="#ffffff" mode={mode} />
        {/* Seat */}
        <SolidPart size={[w * 0.82, 0.12, l * 0.62]} position={[0, h * 0.9, l * 0.15]} color="#e2e8f0" mode={mode} />
      </group>
    );
  }

  if (item.type === "coffee_table") {
    return (
      <group position={[cx, 0, cz]}>
        <SolidPart size={[w, 0.16, l]} position={[0, h - 0.08, 0]} color="#92400e" mode={mode} />
        <SolidPart size={[w * 0.8, h - 0.16, l * 0.8]} position={[0, (h - 0.16) / 2, 0]} color="#78350f" mode={mode} />
      </group>
    );
  }

  if (item.type === "tv_unit") {
    return (
      <group position={[cx, 0, cz]}>
        <SolidPart size={[w, h * 0.75, l]} position={[0, h * 0.375, 0]} color="#475569" mode={mode} />
        <SolidPart size={[w * 0.78, h * 0.9, 0.15]} position={[0, h * 1.2, 0]} color="#0f172a" mode={mode} />
      </group>
    );
  }

  if (item.type === "fridge") {
    return (
      <group position={[cx, 0, cz]}>
        <SolidPart size={[w, h, l]} position={[0, h / 2, 0]} color="#cbd5e1" mode={mode} metalness={0.3} />
        <SolidPart size={[0.08, h * 0.4, 0.1]} position={[w * 0.36, h * 0.7, l / 2 + 0.05]} color="#475569" mode={mode} />
        <SolidPart size={[0.08, h * 0.35, 0.1]} position={[w * 0.36, h * 0.28, l / 2 + 0.05]} color="#475569" mode={mode} />
      </group>
    );
  }

  if (item.type === "shower") {
    return (
      <group position={[cx, 0, cz]}>
        <SolidPart size={[w, 0.12, l]} position={[0, 0.06, 0]} color="#bae6fd" mode={mode} />
        <SolidPart size={[0.12, h * 0.85, 0.12]} position={[0, h * 0.425, -l / 2 + 0.15]} color="#94a3b8" mode={mode} metalness={0.6} />
        <SolidPart size={[0.5, 0.1, 0.5]} position={[0, h * 0.86, -l / 2 + 0.45]} color="#cbd5e1" mode={mode} metalness={0.6} />
      </group>
    );
  }

  if (item.type === "prayer_mat") {
    return (
      <group position={[cx, 0, cz]}>
        <SolidPart size={[w, 0.08, l]} position={[0, 0.04, 0]} color="#15803d" mode={mode} />
      </group>
    );
  }

  if (item.type === "car") {
    return (
      <group position={[cx, 0, cz]}>
        <SolidPart size={[w, h * 0.45, l]} position={[0, h * 0.3, 0]} color="#64748b" mode={mode} metalness={0.3} roughness={0.4} />
        <SolidPart size={[w * 0.82, h * 0.42, l * 0.5]} position={[0, h * 0.72, 0]} color="#334155" mode={mode} metalness={0.2} />
      </group>
    );
  }

  // Study table + chair
  return (
    <group position={[cx, 0, cz]}>
      <SolidPart size={[w, 0.18, l]} position={[0, h - 0.09, 0]} color="#92400e" mode={mode} />
      <SolidPart size={[w * 0.28, h - 0.18, l - 0.1]} position={[w * 0.34, (h - 0.18) / 2, 0]} color="#78350f" mode={mode} />
      <SolidPart size={[0.18, h - 0.18, l - 0.1]} position={[-w * 0.44, (h - 0.18) / 2, 0]} color="#78350f" mode={mode} />
      {/* Chair */}
      <SolidPart size={[1.3, 0.15, 1.3]} position={[-w * 0.15, 1.45, l / 2 + 0.7]} color="#334155" mode={mode} />
      <SolidPart size={[1.3, 1.3, 0.15]} position={[-w * 0.15, 2.1, l / 2 + 1.3]} color="#1e293b" mode={mode} />
    </group>
  );
}
