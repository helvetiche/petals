/** Shared course image helper — single source of truth for jpg → AVIF srcSet. */
export function courseImageAvifSrcSet(src: string): string {
  const base = src.replace(/\.jpg$/, "");
  return `${base}-360.avif 360w, ${base}-600.avif 600w`;
}
