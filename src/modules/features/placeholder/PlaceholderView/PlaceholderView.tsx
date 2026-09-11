import { Books } from "@phosphor-icons/react";

type Props = {
  activeNav: string;
  setActiveNav: (v: string) => void;
};

export function PlaceholderView({ activeNav, setActiveNav }: Props) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-[20px] border border-dashed border-blush-200 bg-white p-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-50 text-ink-400">
        <Books size={24} weight="regular" />
      </div>
      <h2 className="mt-4 text-[18px] font-medium tracking-tight">{activeNav}</h2>
      <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-ink-500">
        This section is a placeholder — dashboard holds the purely educational home. Switch to Dashboard or Settings.
      </p>
      <button onClick={() => setActiveNav("Dashboard")} className="mt-4 rounded-xl bg-sage-700 px-4 py-2 text-sm font-medium text-white hover:bg-sage-800">
        Back to Dashboard
      </button>
    </div>
  );
}
