import type { Icon } from "@phosphor-icons/react";

export function SectionHeading({
  icon: HeadingIcon,
  title,
  trailing,
}: {
  icon: Icon;
  title: string;
  trailing?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-blush-100 pb-2.5">
      <h3 className="flex items-center gap-2 text-[11px] font-medium tracking-[0.08em] text-ink-500">
        <HeadingIcon size={13} aria-hidden="true" />
        {title.toUpperCase()}
      </h3>
      {trailing && (
        <span className="font-mono text-[11px] text-ink-400">{trailing}</span>
      )}
    </div>
  );
}
