import * as THREE from "three";
import { ROOM_STYLES } from "./constants";
import { RoomType } from "./types";

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getRoomFloorTexture(roomType: RoomType): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const style = ROOM_STYLES[roomType] || ROOM_STYLES.bedroom;
  const key = style.pattern;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = style.fill;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = style.accent;
  ctx.lineWidth = 2;

  if (key === "wood") {
    for (let y = 0; y < 128; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
      const offset = (y / 32) % 2 === 0 ? 64 : 32;
      ctx.beginPath();
      ctx.moveTo(offset, y);
      ctx.lineTo(offset, y + 32);
      ctx.stroke();
    }
  } else if (key === "beige_tile" || key === "gray_tile") {
    const step = key === "beige_tile" ? 64 : 42;
    for (let i = 0; i <= 128; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }
  } else if (key === "blue_tile") {
    for (let i = 0; i <= 128; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }
  } else if (key === "prayer") {
    ctx.fillStyle = style.accent;
    for (let x = 32; x < 128; x += 64) {
      for (let y = 32; y < 128; y += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (key === "stone") {
    ctx.strokeRect(4, 4, 56, 56);
    ctx.strokeRect(68, 68, 56, 56);
  } else {
    ctx.fillStyle = style.accent;
    for (let i = 0; i < 40; i++) {
      ctx.fillRect((i * 37) % 124, (i * 53) % 124, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}
