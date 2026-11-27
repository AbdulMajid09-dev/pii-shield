import { Lock, Moon, Shield, Sun, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { SplineScene } from '@/components/ui/splite';
import type { ResolvedTheme } from '@/hooks/useColorScheme';

interface HeroBannerProps {
  onLoadSample: () => void;
  onClear: () => void;
  hasContent: boolean;
  resolvedTheme: ResolvedTheme;
  onToggleTheme: () => void;
}

export function HeroBanner({
  onLoadSample,
  onClear,
  hasContent,
  resolvedTheme,
  onToggleTheme,
}: HeroBannerProps) {
  const nextThemeLabel =
    resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <section aria-label="PII Shield overview">
      <Card className="overflow-hidden rounded-xl border border-zinc-200/70 bg-white/80 text-zinc-950 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-black/20 dark:text-zinc-100">
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr]">
          {/* Left column: Identity, badge, and primary actions */}
          <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-zinc-300/80 bg-white/70 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:border-white/10 dark:bg-black/20 dark:text-zinc-200">
                  <Lock className="size-3 shrink-0" aria-hidden="true" />
                  <span>100% Client-Side • Zero Data Leaves Your Browser</span>
                </span>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={nextThemeLabel}
                  title={nextThemeLabel}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-zinc-300/80 bg-white/70 text-zinc-800 transition hover:bg-white dark:border-white/15 dark:bg-black/20 dark:text-zinc-200 dark:hover:bg-white/10 cursor-pointer"
                >
                  {resolvedTheme === 'dark' ? (
                    <Sun className="size-4" aria-hidden="true" />
                  ) : (
                    <Moon className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <Shield className="size-6 shrink-0 text-zinc-950 dark:text-white" aria-hidden="true" />
                  <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                    PII Shield
                  </h1>
                </div>
                <p className="max-w-xl text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  In-browser DLP redaction, masking &amp; deterministic pseudonymization
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex min-h-9 items-center justify-center rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#09090B] shadow-2xs transition hover:bg-zinc-200 cursor-pointer"
              >
                Load Sample Data
              </button>

              {hasContent && (
                <button
                  type="button"
                  onClick={onClear}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-300/80 bg-white/70 px-3.5 py-2 text-xs font-medium text-zinc-800 transition hover:bg-white dark:border-white/15 dark:bg-black/20 dark:text-zinc-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Right column: Cleanly integrated local 3D Guard scene without overlays */}
          <div className="relative h-[220px] border-t border-zinc-200/70 bg-transparent dark:border-white/10 md:h-[264px] md:border-l md:border-t-0">
            <SplineScene scene="/scene.splinecode" className="h-full w-full" />
          </div>
        </div>
      </Card>
    </section>
  );
}
