"use client";

import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import * as THREE from "three";
import { usePlannerStore } from "@/store/usePlannerStore";
import { computeStairMetrics } from "@/lib/geometry";
import { FurnitureItem, Room, Stair, WallOpening } from "@/lib/types";

function WireBox({
  width,
  height,
  depth,
  position,
  color = "#09090b",
  opacity = 1,
}: {
  width: number;
  height: number;
  depth: number;
  position: [number, number, number];
  color?: string;
  opacity?: number;
}) {
  const edges = useMemo(() => {
    const box = new THREE.BoxGeometry(width, height, depth);
    const geo = new THREE.EdgesGeometry(box);
    box.dispose();
    return geo;
  }, [width, height, depth]);

  return (
    <lineSegments geometry={edges} position={position}>
      <lineBasicMaterial
        color={color}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </lineSegments>
  );
}

function RoomWireframe({
  room,
  floorHeight,
  openings,
  isActiveFloor,
  isSelected,
  offsetX,
  offsetZ,
}: {
  room: Room;
  floorHeight: number;
  openings: WallOpening[];
  isActiveFloor: boolean;
  isSelected: boolean;
  offsetX: number;
  offsetZ: number;
}) {
  const cx = room.x + room.width / 2 - offsetX;
  const cz = room.y + room.length / 2 - offsetZ;
  const color = isSelected ? "#14532d" : isActiveFloor ? "#09090b" : "#71717a";
  const opacity = isActiveFloor ? 0.92 : 0.45;

  return (
    <group>
      <WireBox
        width={room.width}
        height={floorHeight}
        depth={room.length}
        position={[cx, floorHeight / 2, cz]}
        color={color}
        opacity={opacity}
      />
      {openings.map((op) => {
        const w = Math.min(op.widthFt, op.wall === "north" || op.wall === "south" ? room.width : room.length);
        const h = Math.min(op.heightFt, floorHeight - 0.5);
        const y = op.sillFt + h / 2;
        let ox = cx;
        let oz = cz;
        let bw = w;
        let bd = 0.25;

        if (op.wall === "north") {
          ox = room.x + Math.min(op.offsetFt, Math.max(0, room.width - w)) + w / 2 - offsetX;
          oz = room.y - offsetZ;
        } else if (op.wall === "south") {
          ox = room.x + Math.min(op.offsetFt, Math.max(0, room.width - w)) + w / 2 - offsetX;
          oz = room.y + room.length - offsetZ;
        } else if (op.wall === "west") {
          ox = room.x - offsetX;
          oz = room.y + Math.min(op.offsetFt, Math.max(0, room.length - w)) + w / 2 - offsetZ;
          bw = 0.25;
          bd = w;
        } else {
          ox = room.x + room.width - offsetX;
          oz = room.y + Math.min(op.offsetFt, Math.max(0, room.length - w)) + w / 2 - offsetZ;
          bw = 0.25;
          bd = w;
        }

        return (
          <WireBox
            key={op.id}
            width={bw}
            height={h}
            depth={bd}
            position={[ox, y, oz]}
            color={op.type === "door" ? "#09090b" : "#52525b"}
            opacity={isActiveFloor ? 0.9 : 0.4}
          />
        );
      })}
    </group>
  );
}

