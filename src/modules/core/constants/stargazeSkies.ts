export interface StargazeSky {
  /** Main night canvas — tinted black derived from the palette. */
  sky: string;
  /** Deeper end of the vertical gradient. */
  deep: string;
  /** Surface color for cards / panels at night. */
  card: string;
  /** Hairline border color at night. */
  border: string;
  /** Accent glow used for nebulas + star tint (usually the palette accent). */
  glow: string;
  /** Muted glow for large soft washes. */
  glowSoft: string;
}

export const STARGAZE_SKIES: Record<string, StargazeSky> = {
  "blush-sage": {
    sky: "#0D1412",
    deep: "#070C0B",
    card: "#15201C",
    border: "rgba(143,169,139,0.22)",
    glow: "#8FA98B",
    glowSoft: "rgba(143,169,139,0.16)",
  },
  "peach-moss": {
    sky: "#121410",
    deep: "#0A0C08",
    card: "#1A1E16",
    border: "rgba(224,160,112,0.22)",
    glow: "#E0A070",
    glowSoft: "rgba(224,160,112,0.15)",
  },
  "sky-stone": {
    sky: "#0C1218",
    deep: "#070B0F",
    card: "#141D25",
    border: "rgba(138,154,179,0.24)",
    glow: "#8A9AB3",
    glowSoft: "rgba(138,154,179,0.16)",
  },
  "lavender-clay": {
    sky: "#151114",
    deep: "#0D090B",
    card: "#201A1E",
    border: "rgba(194,160,184,0.22)",
    glow: "#C2A0B8",
    glowSoft: "rgba(194,160,184,0.15)",
  },
  "deep-violet": {
    sky: "#100C22",
    deep: "#0A0716",
    card: "#1A1533",
    border: "rgba(155,122,196,0.26)",
    glow: "#9B7AC4",
    glowSoft: "rgba(155,122,196,0.18)",
  },
  "plum-noir": {
    sky: "#170E14",
    deep: "#0F080D",
    card: "#23141C",
    border: "rgba(201,154,184,0.24)",
    glow: "#C99AB8",
    glowSoft: "rgba(201,154,184,0.16)",
  },
  "midnight-indigo": {
    sky: "#0D1224",
    deep: "#080B17",
    card: "#161C36",
    border: "rgba(107,122,184,0.26)",
    glow: "#6B7AB8",
    glowSoft: "rgba(107,122,184,0.18)",
  },
  "obsidian-violet": {
    sky: "#110E1F",
    deep: "#0A0813",
    card: "#1B1630",
    border: "rgba(176,152,208,0.26)",
    glow: "#B098D0",
    glowSoft: "rgba(176,152,208,0.17)",
  },
  "arctic-frost": {
    sky: "#0A161E",
    deep: "#060E13",
    card: "#12222C",
    border: "rgba(138,176,200,0.24)",
    glow: "#8AB0C8",
    glowSoft: "rgba(138,176,200,0.16)",
  },
  "forest-moss": {
    sky: "#0C130C",
    deep: "#070C07",
    card: "#141E13",
    border: "rgba(138,173,132,0.22)",
    glow: "#8AAD84",
    glowSoft: "rgba(138,173,132,0.15)",
  },
  "sunset-coral": {
    sky: "#170F0B",
    deep: "#0F0806",
    card: "#231712",
    border: "rgba(232,168,138,0.24)",
    glow: "#E8A88A",
    glowSoft: "rgba(232,168,138,0.16)",
  },
  "ocean-teal": {
    sky: "#0A1513",
    deep: "#060D0C",
    card: "#12211E",
    border: "rgba(107,176,160,0.24)",
    glow: "#6BB0A0",
    glowSoft: "rgba(107,176,160,0.16)",
  },
  "berry-wine": {
    sky: "#150D12",
    deep: "#0D070A",
    card: "#20131B",
    border: "rgba(184,122,160,0.24)",
    glow: "#B87AA0",
    glowSoft: "rgba(184,122,160,0.16)",
  },
  "desert-sand": {
    sky: "#14100C",
    deep: "#0C0806",
    card: "#1F1812",
    border: "rgba(201,184,160,0.22)",
    glow: "#C9B8A0",
    glowSoft: "rgba(201,184,160,0.15)",
  },
  "lavender-dream": {
    sky: "#110D22",
    deep: "#0A0715",
    card: "#1C1535",
    border: "rgba(184,160,214,0.26)",
    glow: "#B8A0D6",
    glowSoft: "rgba(184,160,214,0.18)",
  },
  "charcoal-mint": {
    sky: "#0B1311",
    deep: "#060C0B",
    card: "#13201D",
    border: "rgba(138,173,154,0.22)",
    glow: "#8AAD9A",
    glowSoft: "rgba(138,173,154,0.15)",
  },
  "sunset-amber": {
    sky: "#151007",
    deep: "#0D0904",
    card: "#201809",
    border: "rgba(232,184,107,0.24)",
    glow: "#E8B86B",
    glowSoft: "rgba(232,184,107,0.16)",
  },
  "nordic-slate": {
    sky: "#0D1216",
    deep: "#070A0D",
    card: "#151D23",
    border: "rgba(168,180,194,0.24)",
    glow: "#A8B4C2",
    glowSoft: "rgba(168,180,194,0.16)",
  },
};
