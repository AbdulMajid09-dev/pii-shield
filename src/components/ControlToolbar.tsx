import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import {
  PII_CATEGORIES,
  type CategoryToggleMap,
  type PiiCategory,
  type RedactionMode,
} from '../lib/piiEngine';

interface ControlToolbarProps {
  mode: RedactionMode;
  onModeChange: (mode: RedactionMode) => void;
  categories: CategoryToggleMap;
  onToggleCategory: (category: PiiCategory) => void;
  onToggleAllCategories: (enable: boolean) => void;
  countsByCategory: Record<PiiCategory, number>;
  loadedFile: { name: string; size: number } | null;
  onFileLoaded: (content: string, fileInfo: { name: string; size: number }) => void;
  onClearFileBadge: () => void;
  onError: (msg: string) => void;
}

const MODE_OPTIONS: readonly { id: RedactionMode; label: string; hint: string }[] = [
  { id: 'full', label: 'Full Mask', hint: '[REDACTED:TYPE]' },
  { id: 'partial', label: 'Partial Mask', hint: 'Keep tail/prefix' },
  { id: 'pseudonym', label: 'Consistent Pseudonymization', hint: '[TYPE_01]' },
];

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function readAcceptedFile(
  file: File,
  onSuccess: (content: string, fileInfo: { name: string; size: number }) => void,
  onError: (msg: string) => void
) {
  const lowerName = file.name.toLowerCase();
  const isAcceptedExt = lowerName.endsWith('.txt') || lowerName.endsWith('.csv');
  const isAcceptedMime =
    file.type === '' ||
    file.type === 'text/plain' ||
    file.type === 'text/csv' ||
    file.type === 'application/vnd.ms-excel';

  if (!isAcceptedExt && !isAcceptedMime) {
    onError(`Unsupported file "${file.name}". Please upload a .txt or .csv file.`);
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const result = typeof reader.result === 'string' ? reader.result : '';
    onSuccess(result, { name: file.name, size: file.size });
  };
  reader.onerror = () => {
    onError(`Failed to read "${file.name}" in the browser.`);
  };
  reader.readAsText(file);
}

export function ControlToolbar({
  mode,
  onModeChange,
  categories,
  onToggleCategory,
  onToggleAllCategories,
  countsByCategory,
  loadedFile,
  onFileLoaded,
  onClearFileBadge,
  onError,
}: ControlToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const enabledCount = Object.values(categories).filter(Boolean).length;
  const allEnabled = enabledCount === PII_CATEGORIES.length;

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readAcceptedFile(file, onFileLoaded, onError);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      readAcceptedFile(file, onFileLoaded, onError);
    }
  };

  return (
    <section
      aria-label="Redaction controls"
      className="rounded-xl border border-zinc-200/70 bg-white/80 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-black/20"
    >
      <div
        role="toolbar"
        aria-label="Redaction mode, detectors, and file upload"
        className="divide-y divide-zinc-200/70 dark:divide-white/10"
      >
        {/* Row 1 — Mode */}
        <div className="flex flex-col gap-2.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Mode</span>
          <div
            role="group"
            aria-label="Redaction mode"
            className="inline-flex flex-wrap rounded-lg border border-zinc-300/70 bg-zinc-100/80 p-1 dark:border-white/10 dark:bg-black/25"
          >
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  title={opt.hint}
                  onClick={() => onModeChange(opt.id)}
                  className={`min-h-8 rounded-md px-3 py-1.5 text-xs transition cursor-pointer ${
                    active
                      ? 'bg-white font-semibold text-[#09090B] shadow-2xs'
                      : 'font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2 — Detectors */}
        <div className="flex flex-col gap-2.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Detectors
            </span>
            <div role="group" aria-label="PII categories" className="flex flex-wrap items-center gap-2">
              {PII_CATEGORIES.map((cat) => {
                const enabled = categories[cat.id];
                const count = countsByCategory[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={enabled}
                    title={cat.description}
                    onClick={() => onToggleCategory(cat.id)}
                    className={`inline-flex min-h-8 items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      enabled
                        ? 'border-zinc-300/90 bg-white/80 text-zinc-950 dark:border-white/15 dark:bg-black/25 dark:text-zinc-100'
                        : 'border-zinc-200/70 bg-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:border-white/10 dark:text-zinc-500 dark:hover:border-white/20 dark:hover:text-zinc-300'
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full transition ${
                        enabled ? 'bg-zinc-950 dark:bg-white' : 'bg-zinc-300 dark:bg-zinc-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{cat.label}</span>
                    <span className="font-mono-code text-[11px] text-zinc-500 dark:text-zinc-400">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleAllCategories(!allEnabled)}
            className="shrink-0 whitespace-nowrap self-start sm:self-auto min-h-7 rounded-md px-2 py-1 text-xs font-medium text-zinc-600 transition hover:bg-black/5 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100 cursor-pointer"
          >
            {allEnabled ? 'Disable All' : 'Enable All'}
          </button>
        </div>

        {/* Row 3 — File Upload */}
        <div className="px-5 py-3.5">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed px-3.5 py-2.5 transition ${
              isDragging
                ? 'border-zinc-950 bg-white/80 dark:border-white dark:bg-white/10'
                : 'border-zinc-300/80 bg-white/50 dark:border-white/15 dark:bg-black/20'
            }`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                id="pii-file-upload"
                type="file"
                accept=".txt,.csv,text/plain,text/csv"
                onChange={handleFileInput}
                className="visually-hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#09090B] shadow-2xs transition hover:bg-zinc-200 cursor-pointer"
              >
                <Upload className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Upload .txt / .csv</span>
              </button>

              {loadedFile ? (
                <div className="inline-flex items-center gap-2 rounded-md border border-zinc-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:border-white/10 dark:bg-black/25 dark:text-zinc-200">
                  <FileText className="size-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                  <span className="max-w-52 truncate">{loadedFile.name}</span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    ({formatBytes(loadedFile.size)})
                  </span>
                  <button
                    type="button"
                    onClick={onClearFileBadge}
                    aria-label="Detach loaded file metadata"
                    className="rounded p-0.5 text-zinc-500 hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100 cursor-pointer"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <span className="text-xs text-zinc-600 dark:text-zinc-400">
                  Drag &amp; drop a <code className="font-mono-code font-medium">.txt</code> or{' '}
                  <code className="font-mono-code font-medium">.csv</code> file here, or paste raw
                  text below
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
