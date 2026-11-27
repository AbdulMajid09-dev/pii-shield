import { useRef, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { PII_CATEGORIES, type AuditSummary, type RedactionMode } from '../lib/piiEngine';

interface AuditSummaryBarProps {
  audit: AuditSummary;
  mode: RedactionMode;
  sanitizedText: string;
  hasContent: boolean;
  onDownload: () => void;
  onAnnounce: (message: string) => void;
}

export function AuditSummaryBar({
  audit,
  mode,
  sanitizedText,
  hasContent,
  onDownload,
  onAnnounce,
}: AuditSummaryBarProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timerRef = useRef<number | null>(null);

  const handleCopy = async () => {
    if (!hasContent) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    try {
      await navigator.clipboard.writeText(sanitizedText);
      setCopyState('copied');
      onAnnounce('Sanitized output copied to clipboard');
    } catch {
      setCopyState('failed');
      onAnnounce('Copy failed');
    }
    timerRef.current = window.setTimeout(() => {
      setCopyState('idle');
    }, 2000);
  };

  const activeCategories = PII_CATEGORIES.filter((c) => audit.countsByCategory[c.id] > 0);
  const modeLabel =
    mode === 'full'
      ? 'Full Mask'
      : mode === 'partial'
        ? 'Partial Mask'
        : 'Consistent Pseudonymization';

  return (
    <section
      aria-label="Audit and export summary"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200/70 bg-white/80 px-5 py-3 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-black/20 xl:flex-nowrap"
    >
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        <div
          title={`Active mode: ${modeLabel}`}
          className="flex items-baseline gap-2 whitespace-nowrap"
        >
          <span className="font-mono-code text-base font-semibold text-zinc-950 dark:text-white">
            {audit.totalMatches}
          </span>
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
            {audit.totalMatches === 1 ? 'PII entity redacted' : 'PII entities redacted'}
          </span>
          <span className="hidden text-xs text-zinc-500 dark:text-zinc-400 md:inline">
            • {audit.uniqueEntities} unique • {audit.redactedChars} chars
          </span>
        </div>

        {activeCategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            {activeCategories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-1 rounded border border-zinc-200/80 bg-white/70 px-1.5 py-0.5 font-mono-code text-[11px] font-medium text-zinc-700 dark:border-white/10 dark:bg-black/25 dark:text-zinc-300"
              >
                <span>{cat.shortLabel}</span>
                <span className="text-zinc-950 dark:text-white">{audit.countsByCategory[cat.id]}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          aria-disabled={!hasContent}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
            hasContent
              ? 'border-zinc-300/80 bg-white/70 text-zinc-800 hover:bg-white dark:border-white/15 dark:bg-black/20 dark:text-zinc-100 dark:hover:bg-white/10 cursor-pointer'
              : 'border-zinc-200/60 bg-white/40 text-zinc-400 dark:border-white/10 dark:bg-black/15 dark:text-zinc-500 cursor-not-allowed'
          }`}
        >
          {copyState === 'copied' ? (
            <>
              <Check className="size-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" aria-hidden="true" />
              <span>{copyState === 'failed' ? 'Copy Failed' : 'Copy'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (hasContent) onDownload();
          }}
          aria-disabled={!hasContent}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
            hasContent
              ? 'bg-white text-[#09090B] shadow-2xs hover:bg-zinc-200 cursor-pointer'
              : 'bg-zinc-200/80 text-zinc-400 dark:bg-white/20 dark:text-zinc-400 cursor-not-allowed'
          }`}
        >
          <Download className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Download Sanitized File</span>
        </button>
      </div>
    </section>
  );
}
