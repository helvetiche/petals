/** Native-platform detection — no Capacitor dep required on web. */

type CapacitorGlobal = {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
};

function capacitor(): CapacitorGlobal | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
}

/** True inside a Capacitor Android/iOS WebView. False on mobile browsers. */
export function isNative(): boolean {
  try {
    return capacitor()?.isNativePlatform?.() ?? false;
  } catch {
    return false;
  }
}

/** Best-effort platform: "ios" | "android" | "web". */
export function getPlatform(): "ios" | "android" | "web" {
  const cap = capacitor();
  try {
    const p = cap?.getPlatform?.();
    if (p === "ios" || p === "android") return p;
  } catch {
    // fall through to UA sniffing
  }
  if (typeof navigator === "undefined") return "web";
  const ua = navigator.userAgent || "";
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "web";
}
