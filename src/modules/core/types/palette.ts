export interface PalettePreview {
  bg: string;
  blush: string;
  sage: string;
}

export interface Palette {
  id: string;
  name: string;
  desc: string;
  preview: PalettePreview;
  vars: Record<string, string>;
  dark?: boolean;
}

export type PaletteId = string;