function StairWireframe({
  stair,
  floorHeight,
  offsetX,
  offsetZ,
  isActiveFloor,
}: {
  stair: Stair;
  floorHeight: number;
  offsetX: number;
  offsetZ: number;
  isActiveFloor: boolean;
}) {
  const m = computeStairMetrics(stair, floorHeight);
  const color = isActiveFloor ? "#09090b" : "#71717a";
  const opacity = isActiveFloor ? 0.95 : 0.45;

  const steps = useMemo(() => {
    const arr: { w: number; h: number; d: number; x: number; y: number; z: number }[] = [];
    const count = m.numTreads;

    if (stair.type === "straight") {
      for (let i = 0; i < count; i++) {
        const y = (i + 0.5) * m.actualRiserFt;
        const z = stair.y + (i + 0.5) * m.treadFt - offsetZ;
        const x = stair.x + stair.width / 2 - offsetX;
        arr.push({ w: stair.width, h: m.actualRiserFt, d: m.treadFt, x, y, z });
      }
    } else if (stair.type === "l_shape") {
      const half = Math.ceil(count / 2);
      for (let i = 0; i < half; i++) {
        arr.push({
          w: stair.width,
          h: m.actualRiserFt,
          d: m.treadFt,
          x: stair.x + stair.width / 2 - offsetX,
          y: (i + 0.5) * m.actualRiserFt,
          z: stair.y + (i + 0.5) * m.treadFt - offsetZ,
        });
      }
      // Landing
      const landZ = stair.y + half * m.treadFt + stair.width / 2 - offsetZ;
      arr.push({
        w: stair.width,
        h: m.actualRiserFt,
        d: stair.width,
        x: stair.x + stair.width / 2 - offsetX,
        y: (half + 0.5) * m.actualRiserFt,
        z: landZ,
      });
      for (let j = half; j < count; j++) {
        const idx = j - half;
        arr.push({
          w: m.treadFt,
          h: m.actualRiserFt,
          d: stair.width,
          x: stair.x + stair.width + (idx + 0.5) * m.treadFt - offsetX,
          y: (j + 1.5) * m.actualRiserFt,
          z: landZ,
        });
      }
    } else {
      // U-shape
      const half = Math.ceil(count / 2);
      for (let i = 0; i < half; i++) {
        arr.push({
          w: stair.width,
          h: m.actualRiserFt,
          d: m.treadFt,
          x: stair.x + stair.width / 2 - offsetX,
          y: (i + 0.5) * m.actualRiserFt,
          z: stair.y + (i + 0.5) * m.treadFt - offsetZ,
        });
      }
      const landZ = stair.y + half * m.treadFt + stair.width / 2 - offsetZ;
      arr.push({
        w: stair.width * 2 + 0.5,
        h: m.actualRiserFt,
        d: stair.width,
        x: stair.x + stair.width + 0.25 - offsetX,
        y: (half + 0.5) * m.actualRiserFt,
        z: landZ,
      });
      for (let j = half; j < count; j++) {
        const idx = j - half;
        arr.push({
          w: stair.width,
          h: m.actualRiserFt,
          d: m.treadFt,
          x: stair.x + stair.width * 1.5 + 0.5 - offsetX,
          y: (j + 1.5) * m.actualRiserFt,
          z: stair.y + (half - idx - 0.5) * m.treadFt - offsetZ,
        });
      }
    }

    return arr;
  }, [stair, m, offsetX, offsetZ]);

  return (
    <group>
      {steps.map((s, idx) => (
        <WireBox
          key={idx}
          width={s.w}
          height={s.h}
          depth={s.d}
          position={[s.x, s.y, s.z]}
          color={color}
          opacity={opacity}
        />
      ))}
    </group>
  );
}

function FurnitureWireframe({
  item,
  offsetX,
  offsetZ,
  isActiveFloor,
}: {
  item: FurnitureItem;
  offsetX: number;
  offsetZ: number;
  isActiveFloor: boolean;
}) {
  const cx = item.x + item.width / 2 - offsetX;
  const cz = item.y + item.length / 2 - offsetZ;
  const color = isActiveFloor ? "#27272a" : "#a1a1aa";
  const opacity = isActiveFloor ? 0.8 : 0.35;

  return (
    <group>
      <WireBox
        width={item.width}
        height={item.height}
        depth={item.length}
        position={[cx, item.height / 2, cz]}
        color={color}
        opacity={opacity}
      />
      {item.type === "dining_table" && (
        <>
          <WireBox width={1.2} height={1.6} depth={1.2} position={[cx - item.width / 2 - 0.8, 0.8, cz]} color={color} opacity={opacity} />
          <WireBox width={1.2} height={1.6} depth={1.2} position={[cx + item.width / 2 + 0.8, 0.8, cz]} color={color} opacity={opacity} />
          <WireBox width={1.2} height={1.6} depth={1.2} position={[cx, 0.8, cz - item.length / 2 - 0.8]} color={color} opacity={opacity} />
          <WireBox width={1.2} height={1.6} depth={1.2} position={[cx, 0.8, cz + item.length / 2 + 0.8]} color={color} opacity={opacity} />
        </>
      )}
    </group>
  );
}

