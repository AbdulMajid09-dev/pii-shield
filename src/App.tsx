import { useCallback, useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AuditSummaryBar } from './components/AuditSummaryBar';
import { ControlToolbar } from './components/ControlToolbar';
import { DiffWorkspace } from './components/DiffWorkspace';
import { HeroBanner } from './components/HeroBanner';
import { LivingGradientBg } from './components/LivingGradientBg';
import { useColorScheme } from './hooks/useColorScheme';
import {
  analyzeAndRedact,
  DEFAULT_CATEGORY_TOGGLES,
  SAMPLE_NOISY_DATA,
  type CategoryToggleMap,
  type PiiCategory,
  type RedactionMode,
} from './lib/piiEngine';

function buildSanitizedFilename(loadedName: string | null): {
  filename: string;
  mimeType: string;
} {
  if (!loadedName) {
    return { filename: 'pii-shield-sanitized.txt', mimeType: 'text/plain;charset=utf-8' };
  }
  const lower = loadedName.toLowerCase();
  const isCsv = lower.endsWith('.csv');
  const dotIdx = loadedName.lastIndexOf('.');
  const base = dotIdx > 0 ? loadedName.slice(0, dotIdx) : loadedName;
  const ext = dotIdx > 0 ? loadedName.slice(dotIdx) : '.txt';
  return {
    filename: `${base}_sanitized${ext}`,
    mimeType: isCsv ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8',
  };
}

export function App() {
  const { resolvedTheme, toggleTheme } = useColorScheme();

  const [rawText, setRawText] = useState<string>(SAMPLE_NOISY_DATA);
  const [mode, setMode] = useState<RedactionMode>('full');
  const [categories, setCategories] = useState<CategoryToggleMap>(DEFAULT_CATEGORY_TOGGLES);
  const [loadedFile, setLoadedFile] = useState<{ name: string; size: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const result = useMemo(
    () => analyzeAndRedact(rawText, mode, categories),
    [rawText, mode, categories]
  );

  const handleLoadSample = useCallback(() => {
    setRawText(SAMPLE_NOISY_DATA);
    setLoadedFile({ name: 'sample_kyc_audit.csv', size: SAMPLE_NOISY_DATA.length });
    setErrorMessage(null);
    setStatusMessage('Loaded sample dataset');
  }, []);

  const handleClear = useCallback(() => {
    setRawText('');
    setLoadedFile(null);
    setErrorMessage(null);
    setStatusMessage('Cleared workspace input');
  }, []);

  const handleFileLoaded = useCallback(
    (content: string, fileInfo: { name: string; size: number }) => {
      setRawText(content);
      setLoadedFile(fileInfo);
      setErrorMessage(null);
      setStatusMessage(`Loaded file ${fileInfo.name}`);
    },
    []
  );

  const handleToggleCategory = useCallback((category: PiiCategory) => {
    setCategories((prev) => ({ ...prev, [category]: !prev[category] }));
  }, []);

  const handleToggleAllCategories = useCallback((enable: boolean) => {
    setCategories({
      email: enable,
      phone: enable,
      ip: enable,
      pan: enable,
      aadhaar: enable,
      creditCard: enable,
    });
  }, []);

  const handleDownload = useCallback(() => {
    if (!result.sanitizedText) return;
    const { filename, mimeType } = buildSanitizedFilename(loadedFile?.name ?? null);
    const blob = new Blob([result.sanitizedText], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMessage(`Downloaded ${filename}`);
  }, [loadedFile, result.sanitizedText]);

  return (
    <div className="relative flex min-h-dvh flex-col bg-transparent text-zinc-950 dark:text-zinc-100">
      <LivingGradientBg />

      <a
        href="#main-workspace"
        className="visually-hidden focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#09090B]"
      >
        Skip to workspace
      </a>

      <main
        id="main-workspace"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8"
      >
        <HeroBanner
          onLoadSample={handleLoadSample}
          onClear={handleClear}
          hasContent={rawText.length > 0}
          resolvedTheme={resolvedTheme}
          onToggleTheme={toggleTheme}
        />

        {errorMessage && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-400/30 bg-black/30 px-4 py-2.5 text-xs font-medium text-rose-200 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="rounded px-2 py-0.5 text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <ControlToolbar
          mode={mode}
          onModeChange={setMode}
          categories={categories}
          onToggleCategory={handleToggleCategory}
          onToggleAllCategories={handleToggleAllCategories}
          countsByCategory={result.audit.countsByCategory}
          loadedFile={loadedFile}
          onFileLoaded={handleFileLoaded}
          onClearFileBadge={() => setLoadedFile(null)}
          onError={(msg) => setErrorMessage(msg)}
        />

        <AuditSummaryBar
          audit={result.audit}
          mode={mode}
          sanitizedText={result.sanitizedText}
          hasContent={rawText.length > 0}
          onDownload={handleDownload}
          onAnnounce={setStatusMessage}
        />

        <DiffWorkspace
          rawText={rawText}
          onRawTextChange={(val) => {
            setRawText(val);
            if (errorMessage) setErrorMessage(null);
          }}
          result={result}
          onFileLoaded={handleFileLoaded}
          onError={(msg) => setErrorMessage(msg)}
        />
      </main>

      <footer className="border-t border-zinc-200/40 py-4 text-center text-xs text-zinc-300/80 dark:border-white/10 dark:text-zinc-400">
        PII Shield executes all detection and redaction locally in browser memory — zero telemetry,
        zero network requests.
      </footer>

      <p role="status" aria-live="polite" className="visually-hidden">
        {statusMessage}
      </p>
    </div>
  );
}

export default App;
