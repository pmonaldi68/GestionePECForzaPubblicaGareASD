import React, { useState, useEffect } from 'react';
import {
  Link as LinkIcon,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  X,
  Edit2,
} from 'lucide-react';

interface GoogleSheetSyncBarProps {
  sheetUrl: string;
  onSheetUrlChange: (url: string) => void;
  onRefresh: (url: string) => Promise<void>;
  isSyncing: boolean;
  lastSyncTime: string | null;
  syncError: string | null;
  onClearUrl: () => void;
}

export const GoogleSheetSyncBar: React.FC<GoogleSheetSyncBarProps> = ({
  sheetUrl,
  onSheetUrlChange,
  onRefresh,
  isSyncing,
  lastSyncTime,
  syncError,
  onClearUrl,
}) => {
  const [localInput, setLocalInput] = useState(sheetUrl);
  const [isEditingUrl, setIsEditingUrl] = useState(!sheetUrl.trim());
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    setLocalInput(sheetUrl);
    if (!sheetUrl.trim()) {
      setIsEditingUrl(true);
    }
  }, [sheetUrl]);

  const trimmed = localInput.trim();
  const isUrlInvalidAfterInteraction = (() => {
    if (!hasInteracted || !trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol !== 'https:' && parsed.protocol !== 'http:';
    } catch {
      return true;
    }
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasInteracted(true);
    if (!trimmed) return;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return;
    } catch {
      return;
    }
    onSheetUrlChange(trimmed);
    onRefresh(trimmed);
    setIsEditingUrl(false);
  };

  const handleInputChange = (val: string) => {
    setLocalInput(val);
    onSheetUrlChange(val);
  };

  return (
    <div className="bg-slate-50/80 dark:bg-slate-900/70 border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        {!isEditingUrl && trimmed ? (
          /* Compact Status Mode when Google Sheet is already linked */
          <div className="flex flex-wrap items-center justify-between gap-2.5 min-h-[32px]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs min-w-0">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                <LinkIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Foglio Google collegato</span>
              </span>

              {lastSyncTime && !syncError && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Aggiornato: {lastSyncTime}</span>
                  </span>
                </>
              )}

              {syncError && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  <span
                    role="alert"
                    className="inline-flex items-center gap-1 text-[11px] text-rose-700 dark:text-rose-400 font-medium max-w-md truncate"
                    title={syncError}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span className="truncate">{syncError}</span>
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setHasInteracted(false);
                  setIsEditingUrl(true);
                }}
                className="inline-flex items-center gap-1 h-7 px-2.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Edit2 className="w-3 h-3 text-slate-400" />
                <span>Modifica link</span>
              </button>

              {localInput.includes('docs.google.com') && (
                <a
                  href={localInput}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Apri Foglio Google in una nuova scheda"
                  className="inline-flex items-center justify-center w-7 h-7 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md transition-colors shrink-0"
                  title="Apri il foglio Google in una nuova scheda"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <button
                type="button"
                disabled={isSyncing}
                onClick={() => onRefresh(trimmed)}
                className="inline-flex items-center gap-1.5 h-7 px-3 rounded-md text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Aggiorna all'istante i dati dal link memorizzato"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Sincronizzo...' : 'Aggiorna Dati'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* URL Input Mode with Post-Interaction Validation (:user-invalid + aria-invalid) */
          <form onSubmit={handleSubmit} noValidate className="space-y-1.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex-1 flex items-center gap-2.5 min-w-0">
                <label
                  htmlFor="google-sheet-sync-input"
                  className="flex items-center gap-1.5 shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
                >
                  <LinkIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Foglio Google</span>
                </label>

                <div className="relative flex-1 min-w-0">
                  <input
                    id="google-sheet-sync-input"
                    type="url"
                    required
                    value={localInput}
                    aria-invalid={isUrlInvalidAfterInteraction}
                    aria-describedby={isUrlInvalidAfterInteraction ? 'sheet-url-error' : undefined}
                    onBlur={() => {
                      if (localInput.trim()) setHasInteracted(true);
                    }}
                    onChange={e => handleInputChange(e.target.value)}
                    placeholder="Incolla il link https://docs.google.com/spreadsheets/..."
                    className="mwg-input w-full h-8 pl-3 pr-7 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500 font-mono transition-colors"
                  />
                  {localInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setLocalInput('');
                        setHasInteracted(false);
                        onClearUrl();
                      }}
                      aria-label="Cancella link foglio Google"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer"
                      title="Cancella link"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-2 shrink-0 text-xs">
                {syncError && (
                  <span
                    role="alert"
                    className="text-[11px] text-rose-700 dark:text-rose-400 font-medium inline-flex items-center gap-1 max-w-xs truncate"
                    title={syncError}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span className="truncate">{syncError}</span>
                  </span>
                )}

                {sheetUrl.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setHasInteracted(false);
                      setIsEditingUrl(false);
                    }}
                    className="h-8 px-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Chiudi
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isSyncing || !trimmed || isUrlInvalidAfterInteraction}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSyncing || !trimmed || isUrlInvalidAfterInteraction
                      ? 'bg-slate-200/70 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      : 'bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500'
                  }`}
                  title="Aggiorna all'istante i dati dal link memorizzato"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'Sincronizzo...' : 'Aggiorna Dati'}</span>
                </button>
              </div>
            </div>

            {isUrlInvalidAfterInteraction && (
              <p
                id="sheet-url-error"
                role="alert"
                className="text-[11px] text-rose-700 dark:text-rose-400 flex items-center gap-1.5 pl-1"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-label="Errore" />
                <span>Inserisci un indirizzo URL completo valido (es. https://docs.google.com/spreadsheets/...).</span>
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
