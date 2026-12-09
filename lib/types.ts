export type PlotUnit = "feet" | "katha" | "decimal" | "sqft";
export type Language = "en" | "bn";

export type RoomType =
  | "bedroom"
  | "master_bedroom"
  | "drawing"
  | "dining"
  | "kitchen"
  | "bathroom"
  | "veranda"
  | "staircase"
  | "prayer"
  | "store"
  | "corridor"
  | "garage"
  | "lift";

export interface Room {
  id: string;
  type: RoomType;
  name: string;
  x: number; // feet from plot left
  y: number; // feet from plot top
  width: number; // feet along X
  length: number; // feet along Y
  rotation: 0 | 90 | 180 | 270;
}

export type StairType = "straight" | "l_shape" | "u_shape";
export type CardinalDirection = "north" | "east" | "south" | "west";

export interface Stair {
  id: string;
  type: StairType;
  x: number;
  y: number;
  width: number; // flight width in feet
  riserHeightIn: number; // default 6.5 inches
  treadDepthIn: number; // default 10 inches
  direction: CardinalDirection;
  connectFromFloor: number;
  connectToFloor: number;
}

export type FurnitureType =
  | "dining_table"
  | "bed_single"
  | "bed_double"
  | "sofa"
  | "wardrobe"
  | "kitchen_counter"
  | "sink"
  | "commode"
  | "study_table"
  | "coffee_table"
  | "tv_unit"
  | "fridge"
  | "shower"
  | "prayer_mat"
  | "car";

export interface FurnitureItem {
  id: string;
  type: FurnitureType;
  label: string;
  x: number;
  y: number;
  width: number;
  length: number;
  height: number;
  rotation: 0 | 90 | 180 | 270;
}

export type OpeningType = "door" | "window";

export interface WallOpening {
  id: string;
  roomId: string;
  wall: CardinalDirection;
  type: OpeningType;
  offsetFt: number; // distance from wall start
  widthFt: number;
  heightFt: number;
  sillFt: number; // 0 for door, ~3 for window
  swingOut?: boolean;
  hingeEnd?: boolean;
}

export interface FloorData {
  floorIndex: number; // 0 = Ground, 1 = 1st, etc.
  name: string;
  floorWidth?: number; // feet (defaults to design plot_width)
  floorLength?: number; // feet (defaults to design plot_length)
  offsetX?: number; // feet from plot left (defaults to 0)
  offsetY?: number; // feet from plot top (defaults to 0)
  rooms: Room[];
  stairs: Stair[];
  furniture: FurnitureItem[];
  openings: WallOpening[];
}

export interface DesignData {
  floors: FloorData[];
  notes?: string;
}

export interface DesignRecord {
  id: string;
  user_id: string;
  name: string;
  plot_length: number; // always stored in feet
  plot_width: number; // always stored in feet
  unit: PlotUnit;
  floors: number;
  floor_height: number; // feet
  wall_thickness: number; // inches (5 or 10)
  future_foundation: boolean;
  data: DesignData;
  share_enabled: boolean;
  share_slug: string | null;
  created_at: string;
  updated_at: string;
}
