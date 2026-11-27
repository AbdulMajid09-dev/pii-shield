import { useRef, useState } from 'react';
import type { DragEvent, UIEvent } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CATEGORY_UI_STYLES } from '../lib/categoryStyles';
import { CATEGORY_META_MAP, type RedactionResult } from '../lib/piiEngine';
import { readAcceptedFile } from './ControlToolbar';

interface DiffWorkspaceProps {
  rawText: string;
  onRawTextChange: (value: string) => void;
  result: RedactionResult;
  onFileLoaded: (content: string, fileInfo: { name: string; size: number }) => void;
  onError: (msg: string) => void;
}

export function DiffWorkspace({
  rawText,
  onRawTextChange,
  result,
  onFileLoaded,
  onError,
}: DiffWorkspaceProps) {
  const [editorExpanded, setEditorExpanded] = useState(true);
  const [isDraggingOverEditor, setIsDraggingOverEditor] = useState(false);

  const leftScrollRef = useRef<HTMLDivElement>(null);
  const rightScrollRef = useRef<HTMLDivElement>(null);
  const isSyncingRef = useRef<'left' | 'right' | null>(null);

  const syncScroll = (source: 'left' | 'right') => (e: UIEvent<HTMLDivElement>) => {
    if (isSyncingRef.current && isSyncingRef.current !== source) {
      isSyncingRef.current = null;
      return;
    }
    const fromEl = e.currentTarget;
    const toEl = source === 'left' ? rightScrollRef.current : leftScrollRef.current;
    if (!toEl) return;

    isSyncingRef.current = source;
    toEl.scrollTop = fromEl.scrollTop;
    toEl.scrollLeft = fromEl.scrollLeft;
    requestAnimationFrame(() => {
      if (isSyncingRef.current === source) {
        isSyncingRef.current = null;
      }
    });
  };

  const handleDropOnEditor = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOverEditor(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      readAcceptedFile(file, onFileLoaded, onError);
    }
  };

  const hasText = rawText.length > 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Full-width Raw Input Editor */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOverEditor(true);
        }}
        onDragLeave={() => setIsDraggingOverEditor(false)}
        onDrop={handleDropOnEditor}
        className={`rounded-xl border bg-white/80 shadow-sm backdrop-blur-sm transition dark:bg-black/20 ${
          isDraggingOverEditor
            ? 'border-zinc-950 ring-1 ring-zinc-950 dark:border-white dark:ring-white'
            : 'border-zinc-200/70 dark:border-white/10'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-zinc-200/70 px-5 py-2.5 dark:border-white/10">
          <div className="flex items-center gap-2">
            <label
              htmlFor="raw-pii-input"
              className="text-xs font-medium text-zinc-900 dark:text-zinc-100"
            >
              Raw Input Editor
            </label>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Paste logs, CSV rows, or edit directly
            </span>
          </div>

          <button
            type="button"
            aria-expanded={editorExpanded}
            onClick={() => setEditorExpanded((prev) => !prev)}
            className="inline-flex min-h-7 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-600 transition hover:bg-black/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100 cursor-pointer"
          >
            {editorExpanded ? (
              <>
                <ChevronUp className="size-3.5" aria-hidden="true" />
                <span>Collapse</span>
              </>
            ) : (
              <>
                <ChevronDown className="size-3.5" aria-hidden="true" />
                <span>Expand</span>
              </>
            )}
          </button>
        </div>

        {editorExpanded && (
          <div className="p-4">
            <textarea
              id="raw-pii-input"
              value={rawText}
              onChange={(e) => onRawTextChange(e.target.value)}
              rows={4}
              spellCheck={false}
              placeholder="Paste logs, CSV rows, or edit directly..."
              className="font-mono-code w-full resize-y rounded-lg border border-zinc-200/80 bg-white/60 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white/90 focus:outline-none dark:border-white/10 dark:bg-black/20 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-white/25 dark:focus:bg-black/30"
            />
          </div>
        )}
      </div>

      {/* 2-Column Side-by-Side Diff Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Column: Original (Highlighted) */}
        <section
          aria-label="Original text with detected PII highlights"
          className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200/70 bg-white/80 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-black/20"
        >
          <header className="flex items-center justify-between gap-2 border-b border-zinc-200/70 bg-white/50 px-5 py-2.5 dark:border-white/10 dark:bg-black/15">
            <h2 className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
              Original (Highlighted)
            </h2>
            <div className="flex items-center gap-2 font-mono-code text-[11px] text-zinc-500 dark:text-zinc-400">
              <span>{result.audit.lineCount} lines</span>
              <span aria-hidden="true">•</span>
              <span>{rawText.length} chars</span>
            </div>
          </header>

          <div
            ref={leftScrollRef}
            onScroll={syncScroll('left')}
            tabIndex={0}
            className="diff-scroller h-96 overflow-auto p-5 font-mono-code text-xs leading-6 text-zinc-900 dark:text-zinc-100 lg:h-[28rem]"
          >
            {hasText ? (
              <pre className="m-0 whitespace-pre-wrap break-words font-mono-code">
                {result.originalSegments.map((seg, idx) => {
                  if (seg.type === 'text' || !seg.match) {
                    return <span key={idx}>{seg.text}</span>;
                  }
                  const meta = CATEGORY_META_MAP[seg.match.category];
                  const style = CATEGORY_UI_STYLES[seg.match.category];
                  return (
                    <mark
                      key={seg.match.id}
                      title={`${meta.label} → ${seg.match.replacement}`}
                      className={`inline ${style.originalHighlight}`}
                    >
                      {seg.text}
                    </mark>
                  );
                })}
              </pre>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center text-zinc-500 dark:text-zinc-400">
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  No input text loaded
                </p>
                <p className="mt-1 max-w-xs text-xs">
                  Paste text in the Raw Input Editor above, upload a .txt / .csv file, or click
                  Load Sample Data.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Sanitized Output */}
        <section
          aria-label="Sanitized output preview"
          className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200/70 bg-white/80 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-black/20"
        >
          <header className="flex items-center justify-between gap-2 border-b border-zinc-200/70 bg-white/50 px-5 py-2.5 dark:border-white/10 dark:bg-black/15">
            <h2 className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
              Sanitized Output
            </h2>
            <div className="flex items-center gap-2 font-mono-code text-[11px] text-zinc-500 dark:text-zinc-400">
              <span>{result.audit.totalMatches} replaced</span>
              <span aria-hidden="true">•</span>
              <span>{result.sanitizedText.length} chars</span>
            </div>
          </header>

          <div
            ref={rightScrollRef}
            onScroll={syncScroll('right')}
            tabIndex={0}
            className="diff-scroller h-96 overflow-auto p-5 font-mono-code text-xs leading-6 text-zinc-900 dark:text-zinc-100 lg:h-[28rem]"
          >
            {hasText ? (
              <pre className="m-0 whitespace-pre-wrap break-words font-mono-code">
                {result.sanitizedSegments.map((seg, idx) => {
                  if (seg.type === 'text' || !seg.match) {
                    return <span key={idx}>{seg.text}</span>;
                  }
                  const meta = CATEGORY_META_MAP[seg.match.category];
                  const style = CATEGORY_UI_STYLES[seg.match.category];
                  return (
                    <span
                      key={seg.match.id}
                      title={`${meta.label} redacted`}
                      className={`inline ${style.sanitizedHighlight}`}
                    >
                      {seg.text}
                    </span>
                  );
                })}
              </pre>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center text-zinc-500 dark:text-zinc-400">
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Sanitized output appears here
                </p>
                <p className="mt-1 max-w-xs text-xs">
                  All redaction runs strictly in browser memory with zero network calls.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
