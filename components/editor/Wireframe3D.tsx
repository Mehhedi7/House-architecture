"use client";

import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import * as THREE from "three";
import { Render3DMode, usePlannerStore } from "@/store/usePlannerStore";
import { computeStairMetrics } from "@/lib/geometry";
import { getRoomFloorTexture } from "@/lib/textures3d";
import { ROOM_STYLES } from "@/lib/constants";
import { Room, Stair, WallOpening } from "@/lib/types";
import { Furniture3D } from "./Furniture3D";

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

function SolidWall({
  width,
  height,
  depth,
  position,
  mode,
  selected,
}: {
  width: number;
  height: number;
  depth: number;
  position: [number, number, number];
  mode: Render3DMode;
  selected: boolean;
}) {
  const skirtH = Math.min(0.45, height * 0.08);
  return (
    <group position={position}>
      {mode !== "wireframe" && (
        <>
          {/* Main off-white wall */}
          <mesh position={[0, skirtH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width, height - skirtH, depth]} />
            <meshStandardMaterial
              color={selected ? "#dcfce7" : "#f5f5f4"}
              roughness={0.85}
            />
          </mesh>
          {/* Darker bottom skirting */}
          <mesh position={[0, -height / 2 + skirtH / 2, 0]} receiveShadow>
            <boxGeometry args={[width + 0.04, skirtH, depth + 0.04]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.8} />
          </mesh>
        </>
      )}
      {mode !== "realistic" && (
        <WireBox
          width={width}
          height={height}
          depth={depth}
          position={[0, 0, 0]}
          color={selected ? "#14532d" : "#18181b"}
          opacity={0.85}
        />
      )}
    </group>
  );
}

