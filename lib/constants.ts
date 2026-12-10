import { FurnitureType, Language, RoomType } from "./types";

export interface RoomStyle {
  fill: string;
  accent: string;
  pattern: "wood" | "beige_tile" | "gray_tile" | "blue_tile" | "prayer" | "stone" | "stair" | "concrete";
}

export const ROOM_STYLES: Record<RoomType, RoomStyle> = {
  bedroom: { fill: "#ead6b8", accent: "#c7a97e", pattern: "wood" },
  master_bedroom: { fill: "#e3caa5", accent: "#b89566", pattern: "wood" },
  drawing: { fill: "#f5efe6", accent: "#dfd3c3", pattern: "beige_tile" },
  dining: { fill: "#f5efe6", accent: "#dfd3c3", pattern: "beige_tile" },
  corridor: { fill: "#f2ece1", accent: "#d8cec0", pattern: "beige_tile" },
  kitchen: { fill: "#e5e7eb", accent: "#cbd5e1", pattern: "gray_tile" },
  bathroom: { fill: "#dbeafe", accent: "#93c5fd", pattern: "blue_tile" },
  prayer: { fill: "#dcfce7", accent: "#86efac", pattern: "prayer" },
  veranda: { fill: "#e7e5e4", accent: "#c7c2be", pattern: "stone" },
  staircase: { fill: "#e4e4e7", accent: "#a1a1aa", pattern: "stair" },
  store: { fill: "#d4d4d8", accent: "#a1a1aa", pattern: "concrete" },
  garage: { fill: "#d4d4d8", accent: "#a1a1aa", pattern: "concrete" },
  lift: { fill: "#d4d4d8", accent: "#a1a1aa", pattern: "concrete" },
};

export interface RoomTemplate {
  type: RoomType;
  en: string;
  bn: string;
  defaultWidth: number;
  defaultLength: number;
  presetEn: string;
  presetBn: string;
}

export const ROOM_LIBRARY: RoomTemplate[] = [
  { type: "bedroom", en: "Bedroom", bn: "শোবার ঘর", defaultWidth: 12, defaultLength: 12, presetEn: "Bed, Wardrobe, Study Table, Door", presetBn: "খাটের সেট, আলমারি, টেবিল, দরজা" },
  { type: "master_bedroom", en: "Master Bedroom", bn: "মাস্টার বেডরুম", defaultWidth: 14, defaultLength: 12, presetEn: "Bed, Wardrobe, Sofa, Study, Door", presetBn: "ডাবল বেড, আলমারি, সোফা, দরজা" },
  { type: "drawing", en: "Drawing Room", bn: "বসার ঘর", defaultWidth: 14, defaultLength: 12, presetEn: "Sofa Set, Coffee Table, TV, Door", presetBn: "সোফা, টেবিল, টিভি ইউনিট, দরজা" },
  { type: "dining", en: "Dining", bn: "খাবার ঘর", defaultWidth: 12, defaultLength: 10, presetEn: "Dining Table + Chairs, Hand Basin", presetBn: "ডাইনিং টেবিল ও চেয়ার, বেসিন" },
  { type: "kitchen", en: "Kitchen", bn: "রান্নাঘর", defaultWidth: 8, defaultLength: 10, presetEn: "Counter + Stove + Sink, Fridge", presetBn: "কাউন্টার, চুলা, সিংক, ফ্রিজ" },
  { type: "bathroom", en: "Bathroom/Toilet", bn: "বাথরুম", defaultWidth: 5, defaultLength: 7, presetEn: "Commode, Basin, Shower, Door", presetBn: "কমোড, বেসিন, শাওয়ার, দরজা" },
  { type: "veranda", en: "Veranda/Balcony", bn: "বারান্দা", defaultWidth: 10, defaultLength: 4, presetEn: "Seating, Side Table", presetBn: "বসার আসন, ছোট টেবিল" },
  { type: "staircase", en: "Staircase", bn: "সিঁড়ি", defaultWidth: 8, defaultLength: 12, presetEn: "Staircase Flight, Door", presetBn: "সিঁড়ি ও দরজা" },
  { type: "prayer", en: "Prayer Room", bn: "নামাজের ঘর", defaultWidth: 7, defaultLength: 8, presetEn: "Prayer Mat, Book Rack, Door", presetBn: "জায়নামাজ, শেলফ, দরজা" },
  { type: "store", en: "Store Room", bn: "স্টোর রুম", defaultWidth: 6, defaultLength: 8, presetEn: "Storage Rack, Door", presetBn: "স্টোরেজ র‍্যাক, দরজা" },
  { type: "corridor", en: "Corridor", bn: "করিডোর", defaultWidth: 4, defaultLength: 12, presetEn: "Shoe Rack", presetBn: "জুতার র‍্যাক" },
  { type: "garage", en: "Garage/Parking", bn: "গ্যারেজ", defaultWidth: 12, defaultLength: 18, presetEn: "Car Parking", presetBn: "গাড়ি পার্কিং" },
  { type: "lift", en: "Lift", bn: "লিফট", defaultWidth: 6, defaultLength: 6, presetEn: "Lift Door", presetBn: "লিফটের দরজা" },
];

