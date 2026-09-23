import { Books } from "@phosphor-icons/react";

type Props = {
  activeNav: string;
  setActiveNav: (v: string) => void;
};

export function PlaceholderView({ activeNav, setActiveNav }: Props) {
  return (
    <div className="flex min-h-[42vh] flex-col items-center justify-center rounded-[24px] border border-dashed border-blush-200 bg-white p-10 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-50 text-ink-400 ring-1 ring-blush-100">
        <Books size={24} weight="regular" />
      </div>
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sage-50 px-2.5 py-1 text-[11px] font-medium tracking-wide text-sage-700 ring-1 ring-sage-100">
        <span className="h-1.5 w-1.5 rounded-full bg-sage-600" /> Coming soon
      </p>
      <p className="mx-auto mt-3 max-w-[38ch] text-sm leading-relaxed text-ink-500">
        <span className="font-medium text-ink-700">{activeNav}</span> is on the
        way — for now, your learning lives in Bloom Space and Courses. Jump back
        to continue.
      </p>
      <button
        onClick={() => setActiveNav("Bloom Space")}
        className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-sage-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sage-800 active:scale-[0.98]"
      >
        Back to Bloom Space <span aria-hidden>→</span>
      </button>
    </div>
  );
}