function Room3D({
  room,
  floorHeight,
  wallFt,
  openings,
  isActiveFloor,
  isSelected,
  offsetX,
  offsetZ,
  mode,
  showRoof,
}: {
  room: Room;
  floorHeight: number;
  wallFt: number;
  openings: WallOpening[];
  isActiveFloor: boolean;
  isSelected: boolean;
  offsetX: number;
  offsetZ: number;
  mode: Render3DMode;
  showRoof: boolean;
}) {
  const cx = room.x + room.width / 2 - offsetX;
  const cz = room.y + room.length / 2 - offsetZ;
  const floorTex = useMemo(() => getRoomFloorTexture(room.type), [room.type]);
  const style = ROOM_STYLES[room.type] || ROOM_STYLES.bedroom;

  if (mode === "wireframe") {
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

  // Realistic / Both mode: floor + 4 walls + openings + optional roof
  return (
    <group>
      {/* Room Floor */}
      <mesh
        position={[cx, 0.04, cz]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[room.width, room.length]} />
        <meshStandardMaterial
          map={floorTex || undefined}
          color={floorTex ? "#ffffff" : style.fill}
          roughness={0.8}
        />
      </mesh>

      {/* 4 Perimeter Walls */}
      <SolidWall
        width={room.width}
        height={floorHeight}
        depth={wallFt}
        position={[cx, floorHeight / 2, room.y - offsetZ]}
        mode={mode}
        selected={isSelected}
      />
      <SolidWall
        width={room.width}
        height={floorHeight}
        depth={wallFt}
        position={[cx, floorHeight / 2, room.y + room.length - offsetZ]}
        mode={mode}
        selected={isSelected}
      />
      <SolidWall
        width={wallFt}
        height={floorHeight}
        depth={room.length}
        position={[room.x - offsetX, floorHeight / 2, cz]}
        mode={mode}
        selected={isSelected}
      />
      <SolidWall
        width={wallFt}
        height={floorHeight}
        depth={room.length}
        position={[room.x + room.width - offsetX, floorHeight / 2, cz]}
        mode={mode}
        selected={isSelected}
      />

      {/* Optional Roof / Ceiling Slab */}
      {showRoof && (
        <mesh position={[cx, floorHeight + 0.1, cz]} castShadow receiveShadow>
          <boxGeometry args={[room.width + wallFt, 0.2, room.length + wallFt]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.9} />
        </mesh>
      )}

      {/* Doors (wood panel) & Windows (light-blue transparent glass) */}
      {openings.map((op) => {
        const w = Math.min(op.widthFt, op.wall === "north" || op.wall === "south" ? room.width : room.length);
        const h = Math.min(op.heightFt, floorHeight - 0.4);
        const y = op.sillFt + h / 2;
        let ox = cx;
        let oz = cz;
        let bw = w;
        let bd = wallFt + 0.14;

        if (op.wall === "north") {
          ox = room.x + Math.min(op.offsetFt, Math.max(0, room.width - w)) + w / 2 - offsetX;
          oz = room.y - offsetZ;
        } else if (op.wall === "south") {
          ox = room.x + Math.min(op.offsetFt, Math.max(0, room.width - w)) + w / 2 - offsetX;
          oz = room.y + room.length - offsetZ;
        } else if (op.wall === "west") {
          ox = room.x - offsetX;
          oz = room.y + Math.min(op.offsetFt, Math.max(0, room.length - w)) + w / 2 - offsetZ;
          bw = wallFt + 0.14;
          bd = w;
        } else {
          ox = room.x + room.width - offsetX;
          oz = room.y + Math.min(op.offsetFt, Math.max(0, room.length - w)) + w / 2 - offsetZ;
          bw = wallFt + 0.14;
          bd = w;
        }

        return (
          <mesh key={op.id} position={[ox, y, oz]}>
            <boxGeometry args={[bw, h, bd]} />
            {op.type === "door" ? (
              <meshStandardMaterial color="#78350f" roughness={0.7} />
            ) : (
              <meshStandardMaterial
                color="#7dd3fc"
                transparent
                opacity={0.55}
                roughness={0.2}
                metalness={0.1}
              />
            )}
          </mesh>
        );
      })}
    </group>
  );
}

function Stair3D({
  stair,
  floorHeight,
  offsetX,
  offsetZ,
  isActiveFloor,
  mode,
}: {
  stair: Stair;
  floorHeight: number;
  offsetX: number;
  offsetZ: number;
  isActiveFloor: boolean;
  mode: Render3DMode;
}) {
  const m = computeStairMetrics(stair, floorHeight);
  const color = isActiveFloor ? "#09090b" : "#71717a";
  const opacity = isActiveFloor ? 0.95 : 0.45;

  const rotRad =
    stair.direction === "east"
      ? -Math.PI / 2
      : stair.direction === "south"
      ? Math.PI
      : stair.direction === "west"
      ? Math.PI / 2
      : 0;

  // Build steps in local coordinates centered around (0, 0) where -Z is UP direction ("north")
  const steps = useMemo(() => {
    const arr: { w: number; h: number; d: number; x: number; y: number; z: number }[] = [];
    const count = m.numTreads;
    const halfW = m.rawWidth / 2;
    const halfL = m.rawLength / 2;

    if (stair.type === "straight") {
      for (let i = 0; i < count; i++) {
        arr.push({
          w: stair.width,
          h: m.actualRiserFt,
          d: m.treadFt,
          x: 0,
          y: (i + 0.5) * m.actualRiserFt,
          z: halfL - (i + 0.5) * m.treadFt,
        });
      }
    } else if (stair.type === "l_shape") {
      const half = Math.ceil(count / 2);
      for (let i = 0; i < half; i++) {
        arr.push({
          w: stair.width,
          h: m.actualRiserFt,
          d: m.treadFt,
          x: -halfW + stair.width / 2,
          y: (i + 0.5) * m.actualRiserFt,
          z: halfL - (i + 0.5) * m.treadFt,
        });
      }
      const landZ = halfL - half * m.treadFt - stair.width / 2;
      arr.push({
        w: stair.width,
        h: m.actualRiserFt,
        d: stair.width,
        x: -halfW + stair.width / 2,
        y: (half + 0.5) * m.actualRiserFt,
        z: landZ,
      });
      for (let j = half; j < count; j++) {
        const idx = j - half;
        arr.push({
          w: m.treadFt,
          h: m.actualRiserFt,
          d: stair.width,
          x: -halfW + stair.width + (idx + 0.5) * m.treadFt,
          y: (j + 1.5) * m.actualRiserFt,
          z: landZ,
        });
      }
    } else {
      const half = Math.ceil(count / 2);
      for (let i = 0; i < half; i++) {
        arr.push({
          w: stair.width,
          h: m.actualRiserFt,
          d: m.treadFt,
          x: -halfW + stair.width / 2,
          y: (i + 0.5) * m.actualRiserFt,
          z: halfL - (i + 0.5) * m.treadFt,
        });
      }
      const landZ = halfL - half * m.treadFt - stair.width / 2;
      arr.push({
        w: stair.width * 2 + 0.5,
        h: m.actualRiserFt,
        d: stair.width,
        x: 0,
        y: (half + 0.5) * m.actualRiserFt,
        z: landZ,
      });
      for (let j = half; j < count; j++) {
        const idx = j - half;
        arr.push({
          w: stair.width,
          h: m.actualRiserFt,
          d: m.treadFt,
          x: halfW - stair.width / 2,
          y: (j + 1.5) * m.actualRiserFt,
          z: landZ + stair.width / 2 + (idx + 0.5) * m.treadFt,
        });
      }
    }

    return arr;
  }, [stair.type, stair.width, m]);

  const groupX = stair.x + m.boxWidth / 2 - offsetX;
  const groupZ = stair.y + m.boxLength / 2 - offsetZ;

  return (
    <group position={[groupX, 0, groupZ]} rotation={[0, rotRad, 0]}>
      {steps.map((s, idx) => (
        <group key={idx} position={[s.x, s.y, s.z]}>
          {mode !== "wireframe" && (
            <mesh castShadow receiveShadow>
              <boxGeometry args={[s.w, s.h, s.d]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
            </mesh>
          )}
          {mode !== "realistic" && (
            <WireBox
              width={s.w}
              height={s.h}
              depth={s.d}
              position={[0, 0, 0]}
              color={color}
              opacity={opacity}
            />
          )}
        </group>
      ))}

      {/* Railing posts */}
      {mode !== "wireframe" &&
        steps
          .filter((_, idx) => idx % 3 === 0 || idx === steps.length - 1)
          .map((s, idx) => (
            <mesh
              key={`rail_${idx}`}
              position={[s.x - s.w / 2 + 0.1, s.y + 1.4, s.z]}
              castShadow
            >
              <cylinderGeometry args={[0.05, 0.05, 2.8, 8]} />
              <meshStandardMaterial color="#3f3f46" metalness={0.5} roughness={0.4} />
            </mesh>
          ))}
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
    render3DMode,
    showRoof3D,
    showAllFloors3D,
    explodedGapFt,
  } = usePlannerStore();

  if (!design) return null;

  const plotW = Number(design.plot_width) || 30;
  const plotL = Number(design.plot_length) || 40;
  const floorH = Number(design.floor_height) || 10;
  const wallFt = Math.max(0.25, (Number(design.wall_thickness) || 5) / 12);
  const offsetX = plotW / 2;
  const offsetZ = plotL / 2;

  const floorsToRender = showAllFloors3D
    ? data.floors
    : data.floors.filter((f) => f.floorIndex === activeFloorIndex);

  const maxDim = Math.max(plotW, plotL, design.floors * floorH);
  const isWireframeOnly = render3DMode === "wireframe";

  return (
    <div className="w-full h-full relative">
      <Canvas
        id={canvasId}
        shadows={!isWireframeOnly}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        camera={{
          position: [maxDim * 0.9, maxDim * 0.75, maxDim * 0.9],
          fov: 45,
          near: 0.5,
          far: 1000,
        }}
      >
        <color
          attach="background"
          args={[isWireframeOnly ? "#ffffff" : "#eef4f8"]}
        />
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} />

        {/* Lighting for Realistic / Both modes */}
        {!isWireframeOnly && (
          <>
            <ambientLight intensity={0.65} />
            <hemisphereLight args={["#f8fafc", "#cbd5e1", 0.55]} />
            <directionalLight
              position={[maxDim * 0.8, maxDim * 1.4, maxDim * 0.6]}
              intensity={0.95}
              castShadow
              shadow-mapSize={[1024, 1024]}
              shadow-camera-left={-maxDim}
              shadow-camera-right={maxDim}
              shadow-camera-top={maxDim}
              shadow-camera-bottom={-maxDim}
            />

            {/* Ground plane */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, -0.36, 0]}
              receiveShadow
            >
              <planeGeometry args={[maxDim * 5, maxDim * 5]} />
              <meshStandardMaterial color="#e5e7eb" roughness={0.95} />
            </mesh>
          </>
        )}

        {/* Ground Plot Boundary */}
        <Line
          points={[
            [-offsetX, 0.02, -offsetZ],
            [offsetX, 0.02, -offsetZ],
            [offsetX, 0.02, offsetZ],
            [-offsetX, 0.02, offsetZ],
            [-offsetX, 0.02, -offsetZ],
          ]}
          color="#52525b"
          lineWidth={1.2}
          dashed
          dashSize={1}
          gapSize={0.5}
        />

        {floorsToRender.map((floor) => {
          const yBase = floor.floorIndex * (floorH + explodedGapFt);
          const isActive = floor.floorIndex === activeFloorIndex;
          const effW = floor.floorWidth ?? plotW;
          const effL = floor.floorLength ?? plotL;
          const slabCx = (floor.offsetX ?? 0) + effW / 2 - offsetX;
          const slabCz = (floor.offsetY ?? 0) + effL / 2 - offsetZ;

          return (
            <group key={floor.floorIndex} position={[0, yBase, 0]}>
              {/* Floor Slab */}
              {isWireframeOnly ? (
                <WireBox
                  width={effW}
                  height={0.35}
                  depth={effL}
                  position={[slabCx, -0.175, slabCz]}
                  color={isActive ? "#a1a1aa" : "#d4d4d8"}
                  opacity={0.45}
                />
              ) : (
                <mesh position={[slabCx, -0.175, slabCz]} receiveShadow>
                  <boxGeometry args={[effW, 0.35, effL]} />
                  <meshStandardMaterial color="#d4d4d8" roughness={0.9} />
                </mesh>
              )}

              {floor.rooms.map((room) => (
                <Room3D
                  key={room.id}
                  room={room}
                  floorHeight={floorH}
                  wallFt={wallFt}
                  openings={floor.openings.filter((o) => o.roomId === room.id)}
                  isActiveFloor={isActive}
                  isSelected={selected?.kind === "room" && selected.id === room.id}
                  offsetX={offsetX}
                  offsetZ={offsetZ}
                  mode={render3DMode}
                  showRoof={showRoof3D}
                />
              ))}

              {floor.stairs.map((stair) => (
                <Stair3D
                  key={stair.id}
                  stair={stair}
                  floorHeight={floorH}
                  offsetX={offsetX}
                  offsetZ={offsetZ}
                  isActiveFloor={isActive}
                  mode={render3DMode}
                />
              ))}

              {floor.furniture.map((item) => (
                <Furniture3D
                  key={item.id}
                  item={item}
                  offsetX={offsetX}
                  offsetZ={offsetZ}
                  mode={render3DMode}
                />
              ))}
            </group>
          );
        })}

        {/* Future Foundation Ghost Outline */}
        {design.future_foundation && showAllFloors3D && (
          <group
            position={[0, data.floors.length * (floorH + explodedGapFt), 0]}
          >
            <WireBox
              width={plotW * 0.85}
              height={floorH}
              depth={plotL * 0.85}
              position={[0, floorH / 2, 0]}
              color="#71717a"
              opacity={0.4}
            />
          </group>
        )}
      </Canvas>
    </div>
  );
}
