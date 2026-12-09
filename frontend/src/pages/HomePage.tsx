import { motion } from 'framer-motion';
import { StatusBadge } from '../components/StatusBadge';
import { frontendConfig } from '../config/env';

export function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="space-y-6"
      >
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge label="v0.1.0-foundation" tone="purple" />
          <span className="font-mono text-xs text-zinc-500">
            REST API · Modular Monolith
          </span>
        </div>

        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-zinc-50 sm:text-5xl">
          Programmable Rickroll endpoints for developer workflows.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-zinc-400">
          RaaS provisions clean, observable HTTP endpoints that deliver
          configurable Rickroll redirects and payloads. Built with a strict
          TypeScript frontend and a Fastify backend.
        </p>
      </motion.section>

      <motion.section
        id="architecture"
        aria-label="Runtime configuration"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.08, ease: 'easeOut' }}
        className="mt-14 grid gap-4 sm:grid-cols-2"
      >
        <div className="rounded-lg border border-charcoal-800 bg-charcoal-900 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-400">
              API Target
            </h2>
            <span className="font-mono text-xs text-acid-400">Configured</span>
          </div>
          <p className="mt-4 break-all rounded-md border border-charcoal-800 bg-charcoal-950 px-3 py-2 font-mono text-sm text-zinc-200">
            {frontendConfig.apiBaseUrl}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Resolved via <code className="text-zinc-300">VITE_API_BASE_URL</code>{' '}
            with independent SPA-to-REST separation.
          </p>
        </div>

        <div className="rounded-lg border border-charcoal-800 bg-charcoal-900 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-400">
              Stack Foundation
            </h2>
            <span className="font-mono text-xs text-electric-400">Strict TS</span>
          </div>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between border-b border-charcoal-800/80 pb-2">
              <dt className="text-zinc-400">Backend</dt>
              <dd className="font-mono text-xs text-zinc-200">
                Node.js 24 · Fastify · Zod
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-charcoal-800/80 pb-2">
              <dt className="text-zinc-400">Frontend</dt>
              <dd className="font-mono text-xs text-zinc-200">
                React 19 · Vite · Tailwind v4
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-400">Persistence</dt>
              <dd className="font-mono text-xs text-zinc-500">
                PostgreSQL · Redis (Phase 2)
              </dd>
            </div>
          </dl>
        </div>
      </motion.section>
    </main>
  );
}
