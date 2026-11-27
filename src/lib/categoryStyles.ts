import type { PiiCategory } from './piiEngine';

export interface CategoryUiStyle {
  originalHighlight: string;
  sanitizedHighlight: string;
}

export const CATEGORY_UI_STYLES: Record<PiiCategory, CategoryUiStyle> = {
  email: {
    originalHighlight:
      'bg-sky-500/14 text-zinc-950 dark:bg-sky-400/15 dark:text-zinc-100 border-b border-sky-500/60 dark:border-sky-400/70 rounded-[3px] px-1 py-0.5',
    sanitizedHighlight:
      'bg-zinc-900/10 text-zinc-950 border border-zinc-300 dark:bg-white/10 dark:text-zinc-100 dark:border-white/15 rounded-[3px] px-1 py-0.5 font-medium',
  },
  phone: {
    originalHighlight:
      'bg-violet-500/14 text-zinc-950 dark:bg-violet-400/15 dark:text-zinc-100 border-b border-violet-500/60 dark:border-violet-400/70 rounded-[3px] px-1 py-0.5',
    sanitizedHighlight:
      'bg-zinc-900/10 text-zinc-950 border border-zinc-300 dark:bg-white/10 dark:text-zinc-100 dark:border-white/15 rounded-[3px] px-1 py-0.5 font-medium',
  },
  ip: {
    originalHighlight:
      'bg-amber-500/15 text-zinc-950 dark:bg-amber-400/15 dark:text-zinc-100 border-b border-amber-500/60 dark:border-amber-400/70 rounded-[3px] px-1 py-0.5',
    sanitizedHighlight:
      'bg-zinc-900/10 text-zinc-950 border border-zinc-300 dark:bg-white/10 dark:text-zinc-100 dark:border-white/15 rounded-[3px] px-1 py-0.5 font-medium',
  },
  pan: {
    originalHighlight:
      'bg-rose-500/14 text-zinc-950 dark:bg-rose-400/15 dark:text-zinc-100 border-b border-rose-500/60 dark:border-rose-400/70 rounded-[3px] px-1 py-0.5',
    sanitizedHighlight:
      'bg-zinc-900/10 text-zinc-950 border border-zinc-300 dark:bg-white/10 dark:text-zinc-100 dark:border-white/15 rounded-[3px] px-1 py-0.5 font-medium',
  },
  aadhaar: {
    originalHighlight:
      'bg-orange-500/14 text-zinc-950 dark:bg-orange-400/15 dark:text-zinc-100 border-b border-orange-500/60 dark:border-orange-400/70 rounded-[3px] px-1 py-0.5',
    sanitizedHighlight:
      'bg-zinc-900/10 text-zinc-950 border border-zinc-300 dark:bg-white/10 dark:text-zinc-100 dark:border-white/15 rounded-[3px] px-1 py-0.5 font-medium',
  },
  creditCard: {
    originalHighlight:
      'bg-emerald-500/15 text-zinc-950 dark:bg-emerald-400/18 dark:text-zinc-100 border-b border-emerald-500/65 dark:border-emerald-400/75 rounded-[3px] px-1 py-0.5',
    sanitizedHighlight:
      'bg-zinc-900/10 text-zinc-950 border border-zinc-300 dark:bg-white/10 dark:text-zinc-100 dark:border-white/15 rounded-[3px] px-1 py-0.5 font-medium',
  },
};