export interface FurnitureTemplate {
  type: FurnitureType;
  en: string;
  bn: string;
  defaultWidth: number;
  defaultLength: number;
  defaultHeight: number;
}

export const FURNITURE_LIBRARY: FurnitureTemplate[] = [
  { type: "dining_table", en: "Dining Table", bn: "ডাইনিং টেবিল", defaultWidth: 5, defaultLength: 3.5, defaultHeight: 2.5 },
  { type: "bed_single", en: "Single Bed", bn: "সিঙ্গেল বেড", defaultWidth: 3.5, defaultLength: 6.5, defaultHeight: 2 },
  { type: "bed_double", en: "Double Bed", bn: "ডাবল বেড", defaultWidth: 6, defaultLength: 6.5, defaultHeight: 2 },
  { type: "sofa", en: "Sofa", bn: "সোফা", defaultWidth: 6.5, defaultLength: 3, defaultHeight: 2.8 },
  { type: "coffee_table", en: "Center Table", bn: "সেন্টার টেবিল", defaultWidth: 3.5, defaultLength: 2, defaultHeight: 1.5 },
  { type: "tv_unit", en: "TV Cabinet", bn: "টিভি ক্যাবিনেট", defaultWidth: 5, defaultLength: 1.5, defaultHeight: 2 },
  { type: "wardrobe", en: "Wardrobe", bn: "আলমারি", defaultWidth: 5, defaultLength: 2, defaultHeight: 7 },
  { type: "kitchen_counter", en: "Kitchen Counter", bn: "কিচেন কাউন্টার", defaultWidth: 7, defaultLength: 2, defaultHeight: 3 },
  { type: "fridge", en: "Refrigerator", bn: "ফ্রিজ", defaultWidth: 2.5, defaultLength: 2.5, defaultHeight: 5.5 },
  { type: "sink", en: "Sink / Basin", bn: "সিংক / বেসিন", defaultWidth: 2.5, defaultLength: 1.8, defaultHeight: 2.8 },
  { type: "commode", en: "Commode", bn: "কমোড", defaultWidth: 1.8, defaultLength: 2.3, defaultHeight: 1.5 },
  { type: "shower", en: "Shower Area", bn: "শাওয়ার", defaultWidth: 3, defaultLength: 3, defaultHeight: 7 },
  { type: "study_table", en: "Study Table", bn: "পড়ার টেবিল", defaultWidth: 4, defaultLength: 2, defaultHeight: 2.5 },
  { type: "prayer_mat", en: "Prayer Mat", bn: "জায়নামাজ", defaultWidth: 2.5, defaultLength: 4, defaultHeight: 0.1 },
  { type: "car", en: "Car", bn: "গাড়ি", defaultWidth: 6, defaultLength: 13, defaultHeight: 4.8 },
];

export function getFloorLabel(index: number, lang: Language): string {
  if (lang === "bn") {
    const bnNames = [
      "নিচতলা",
      "১ম তলা",
      "২য় তলা",
      "৩য় তলা",
      "৪র্থ তলা",
      "৫ম তলা",
      "৬ষ্ঠ তলা",
      "৭ম তলা",
      "৮ম তলা",
      "৯ম তলা",
      "১০ম তলা",
    ];
    return bnNames[index] || `${index} তলা`;
  }
  if (index === 0) return "Ground";
  if (index === 1) return "1st Floor";
  if (index === 2) return "2nd Floor";
  if (index === 3) return "3rd Floor";
  return `${index}th Floor`;
}

