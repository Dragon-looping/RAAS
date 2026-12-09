import type { ReactNode } from 'react';

export type StatusBadgeTone = 'acid' | 'purple' | 'neutral';

export interface StatusBadgeProps {
  label: string;
  tone?: StatusBadgeTone;
  dot?: boolean;
  icon?: ReactNode;
}

const TONE_CLASSES: Record<StatusBadgeTone, string> = {
  acid: 'border-acid-400/30 bg-acid-400/10 text-acid-300',
  purple: 'border-electric-500/35 bg-electric-500/10 text-electric-400',
  neutral: 'border-charcoal-700 bg-charcoal-850 text-zinc-300',
};

const DOT_CLASSES: Record<StatusBadgeTone, string> = {
  acid: 'bg-acid-400',
  purple: 'bg-electric-400',
  neutral: 'bg-zinc-400',
};

export function StatusBadge({
  label,
  tone = 'neutral',
  dot = false,
  icon,
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-xs font-medium tracking-tight ${TONE_CLASSES[tone]}`}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`}
        />
      )}
      {icon}
      <span>{label}</span>
    </span>
  );
}
