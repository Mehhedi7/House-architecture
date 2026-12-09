import { DesignRecord } from "@/lib/types";

export function DesignThumbnail({ design }: { design: DesignRecord }) {
  const plotW = Math.max(10, Number(design.plot_width) || 30);
  const plotL = Math.max(10, Number(design.plot_length) || 40);
  const groundFloor = design.data?.floors?.[0];
  const rooms = groundFloor?.rooms || [];

  const pad = 12;
  const viewW = 240;
  const viewH = 140;
  const scale = Math.min((viewW - pad * 2) / plotW, (viewH - pad * 2) / plotL);
  const offsetX = (viewW - plotW * scale) / 2;
  const offsetY = (viewH - plotL * scale) / 2;

  return (
    <div className="w-full h-36 rounded-xl border border-zinc-200 bg-white arch-grid-bg flex items-center justify-center overflow-hidden">
      <svg viewBox={`0 0 ${viewW} ${viewH}`} className="w-full h-full">
        {/* Plot outline */}
        <rect
          x={offsetX}
          y={offsetY}
          width={plotW * scale}
          height={plotL * scale}
          fill="#ffffff"
          stroke="#71717a"
          strokeWidth={1}
          strokeDasharray="3 2"
        />
        {/* Rooms */}
        {rooms.map((room) => (
          <rect
            key={room.id}
            x={offsetX + room.x * scale}
            y={offsetY + room.y * scale}
            width={Math.max(2, room.width * scale)}
            height={Math.max(2, room.length * scale)}
            fill="#ffffff"
            stroke="#09090b"
            strokeWidth={1.25}
          />
        ))}
        {rooms.length === 0 && (
          <text
            x={viewW / 2}
            y={viewH / 2 + 4}
            textAnchor="middle"
            fontSize="10"
            fill="#a1a1aa"
          >
            Empty Plan ({plotW}&apos; × {plotL}&apos;)
          </text>
        )}
      </svg>
    </div>
  );
}
