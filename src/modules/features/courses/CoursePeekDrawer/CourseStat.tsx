import type { Icon } from "@phosphor-icons/react";

export function Stat({
  icon: StatIcon,
  label,
  value,
}: {
  icon: Icon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[14px] border border-black/[0.06] p-3.5">
      <dt className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.08em] text-ink-400">
        <StatIcon size={12} aria-hidden="true" />
        {label.toUpperCase()}
      </dt>
      <dd className="mt-1 text-[13.5px] font-medium text-ink-900">{value}</dd>
    </div>
  );
}
