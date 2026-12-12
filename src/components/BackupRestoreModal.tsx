import React, { useState, useRef } from 'react';
import { 
  X, 
  Database, 
  Download, 
  Upload, 
  CheckCircle2, 
  AlertTriangle, 
  FileJson, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  RefreshCw,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Match } from '../types';
import { 
  AppArchiveBackup, 
  downloadArchiveBackup, 
  parseAndValidateBackup 
} from '../utils/excelExport';
import { mergeMatchesPreservingSent, ensureUniqueMatchIds } from '../utils/matchMerger';
import { Cloud } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  matches: Match[];
  useDynamicAsdName: boolean;
  sheetUrl: string;
  lastSyncTime: string | null;
  onRestoreArchive: (
    newMatches: Match[], 
    newSettings?: { useDynamicAsdName: boolean; sheetUrl: string; lastSyncTime: string | null },
    restoreSettings?: boolean
  ) => void;
  onOpenDriveSync?: () => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  matches,
  useDynamicAsdName,
  sheetUrl,
  lastSyncTime,
  onRestoreArchive,
  onOpenDriveSync,
}) => {
  const [activeTab, setActiveTab] = useState<'backup' | 'restore'>('backup');
  const [backupSuccessMessage, setBackupSuccessMessage] = useState<string | null>(null);
  const [backupErrorMessage, setBackupErrorMessage] = useState<string | null>(null);

  // Restore state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedBackup, setParsedBackup] = useState<AppArchiveBackup | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<'replace' | 'merge'>('replace');
  const [restoreSettings, setRestoreSettings] = useState<boolean>(true);
  const [restoreSuccessMessage, setRestoreSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalMatches = matches.length;
  const sentMatches = matches.filter(m => m.status === 'inviata').length;
  const pendingMatches = totalMatches - sentMatches;
  const homeMatches = matches.filter(m => m.isHome).length;

  const handleDownloadBackup = () => {
    try {
      downloadArchiveBackup(matches, {
        useDynamicAsdName,
        sheetUrl,
        lastSyncTime,
      });
      setBackupErrorMessage(null);
      setBackupSuccessMessage(
        `Archivio salvato con successo! File di backup scaricato con ${matches.length} gare e ${sentMatches} protocolli.`
      );
      setTimeout(() => setBackupSuccessMessage(null), 4000);
    } catch (err: any) {
      setBackupErrorMessage(`Errore durante il salvataggio dell'archivio: ${err?.message || 'Errore sconosciuto'}`);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setParseError(null);
    setParsedBackup(null);
    setRestoreSuccessMessage(null);

    const reader = new FileReader();
    reader.onload = event => {
      try {
        const text = event.target?.result as string;
        const backupData = parseAndValidateBackup(text);
        setParsedBackup(backupData);
      } catch (err: any) {
        setParseError(err?.message || 'Impossibile leggere il file selezionato.');
      }
    };
    reader.onerror = () => {
      setParseError('Errore durante la lettura del file dal disco.');
    };
    reader.readAsText(file);
  };

  const handleExecuteRestore = () => {
    if (!parsedBackup) return;

    try {
      let finalMatches: Match[] = [];
      if (restoreMode === 'replace') {
        finalMatches = ensureUniqueMatchIds(parsedBackup.matches);
      } else {
        finalMatches = mergeMatchesPreservingSent(matches, parsedBackup.matches);
      }

      onRestoreArchive(
        finalMatches,
        parsedBackup.settings,
        restoreSettings
      );

      setRestoreSuccessMessage(
        restoreMode === 'replace'
          ? `Archivio ripristinato con successo! Caricate ${finalMatches.length} gare (${parsedBackup.sentMatchCount} inviate con protocollo).`
          : `Archivio unito con successo! Totale attuale: ${finalMatches.length} gare.`
      );

      setTimeout(() => {
        setSelectedFile(null);
        setParsedBackup(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 2500);
    } catch (err: any) {
      setParseError(`Errore durante il ripristino dell'archivio: ${err?.message || 'Errore sconosciuto'}`);
    }
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="backup-restore-modal-title"
      maxWidthClass="max-w-2xl"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-linear-to-r from-purple-50 via-indigo-50/70 to-slate-50 dark:from-purple-950/50 dark:via-indigo-950/30 dark:to-slate-900 flex items-center justify-between shrink-0 gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 id="backup-restore-modal-title" className="text-base font-bold text-slate-900 dark:text-white truncate">
              Salvataggio & Ripristino Locale dell'Archivio
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Salva una copia completa su disco e ripristina gare, stati PEC, protocolli e date in qualsiasi momento
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi finestra"
          className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 px-6 pt-3 gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('backup')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'backup'
              ? 'border-purple-600 text-purple-900 dark:text-purple-200 bg-white dark:bg-slate-800 rounded-t-lg border-t border-x border-slate-200 dark:border-slate-700'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Download className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span>Salva Archivio (Backup Locale)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('restore')}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'restore'
              ? 'border-indigo-600 text-indigo-900 dark:text-indigo-200 bg-white dark:bg-slate-800 rounded-t-lg border-t border-x border-slate-200 dark:border-slate-700'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Upload className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Ripristina Archivio (Restore Locale)</span>
        </button>
      </div>

      {/* Content */}
      <div className="p-6 space-y-5 overflow-y-auto">
        {/* Multi-Device Google Drive Callout */}
        {onOpenDriveSync && (
          <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Cloud className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-blue-950 dark:text-blue-100">
                  Vuoi usare l'app su un altro PC senza scaricare file?
                </h4>
                <p className="text-[11px] text-blue-700 dark:text-blue-300">
                  Salva direttamente su Google Drive per riprendere il lavoro da qualsiasi dispositivo con un clic.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDriveSync();
              }}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 whitespace-nowrap transition-colors cursor-pointer"
            >
              Apri Google Drive
            </button>
          </div>
        )}

        {/* TAB 1: BACKUP */}
        {activeTab === 'backup' && (
          <div className="space-y-4">
            {backupErrorMessage && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>{backupErrorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBackupErrorMessage(null)}
                  aria-label="Chiudi errore"
                  className="text-rose-500 hover:text-rose-800 dark:hover:text-rose-200 font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {backupSuccessMessage && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{backupSuccessMessage}</span>
              </div>
            )}

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Il salvataggio in locale esporta un file <strong className="text-slate-900 dark:text-white">.JSON</strong> contenente l'intero stato dell'applicazione. È perfetto per creare copie di sicurezza prima di modifiche, trasferire l'archivio su un altro computer o archiviare lo storico a fine stagione.
            </p>

            {/* Current Archive Summary Card */}
            <div className="rounded-xl border border-purple-200 dark:border-purple-800/80 bg-purple-50/40 dark:bg-purple-950/25 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-purple-200/80 dark:border-purple-800/70 pb-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-100 uppercase tracking-wider">
                    Stato Attuale dell'Archivio
                  </span>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/70 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-700 tabular-nums">
                  {totalMatches} gare registrate
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-purple-100 dark:border-slate-700/80 shadow-2xs">
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Totale Gare</span>
                  <strong className="text-base font-bold text-slate-900 dark:text-white">{totalMatches}</strong>
                </div>
                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-purple-100 dark:border-slate-700/80 shadow-2xs">
                  <span className="text-emerald-700 dark:text-emerald-400 block text-[10px] uppercase font-semibold">PEC Inviate</span>
                  <strong className="text-base font-bold text-emerald-700 dark:text-emerald-400">{sentMatches}</strong>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block">con protocollo</span>
                </div>
                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-purple-100 dark:border-slate-700/80 shadow-2xs">
                  <span className="text-amber-700 dark:text-amber-400 block text-[10px] uppercase font-semibold">Da Inviare</span>
                  <strong className="text-base font-bold text-amber-700 dark:text-amber-400">{pendingMatches}</strong>
                </div>
                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-purple-100 dark:border-slate-700/80 shadow-2xs">
                  <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-semibold">Gare in Casa</span>
                  <strong className="text-base font-bold text-slate-800 dark:text-slate-100">{homeMatches}</strong>
                </div>
              </div>

              <div className="text-[11px] text-purple-900/80 dark:text-purple-200/80 space-y-1 pt-1 border-t border-purple-100 dark:border-purple-800/60">
                <div className="flex items-center justify-between gap-2">
                  <span>Sincronizzazione Google Sheet:</span>
                  <strong className="font-mono text-purple-950 dark:text-purple-100 truncate max-w-[280px]">
                    {sheetUrl ? 'Configurato' : 'Nessun foglio collegato'}
                  </strong>
                </div>
                {lastSyncTime && (
                  <div className="flex items-center justify-between gap-2">
                    <span>Ultima sincronizzazione:</span>
                    <strong className="text-purple-950 dark:text-purple-100 tabular-nums">{lastSyncTime}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Download Backup Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                disabled={totalMatches === 0}
                className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Scarica Backup Completo dell'Archivio (.JSON)</span>
              </button>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center mt-2">
                Il file scaricato potrà essere ricaricato in qualsiasi momento tramite la scheda "Ripristina Archivio".
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: RESTORE */}
        {activeTab === 'restore' && (
          <div className="space-y-4">
            {restoreSuccessMessage && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{restoreSuccessMessage}</span>
              </div>
            )}

            {parseError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Seleziona un file di backup precedentemente salvato per ripristinare o unire le gare, le ricevute PEC inviate e i protocolli.
            </p>

            {/* File Upload Zone */}
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-xl p-5 text-center bg-slate-50/60 dark:bg-slate-800/40 transition-colors">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
                id="backup-file-input"
              />
              <label
                htmlFor="backup-file-input"
                className="flex flex-col items-center justify-center cursor-pointer space-y-2"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
                  <FileJson className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {selectedFile ? selectedFile.name : 'Clicca per selezionare il file di backup (.json)'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {selectedFile 
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB` 
                    : 'File compatibile con i backup di Gestione PEC Forza Pubblica'}
                </span>
              </label>
            </div>

            {/* Parsed File Preview & Options */}
            {parsedBackup && (
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/30 p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-indigo-200/80 dark:border-indigo-800/70 pb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-xs font-bold text-indigo-950 dark:text-indigo-100 uppercase tracking-wider">
                      Contenuto Rilevato nel File
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/70 text-indigo-800 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-700 tabular-nums">
                    {parsedBackup.matchCount} gare
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs tabular-nums">
                  <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-indigo-100 dark:border-slate-700/80">
                    <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Gare Totali</span>
                    <strong className="text-sm font-bold text-slate-900 dark:text-white">{parsedBackup.matchCount}</strong>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-indigo-100 dark:border-slate-700/80">
                    <span className="text-emerald-700 dark:text-emerald-400 block text-[10px] uppercase font-semibold">PEC Inviate</span>
                    <strong className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{parsedBackup.sentMatchCount}</strong>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-indigo-100 dark:border-slate-700/80 col-span-2 sm:col-span-1">
                    <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Data Backup</span>
                    <strong className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate block">
                      {parsedBackup.exportDate}
                    </strong>
                  </div>
                </div>

                {/* Mode Selector */}
                <div className="space-y-3 pt-2 border-t border-indigo-100 dark:border-indigo-800/60">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                    Modalità di Ripristino:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <label className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-colors ${
                      restoreMode === 'replace'
                        ? 'bg-white dark:bg-slate-900 border-indigo-500 shadow-xs ring-1 ring-indigo-500'
                        : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
                    }`}>
                      <input
                        type="radio"
                        name="restoreMode"
                        checked={restoreMode === 'replace'}
                        onChange={() => setRestoreMode('replace')}
                        className="mt-0.5 w-4 h-4 text-indigo-600"
                      />
                      <div>
                        <strong className="text-slate-900 dark:text-white block font-bold">Sostituisci Tutto (Consigliato)</strong>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight block mt-0.5">
                          Ripristina esattamente l'archivio com'era al momento del salvataggio.
                        </span>
                      </div>
                    </label>

                    <label className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-colors ${
                      restoreMode === 'merge'
                        ? 'bg-white dark:bg-slate-900 border-indigo-500 shadow-xs ring-1 ring-indigo-500'
                        : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800'
                    }`}>
                      <input
                        type="radio"
                        name="restoreMode"
                        checked={restoreMode === 'merge'}
                        onChange={() => setRestoreMode('merge')}
                        className="mt-0.5 w-4 h-4 text-indigo-600"
                      />
                      <div>
                        <strong className="text-slate-900 dark:text-white block font-bold">Unisci all'Archivio Corrente</strong>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight block mt-0.5">
                          Aggiunge le gare dal backup preservando quelle già inviate attuali.
                        </span>
                      </div>
                    </label>
                  </div>

                  <label className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-white/70 dark:bg-slate-900/70 border border-indigo-100 dark:border-slate-700/70 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                    <span>Ripristina anche le impostazioni (link foglio Google e formulazione intestazione ASD)</span>
                    <input
                      type="checkbox"
                      checked={restoreSettings}
                      onChange={e => setRestoreSettings(e.target.checked)}
                      className="mwg-switch"
                    />
                  </label>
                </div>

                {/* Confirm Restore Button */}
                <button
                  type="button"
                  onClick={handleExecuteRestore}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Conferma Ripristino Archivio ({parsedBackup.matchCount} Gare)</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs shrink-0">
        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
          {totalMatches} gare attualmente caricate
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
        >
          Chiudi
        </button>
      </div>
    </ModalDialog>
  );
};
