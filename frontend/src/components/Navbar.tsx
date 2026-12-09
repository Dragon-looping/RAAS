import { StatusBadge } from './StatusBadge';

export function Navbar() {
  return (
    <header className="border-b border-charcoal-800 bg-charcoal-950/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-electric-500/40 bg-charcoal-900 font-mono text-xs font-semibold text-electric-400"
          >
            R/
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-tight text-zinc-100">
              RaaS
            </span>
            <span className="hidden font-mono text-xs text-zinc-500 sm:inline">
              rickroll-as-a-service
            </span>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-4">
          <a
            href="#architecture"
            className="text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
          >
            Architecture
          </a>
          <StatusBadge label="Phase 1 · Shell" tone="acid" dot />
        </nav>
      </div>
    </header>
  );
}
