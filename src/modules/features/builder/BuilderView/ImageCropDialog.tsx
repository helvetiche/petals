import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ArrowsClockwise, Check, Crop, X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useOverlayDismiss } from "@/modules/hooks/useOverlayDismiss";
import { Overlay } from "@/modules/ui/primitives/Overlay/Overlay";
import { assertUsableImageFile } from "@/modules/features/builder/imageCodec";
import {
  clampOffset,
  coverScale,
  loadImageFromSrc,
  renderCropToBlob,
  scaledSize,
  type Size,
} from "@/modules/features/builder/quizImage";

/** What the cropper should open with — a fresh file, or a stored image. */
export type CropSource =
  { kind: "file"; file: File } | { kind: "data"; src: string };

type Props = {
  open: boolean;
  source: CropSource | null;
  onCancel: () => void;
  /** The cropped, optimised bytes — stored as an asset, never inline. */
  onApply: (blob: Blob) => void | Promise<void>;
};

const ASPECTS: ReadonlyArray<{ label: string; value: number | null }> = [
  { label: "Original", value: null },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "3:2", value: 3 / 2 },
  { label: "16:9", value: 16 / 9 },
];

const MAX_ZOOM = 3;

/** Data URLs need no lifetime management, unlike object URLs. */
function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("That image couldn't be read."));
    };
    reader.onerror = () => reject(new Error("That image couldn't be read."));
    reader.readAsDataURL(file);
  });
}

/**
 * ImageCropDialog — frame a picture before it is stored.
 *
 * Nothing is written until "Apply": the pan/zoom/rotation shown here is baked
 * into a fresh canvas at the chosen output width, so the stored image is
 * exactly the crop — and no larger than it needs to be.
 */