export function Wireframe3D({
  canvasId = "ghor-3d-canvas",
}: {
  canvasId?: string;
}) {
  const {
    design,
    data,
    activeFloorIndex,
    selected,
    showAllFloors3D,
    explodedGapFt,
  } = usePlannerStore();

  if (!design) return null;

  const plotW = Number(design.plot_width) || 30;
  const plotL = Number(design.plot_length) || 40;
  const floorH = Number(design.floor_height) || 10;
  const offsetX = plotW / 2;
  const offsetZ = plotL / 2;

  const floorsToRender = showAllFloors3D
    ? data.floors
    : data.floors.filter((f) => f.floorIndex === activeFloorIndex);

  const maxDim = Math.max(plotW, plotL, design.floors * floorH);

  return (
    <div className="w-full h-full bg-white relative">
      <Canvas
        id={canvasId}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        camera={{
          position: [maxDim * 0.9, maxDim * 0.75, maxDim * 0.9],
          fov: 45,
          near: 0.5,
          far: 1000,
        }}
      >
        <color attach="background" args={["#ffffff"]} />
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} />

        {/* Ground Plot Boundary */}
        <Line
          points={[
            [-offsetX, 0.02, -offsetZ],
            [offsetX, 0.02, -offsetZ],
            [offsetX, 0.02, offsetZ],
            [-offsetX, 0.02, offsetZ],
            [-offsetX, 0.02, -offsetZ],
          ]}
          color="#71717a"
          lineWidth={1.2}
          dashed
          dashSize={1}
          gapSize={0.5}
        />

        {floorsToRender.map((floor) => {
          const yBase = floor.floorIndex * (floorH + explodedGapFt);
          const isActive = floor.floorIndex === activeFloorIndex;

          return (
            <group key={floor.floorIndex} position={[0, yBase, 0]}>
              {/* Floor Slab Outline */}
              <WireBox
                width={plotW}
                height={0.35}
                depth={plotL}
                position={[0, -0.175, 0]}
                color={isActive ? "#a1a1aa" : "#d4d4d8"}
                opacity={0.45}
              />

              {floor.rooms.map((room) => (
                <RoomWireframe
                  key={room.id}
                  room={room}
                  floorHeight={floorH}
                  openings={floor.openings.filter((o) => o.roomId === room.id)}
                  isActiveFloor={isActive}
                  isSelected={selected?.kind === "room" && selected.id === room.id}
                  offsetX={offsetX}
                  offsetZ={offsetZ}
                />
              ))}

              {floor.stairs.map((stair) => (
                <StairWireframe
                  key={stair.id}
                  stair={stair}
                  floorHeight={floorH}
                  offsetX={offsetX}
                  offsetZ={offsetZ}
                  isActiveFloor={isActive}
                />
              ))}

              {floor.furniture.map((item) => (
                <FurnitureWireframe
                  key={item.id}
                  item={item}
                  offsetX={offsetX}
                  offsetZ={offsetZ}
                  isActiveFloor={isActive}
                />
              ))}
            </group>
          );
        })}

        {/* Future Foundation Ghost Outline */}
        {design.future_foundation && showAllFloors3D && (
          <group
            position={[
              0,
              data.floors.length * (floorH + explodedGapFt),
              0,
            ]}
          >
            <WireBox
              width={plotW * 0.85}
              height={floorH}
              depth={plotL * 0.85}
              position={[0, floorH / 2, 0]}
              color="#a1a1aa"
              opacity={0.35}
            />
          </group>
        )}
      </Canvas>
    </div>
  );
}