export const UI_TEXT = {
  en: {
    myDesigns: "My Designs",
    newDesign: "+ New Design",
    emptyDesigns: "No designs yet. Tap + New Design to start.",
    floors: "Floors",
    plot: "Plot",
    edited: "Edited",
    openEditor: "Open",
    rename: "Rename",
    duplicate: "Duplicate",
    delete: "Delete",
    confirmDelete: "Delete this design permanently?",
    cancel: "Cancel",
    create: "Create Design",
    plan2d: "2D Plan",
    wireframe3d: "3D Wireframe",
    rooms: "Rooms",
    stairs: "Stairs",
    furniture: "Furniture",
    openings: "Doors & Windows",
    summary: "Summary",
    properties: "Properties",
    selectHint: "Tap any room, stair, furniture, or opening to edit its properties.",
    showAllFloors: "All floors",
    showOnlyThis: "Only this floor",
    explodedView: "Exploded",
    snapGrid: "Snap",
    undo: "Undo",
    redo: "Redo",
    saved: "Saved",
    saving: "Saving...",
    exportPng: "PNG 3D",
    exportPdf: "PDF Plan",
    exportJson: "JSON",
    share: "Share",
    disclaimer:
      "This is a planning aid and not a legal or structural drawing. Consult a licensed architect and engineer and follow local building rules.",
    overlapWarning: "Warning: Some rooms overlap!",
    plotArea: "Plot Area",
    floorBuiltArea: "Floor Built Area",
    totalBuiltArea: "Total Built Area",
    groundCoverage: "Ground Coverage",
    rotate: "Rotate 90°",
    deleteItem: "Delete",
  },
  bn: {
    myDesigns: "আমার ডিজাইন",
    newDesign: "+ নতুন ডিজাইন",
    emptyDesigns: "এখনো কোনো ডিজাইন নেই। শুরু করতে + নতুন ডিজাইন ট্যাপ করুন।",
    floors: "তলা",
    plot: "প্লট",
    edited: "সম্পাদিত",
    openEditor: "খুলুন",
    rename: "নাম বদলান",
    duplicate: "কপি করুন",
    delete: "মুছুন",
    confirmDelete: "এই ডিজাইনটি স্থায়ীভাবে মুছে ফেলবেন?",
    cancel: "বাতিল",
    create: "ডিজাইন তৈরি করুন",
    plan2d: "২ডি প্ল্যান",
    wireframe3d: "৩ডি ওয়্যারফ্রেম",
    rooms: "ঘরসমূহ",
    stairs: "সিঁড়ি",
    furniture: "আসবাবপত্র",
    openings: "দরজা ও জানালা",
    summary: "সারসংক্ষেপ",
    properties: "বৈশিষ্ট্য",
    selectHint: "বৈশিষ্ট্য পরিবর্তন করতে যেকোনো ঘর, সিঁড়ি বা আসবাবপত্র নির্বাচন করুন।",
    showAllFloors: "সব তলা",
    showOnlyThis: "শুধু এই তলা",
    explodedView: "এক্সপ্লোডেড",
    snapGrid: "গ্রিড স্ন্যাপ",
    undo: "পূর্বাবস্থা",
    redo: "পুনরায়",
    saved: "সংরক্ষিত",
    saving: "সংরক্ষণ হচ্ছে...",
    exportPng: "PNG ৩ডি",
    exportPdf: "PDF প্ল্যান",
    exportJson: "JSON",
    share: "শেয়ার",
    disclaimer:
      "এটি একটি পরিকল্পনা সহায়ক এবং কোনো আইনি বা স্ট্রাকচারাল ড্রয়িং নয়। অনুমোদিত স্থপতি ও প্রকৌশলীর পরামর্শ নিন এবং স্থানীয় বিল্ডিং কোড অনুসরণ করুন।",
    overlapWarning: "সতর্কতা: কিছু ঘর একে অপরের ওপর পড়ে গেছে!",
    plotArea: "প্লটের আয়তন",
    floorBuiltArea: "এই তলার আয়তন",
    totalBuiltArea: "মোট নির্মিত আয়তন",
    groundCoverage: "গ্রাউন্ড কাভারেজ",
    rotate: "৯০° ঘোরান",
    deleteItem: "মুছুন",
  },
} as const;
