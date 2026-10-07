export function unsplashImageSrcSet(url: string, widths: number[]): string {
  return widths
    .map((width) => `${url.replace(/w=\d+/, `w=${width}`)} ${width}w`)
    .join(", ");
}
