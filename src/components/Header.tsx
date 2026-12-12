import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  FileText,
  Upload,
  RefreshCw,
  Settings,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Database,
  Cloud,
  ChevronDown,
  FileCheck2,
  FolderArchive,
  Home,
  Sun,
  Moon,
  Monitor,
  Rows3,
  LayoutList,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { Match } from '../types';
import { ThemePreference, DensityMode } from '../utils/themeAndDensity';

interface HeaderProps {
  matches: Match[];
  onOpenImport: () => void;
  onOpenBatchExport: () => void;
  onOpenSettings: () => void;
  onLoadSampleData: () => void;
  onDownloadAllZip: () => void;
  onDownloadAllPdfsZip?: () => void;
  onOpenExportExcel?: () => void;
  onOpenBackupRestore?: () => void;
  user?: User | null;
  onOpenDriveSync?: () => void;
  activeStatusFilter?: 'ALL' | 'da_inviare' | 'inviata';
  onlyHomeMatches?: boolean;
  onToggleOnlyHome?: (val: boolean) => void;
  onQuickStatusFilter?: (status: 'ALL' | 'da_inviare' | 'inviata') => void;
  theme: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  density: DensityMode;
  onDensityChange: (next: DensityMode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  matches,
  onOpenImport,
  onOpenBatchExport,
  onOpenSettings,
  onLoadSampleData,
  onDownloadAllZip,
  onDownloadAllPdfsZip,
  onOpenExportExcel,
  onOpenBackupRestore,
  user,
  onOpenDriveSync,
  activeStatusFilter,
  onlyHomeMatches,
  onToggleOnlyHome,
  onQuickStatusFilter,
  theme,
  onThemeChange,
  density,
  onDensityChange,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuCoords, setMenuCoords] = useState<{ top: number; right: number }>({ top: 64, right: 24 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const homeMatches = matches.filter(m => m.isHome);
  const sentMatches = homeMatches.filter(m => m.status === 'inviata');
  const pendingMatches = homeMatches.filter(m => m.status === 'da_inviare');
  const completionPct =
    homeMatches.length > 0 ? Math.round((sentMatches.length / homeMatches.length) * 100) : 0;

  // Sync native popover toggle events & compute anchored coordinates (modern-web-guidance: declarative-dialog-popover-control + animate-to-from-top-layer)
  useEffect(() => {
    const el = popoverRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null;
    if (!el) return;

    const handleToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent;
      const isOpen = toggleEvent.newState === 'open';
      setMenuOpen(isOpen);
      if (isOpen && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setMenuCoords({
          top: rect.bottom + 8,
          right: Math.max(12, window.innerWidth - rect.right),
        });
      }
    };

    el.addEventListener('toggle', handleToggle);
    return () => el.removeEventListener('toggle', handleToggle);
  }, []);

  const closeMenu = () => {
    const el = popoverRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null;
    if (el && typeof el.hidePopover === 'function') {
      try {
        el.hidePopover();
      } catch {
        // already closed
      }
    }
    setMenuOpen(false);
  };

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Compact 1-Row Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-Line Brand Mark */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-900 dark:bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Shield className="w-4.5 h-4.5 text-amber-400 dark:text-white" />
          </div>
          <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap truncate">
            Gestione PEC Forza Pubblica
          </h1>
        </div>

        {/* Zone 2 & 3: Focused Action Cluster + Native Top-Layer Popover Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenDriveSync && (
            <button
              type="button"
              onClick={onOpenDriveSync}
              className={`inline-flex items-center gap-2 h-9 px-3 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                user
                  ? 'border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 hover:bg-blue-100/80 dark:hover:bg-blue-900/60'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300'
              }`}
              title="Sincronizza l'archivio su Google Drive per continuare su un altro PC"
            >
              <Cloud className={`w-4 h-4 ${user ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`} />
              <span className="hidden sm:inline">
                {user ? 'Drive Connesso' : 'Google Drive'}
              </span>
            </button>
          )}

          {/* Native Popover Menu for Exports, Appearance & Settings */}
          <button
            ref={triggerRef}
            type="button"
            popoverTarget="header-tools-popover"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Strumenti &amp; Export</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <div
            ref={popoverRef}
            id="header-tools-popover"
            popover="auto"
            role="menu"
            style={{
              top: `${menuCoords.top}px`,
              right: `${menuCoords.right}px`,
            }}
            className="mwg-popover fixed w-72 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xl py-2 text-xs text-slate-700 dark:text-slate-200"
          >
            {/* Theme Selector inside Progressive Disclosure Menu (modern-web-guidance: dark-mode-toggle) */}
            <div className="px-3 pb-2 border-b border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  Tema Interfaccia
                </span>
                <div
                  role="group"
                  aria-label="Seleziona tema cromatico"
                  className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onThemeChange('light')}
                    aria-pressed={theme === 'light'}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                      theme === 'light'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title="Tema Chiaro"
                  >
                    <Sun className="w-3 h-3" />
                    <span>Chiaro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onThemeChange('dark')}
                    aria-pressed={theme === 'dark'}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                      theme === 'dark'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title="Tema Scuro"
                  >
                    <Moon className="w-3 h-3" />
                    <span>Scuro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onThemeChange('system')}
                    aria-pressed={theme === 'system'}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                      theme === 'system'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                    title="Segui preferenza del sistema operativo"
                  >
                    <Monitor className="w-3 h-3" />
                    <span>Auto</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  Densità Righe
                </span>
                <div
                  role="group"
                  aria-label="Seleziona densità interfaccia"
                  className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onDensityChange('comfortable')}
                    aria-pressed={density === 'comfortable'}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                      density === 'comfortable'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <LayoutList className="w-3 h-3" />
                    <span>Comfort</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDensityChange('compact')}
                    aria-pressed={density === 'compact'}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                      density === 'compact'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Rows3 className="w-3 h-3" />
                    <span>Compatta</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="px-3 pt-2 pb-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              Esportazione Documenti
            </div>

            {onDownloadAllPdfsZip && (
              <button
                type="button"
                role="menuitem"
                disabled={homeMatches.length === 0}
                onClick={() => {
                  closeMenu();
                  onDownloadAllPdfsZip();
                }}
                className="w-full text-left px-3 py-2 flex items-center justify-between gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2 font-medium">
                  <FileCheck2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>Scarica PDF Attestazioni</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {homeMatches.length}
                </span>
              </button>
            )}

            {onOpenExportExcel && (
              <button
                type="button"
                role="menuitem"
                disabled={matches.length === 0}
                onClick={() => {
                  closeMenu();
                  onOpenExportExcel();
                }}
                className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Esporta Excel / CSV</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              disabled={homeMatches.length === 0}
              onClick={() => {
                closeMenu();
                onOpenBatchExport();
              }}
              className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Tutti i Formati (PDF / CSV)</span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={homeMatches.length === 0}
              onClick={() => {
                closeMenu();
                onDownloadAllZip();
              }}
              className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <FolderArchive className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Archivio Bozze .TXT (ZIP)</span>
            </button>

            <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />
            <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              Sistema &amp; Archivio
            </div>

            {onOpenBackupRestore && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  closeMenu();
                  onOpenBackupRestore();
                }}
                className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer transition-colors"
              >
                <Database className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Backup &amp; Ripristino Locale</span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                closeMenu();
                onOpenSettings();
              }}
              className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer transition-colors"
            >
              <Settings className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <span>Impostazioni Società &amp; PEC</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                closeMenu();
                onLoadSampleData();
              }}
              className="w-full text-left px-3 py-2 flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Ripristina Dati Demo</span>
            </button>
          </div>

          {/* Settings Quick Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            title="Configurazione impianti, referenti, tema e PEC commissariato"
            aria-label="Impostazioni"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Primary Action */}
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Importa Foglio</span>
          </button>
        </div>
      </div>

      {/* Interactive Hairline KPI Telemetry Strip + Progress Ring */}
      <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Destinatario PEC:{' '}
            <span className="font-medium text-slate-700 dark:text-slate-200">
              Commissariato di P.S. Genzano di Roma
            </span>{' '}
            · Art. 62 commi 4–5 N.O.I.F.
          </p>

          <div className="flex items-center gap-3">
            {/* Native Progress Ring (GoogleChrome/modern-web-guidance: progress-ring) */}
            <div
              className="hidden sm:flex items-center gap-2.5 pr-1"
              title={`${sentMatches.length} su ${homeMatches.length} gare in casa completate (${completionPct}%)`}
            >
              <div className="progress-ring-wrapper">
                <progress
                  className="mwg-progress-ring"
                  max={100}
                  value={completionPct}
                  data-complete={completionPct === 100 && homeMatches.length > 0 ? 'true' : undefined}
                  style={{ '--value': completionPct } as React.CSSProperties}
                  aria-label={`Avanzamento invio PEC gare in casa: ${completionPct}%`}
                />
                <span
                  aria-hidden="true"
                  className={`progress-ring-label ${
                    completionPct === 100 && homeMatches.length > 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {completionPct}%
                </span>
              </div>
              <div className="text-[11px] leading-tight">
                <div className="font-semibold text-slate-700 dark:text-slate-200">Completamento</div>
                <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {sentMatches.length}/{homeMatches.length} inviate
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 flex-1 sm:flex-initial divide-x divide-slate-200 dark:divide-slate-700 border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => onQuickStatusFilter?.('ALL')}
                className={`px-3.5 py-2 text-left transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/70 border-b-2 ${
                  activeStatusFilter === 'ALL'
                    ? 'border-slate-900 dark:border-slate-200 bg-slate-50/70 dark:bg-slate-800/60'
                    : 'border-transparent'
                }`}
                title="Mostra tutte le gare nel calendario"
              >
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  Calendario
                </span>
                <span className="block font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums leading-tight mt-0.5">
                  {matches.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleOnlyHome?.(!onlyHomeMatches)}
                aria-pressed={onlyHomeMatches}
                className={`px-3.5 py-2 text-left transition-colors cursor-pointer hover:bg-amber-50/50 dark:hover:bg-amber-950/30 border-b-2 ${
                  onlyHomeMatches
                    ? 'border-amber-500 bg-amber-50/35 dark:bg-amber-950/35'
                    : 'border-transparent'
                }`}
                title="Attiva o disattiva il filtro Solo Gare in Casa"
              >
                <span className="flex items-center gap-1 text-[11px] font-medium text-amber-800 dark:text-amber-300 whitespace-nowrap">
                  <Home className="w-3 h-3 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>In Casa</span>
                </span>
                <span className="block font-display text-lg font-bold text-amber-700 dark:text-amber-400 tabular-nums leading-tight mt-0.5">
                  {homeMatches.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onQuickStatusFilter?.('da_inviare')}
                className={`px-3.5 py-2 text-left transition-colors cursor-pointer hover:bg-rose-50/40 dark:hover:bg-rose-950/30 border-b-2 ${
                  activeStatusFilter === 'da_inviare'
                    ? 'border-rose-600 dark:border-rose-400 bg-rose-50/40 dark:bg-rose-950/35'
                    : 'border-transparent'
                }`}
                title="Filtra gare con PEC da inviare"
              >
                <span className="flex items-center gap-1 text-[11px] font-medium text-rose-700 dark:text-rose-300 whitespace-nowrap">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>Da Inviare</span>
                </span>
                <span className="block font-display text-lg font-bold text-rose-700 dark:text-rose-400 tabular-nums leading-tight mt-0.5">
                  {pendingMatches.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onQuickStatusFilter?.('inviata')}
                className={`px-3.5 py-2 text-left transition-colors cursor-pointer hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 border-b-2 ${
                  activeStatusFilter === 'inviata'
                    ? 'border-emerald-600 dark:border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/35'
                    : 'border-transparent'
                }`}
                title="Filtra gare con PEC inviata"
              >
                <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span>PEC Inviate</span>
                </span>
                <span className="block font-display text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums leading-tight mt-0.5">
                  {sentMatches.length}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