export function ImageCropDialog({ open, source, onCancel, onApply }: Props) {
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    x: number;
    y: number;
    ox: number;
    oy: number;
  } | null>(null);

  // Kept with the source it came from, so a stale image can never show through
  // while a new one is still decoding — no clearing effect required.
  const [loaded, setLoaded] = useState<{
    key: CropSource;
    image: HTMLImageElement;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [frame, setFrame] = useState<Size>({ width: 0, height: 0 });
  const [lock, setLock] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);

  useOverlayDismiss({ open, onClose: onCancel, panelRef });

  // Decode the current source and reset the controls for it. Every update
  // happens in an async continuation, so nothing cascades during the effect.
  useEffect(() => {
    if (!open || !source) return;
    let cancelled = false;
    void (async () => {
      try {
        if (source.kind === "file") assertUsableImageFile(source.file);
        const url =
          source.kind === "file"
            ? await readFileAsDataUrl(source.file)
            : source.src;
        const image = await loadImageFromSrc(url);
        if (cancelled) return;
        setLoaded({ key: source, image });
        setError(null);
        setLock(null);
        setZoom(1);
        setOffset({ x: 0, y: 0 });
        setRotation(0);
      } catch (err: unknown) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Couldn't open that image.",
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, source]);

  const image = loaded && loaded.key === source ? loaded.image : null;
  const natural = useMemo<Size | null>(
    () =>
      image ? { width: image.naturalWidth, height: image.naturalHeight } : null,
    [image],
  );
  const aspect = useMemo(
    () => lock ?? (natural ? natural.width / natural.height : 1),
    [lock, natural],
  );

  // The frame is fluid (it must fit the dialog), so measure it to drive the
  // pan/zoom math in CSS pixels.
  useEffect(() => {
    if (!open) return;
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrame({ width: rect.width, height: rect.height });
      }
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [open, aspect]);

  const baseScale = natural && frame.width ? coverScale(natural, frame) : 0;
  const bounds =
    natural && frame.width ? scaledSize(natural, frame, zoom, rotation) : null;
  // Clamp during render rather than in an effect: changing zoom/ratio/rotation
  // can't leave the frame showing a gap, and the state normalises on next drag.
  const displayOffset = bounds ? clampOffset(offset, bounds, frame) : offset;

  function panTo(clientX: number, clientY: number) {
    const drag = dragRef.current;
    if (!drag || !bounds) return;
    setOffset(
      clampOffset(
        { x: drag.ox + (clientX - drag.x), y: drag.oy + (clientY - drag.y) },
        bounds,
        frame,
      ),
    );
  }

  async function handleApply() {
    if (!image || !natural) return;
    setBusy(true);
    try {
      await onApply(
        await renderCropToBlob({
          image,
          frame,
          aspect,
          zoom,
          offset: displayOffset,
          rotation,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save that crop.");
    } finally {
      setBusy(false);
    }
  }

  if (typeof document === "undefined") return null;

  const chipClass = (active: boolean) =>
    cn(
      "rounded-full px-3 py-1.5 text-[12px] font-medium ring-1 transition",
      active
        ? "bg-ink-900 text-white ring-ink-900"
        : "bg-white text-ink-600 ring-blush-200 hover:bg-blush-50",
    );

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <Overlay onClose={onCancel} className="z-[80]" />
          <div className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6">
            <m.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Crop and resize image"
              tabIndex={-1}
              initial={reduce ? false : { opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex max-h-full w-full max-w-[520px] flex-col overflow-hidden rounded-[24px] border border-blush-200 bg-white shadow-[0_24px_64px_-16px_rgba(26,30,29,0.35)]"
            >
              <div className="flex shrink-0 items-center gap-3 border-b border-blush-100 px-4 py-3 sm:px-5">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blush-50 text-sage-700 ring-1 ring-blush-200"
                >
                  <Crop size={15} weight="bold" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold leading-none text-ink-900">
                    Crop &amp; resize
                  </p>
                  <p className="mt-1 text-[11px] leading-none text-ink-500">
                    Drag to reframe · zoom to fill the frame
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCancel}
                  aria-label="Close crop dialog"
                  className="-mr-1 shrink-0 rounded-full p-2 text-ink-500 transition hover:bg-blush-50 hover:text-ink-900"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
                <div
                  ref={frameRef}
                  onPointerDown={(e) => {
                    if (!natural) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    dragRef.current = {
                      x: e.clientX,
                      y: e.clientY,
                      ox: displayOffset.x,
                      oy: displayOffset.y,
                    };
                  }}
                  onPointerMove={(e) => panTo(e.clientX, e.clientY)}
                  onPointerUp={(e) => {
                    dragRef.current = null;
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }}
                  onPointerCancel={() => {
                    dragRef.current = null;
                  }}
                  style={{
                    aspectRatio: String(aspect),
                    // Cap the frame height so the controls below stay reachable
                    // on short viewports; keeps the ratio by bounding the width.
                    maxWidth: `calc(46vh * ${aspect})`,
                  }}
                  className="relative mx-auto w-full cursor-grab touch-none overflow-hidden rounded-2xl bg-blush-50 ring-1 ring-blush-200 active:cursor-grabbing"
                >
                  {image && natural && baseScale > 0 ? (
                    <img
                      src={image.src}
                      alt=""
                      draggable={false}
                      style={{
                        position: "absolute",
                        left: "50%",
                        top: "50%",
                        width: natural.width * baseScale * zoom,
                        height: natural.height * baseScale * zoom,
                        maxWidth: "none",
                        transform: `translate(-50%, -50%) translate(${displayOffset.x}px, ${displayOffset.y}px) rotate(${rotation}deg)`,
                      }}
                    />
                  ) : null}
                  {/* Rule-of-thirds guide */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-40"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, transparent 33.2%, white 33.2%, white 33.5%, transparent 33.5%, transparent 66.5%, white 66.5%, white 66.8%, transparent 66.8%), linear-gradient(to bottom, transparent 33.2%, white 33.2%, white 33.5%, transparent 33.5%, transparent 66.5%, white 66.5%, white 66.8%, transparent 66.8%)",
                    }}
                  />
                </div>

                {!image && !error ? (
                  <p className="mt-4 text-center text-[12px] text-ink-500">
                    Loading image…
                  </p>
                ) : null}

                {error ? (
                  <p role="alert" className="mt-3 text-[12px] text-red-600">
                    {error}
                  </p>
                ) : null}

                <div className="mt-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ASPECTS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setLock(preset.value)}
                        aria-pressed={lock === preset.value}
                        className={chipClass(lock === preset.value)}
                      >
                        {preset.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setZoom(1);
                        setOffset({ x: 0, y: 0 });
                        setRotation(0);
                      }}
                      className="ml-auto text-[12px] font-medium text-sage-700 transition hover:text-sage-900 active:scale-[0.98]"
                    >
                      Reset
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="crop-zoom"
                      className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-500"
                    >
                      Zoom
                    </label>
                    <input
                      id="crop-zoom"
                      type="range"
                      min={1}
                      max={MAX_ZOOM}
                      step={0.01}
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="h-1.5 min-w-0 flex-1 cursor-pointer"
                      style={{ accentColor: "var(--primary)" }}
                    />
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border border-blush-200 bg-white px-2.5 text-[12px] font-medium text-ink-700 transition hover:bg-blush-50 active:scale-[0.98]"
                    >
                      <ArrowsClockwise
                        size={13}
                        weight="bold"
                        aria-hidden="true"
                      />
                      Rotate
                    </button>
                  </div>

                  <p className="text-[11px] leading-relaxed text-ink-500">
                    Sized and compressed automatically — nothing to tune.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 border-t border-blush-100 px-4 py-3 sm:px-5">
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-blush-200 bg-white px-4 text-[13px] font-medium text-ink-700 transition hover:bg-blush-50 active:scale-[0.99]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={!image || busy}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage-700 px-4 text-[13px] font-medium text-white transition hover:bg-sage-800 active:scale-[0.99] disabled:opacity-50"
                >
                  <Check size={15} weight="bold" aria-hidden="true" />
                  Apply crop
                </button>
              </div>
            </m.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
