import React, { useState } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle2, 
  ShieldCheck, 
  Calendar, 
  Filter, 
  Download,
  AlertTriangle
} from 'lucide-react';
import { Match, ClubId, DateRangeFilter } from '../types';
import { CLUBS } from '../config/clubsData';
import { exportMatchesToXlsx, exportMatchesToCsv } from '../utils/excelExport';
import { ModalDialog } from './ModalDialog';

interface ExportExcelModalProps {
  isOpen: boolean;
  onClose: () => void;
  filteredMatches: Match[];
  totalMatchesCount: number;
  selectedClub: ClubId | 'ALL';
  onlyHomeMatches: boolean;
  statusFilter: 'ALL' | 'da_inviare' | 'inviata';
  selectedCategory: string;
  dateRange: DateRangeFilter;
  useDynamicAsdName: boolean;
}

export const ExportExcelModal: React.FC<ExportExcelModalProps> = ({
  isOpen,
  onClose,
  filteredMatches,
  totalMatchesCount,
  selectedClub,
  onlyHomeMatches,
  statusFilter,
  selectedCategory,
  useDynamicAsdName,
}) => {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sentCount = filteredMatches.filter(m => m.status === 'inviata').length;
  const pendingCount = filteredMatches.length - sentCount;
  const clubName = selectedClub === 'ALL' ? 'Tutte le Società' : CLUBS[selectedClub]?.shortName || selectedClub;

  const handleExportXlsx = () => {
    try {
      exportMatchesToXlsx(filteredMatches, undefined, useDynamicAsdName);
      setErrorMessage(null);
      setSuccessMessage('File Excel (.xlsx) scaricato con successo!');
      setTimeout(() => setSuccessMessage(null), 3500);
    } catch (err: any) {
      setErrorMessage(`Errore durante l'esportazione Excel: ${err?.message || 'Errore sconosciuto'}`);
    }
  };

  const handleExportCsv = () => {
    try {
      exportMatchesToCsv(filteredMatches, undefined, useDynamicAsdName);
      setErrorMessage(null);
      setSuccessMessage('File CSV (.csv con codifica UTF-8 BOM) scaricato con successo!');
      setTimeout(() => setSuccessMessage(null), 3500);
    } catch (err: any) {
      setErrorMessage(`Errore durante l'esportazione CSV: ${err?.message || 'Errore sconosciuto'}`);
    }
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="export-excel-modal-title"
      maxWidthClass="max-w-2xl"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-linear-to-r from-emerald-50 via-teal-50/60 to-slate-50 dark:from-emerald-950/50 dark:via-teal-950/30 dark:to-slate-900 flex items-center justify-between shrink-0 gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 id="export-excel-modal-title" className="text-base font-bold text-slate-900 dark:text-white truncate">
              Esportazione Excel & CSV Gare Filtrate
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Esporta le gare attualmente visualizzate con le colonne di stato PEC, date e protocolli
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

      {/* Content */}
      <div className="p-6 space-y-5 overflow-y-auto">
        {/* Error Banner */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              aria-label="Chiudi avviso errore"
              className="text-rose-500 hover:text-rose-800 dark:hover:text-rose-200 font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Success Banner */}
        {successMessage && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Filter Summary Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-700/80 pb-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Riepilogo Filtri Attivi
              </span>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 tabular-nums">
              {filteredMatches.length} {filteredMatches.length === 1 ? 'gara selezionata' : 'gare selezionate'} (su {totalMatchesCount} totali)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/70">
              <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Società</span>
              <span className="font-bold text-slate-800 dark:text-slate-100 truncate block">{clubName}</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/70">
              <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Tipologia</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{onlyHomeMatches ? 'Solo Casa' : 'Tutte (Casa+Trasferta)'}</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/70">
              <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Stato PEC</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {statusFilter === 'ALL' ? 'Tutte' : statusFilter === 'inviata' ? 'Solo Inviate' : 'Solo Da Inviare'}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200/60 dark:border-slate-700/70">
              <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Categoria</span>
              <span className="font-bold text-slate-800 dark:text-slate-100 truncate block">{selectedCategory === 'ALL' ? 'Tutte' : selectedCategory}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1 px-1 text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-4 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <strong>{sentCount}</strong> PEC Inviate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <strong>{pendingCount}</strong> Da Inviare
              </span>
            </div>
          </div>
        </div>

        {/* Included Columns Specification */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Colonne Istituzionali Incluse nell'Export</span>
          </h3>
          <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200/80 dark:border-emerald-800/70 text-[11px] text-emerald-950 dark:text-emerald-100 space-y-2">
            <p className="leading-relaxed">
              Il file generato include espressamente tutti i dati di tracciamento richiesti per controlli di pubblica sicurezza e audit interno:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-[10.5px]">
              <div className="bg-white/80 dark:bg-slate-900 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <strong className="text-emerald-900 dark:text-emerald-300 block font-bold">1. Stato Invio PEC</strong>
                <span className="text-slate-600 dark:text-slate-400 text-[10px]">Valori: "Inviata" o "Da Inviare"</span>
              </div>
              <div className="bg-white/80 dark:bg-slate-900 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <strong className="text-emerald-900 dark:text-emerald-300 block font-bold">2. Data Invio PEC</strong>
                <span className="text-slate-600 dark:text-slate-400 text-[10px]">Data e ora esatta salvata</span>
              </div>
              <div className="bg-white/80 dark:bg-slate-900 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <strong className="text-emerald-900 dark:text-emerald-300 block font-bold">3. Numero Protocollo</strong>
                <span className="text-slate-600 dark:text-slate-400 text-[10px]">Formato AAAAMMGGHHMMSS</span>
              </div>
            </div>
            <p className="text-[10px] text-emerald-800 dark:text-emerald-300/90 pt-1">
              Comprende inoltre: Società, Categoria Ufficiale, Campionato, Girone, Giornata, Squadre, Data/Ora, Impianto, Destinatario PEC, Oggetto e Testo Integrale.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Format 1: Native Excel .xlsx */}
          <div className="p-4 rounded-xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/30 flex flex-col justify-between hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors shadow-2xs">
            <div>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/70 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mb-2.5">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-100">Formato Microsoft Excel (.XLSX)</h4>
              <p className="text-[11px] text-emerald-900/80 dark:text-emerald-200/80 mt-1 leading-relaxed">
                Foglio di calcolo nativo con intestazioni evidenziate e larghezza colonne ottimizzata per Microsoft Excel e LibreOffice.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportXlsx}
              disabled={filteredMatches.length === 0}
              className="mt-4 w-full py-2.5 px-3 text-xs font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50 cursor-pointer shadow-xs flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Scarica Excel (.XLSX)</span>
            </button>
          </div>

          {/* Format 2: CSV Standard */}
          <div className="p-4 rounded-xl border-2 border-teal-200 dark:border-teal-800 bg-teal-50/40 dark:bg-teal-950/30 flex flex-col justify-between hover:border-teal-300 dark:hover:border-teal-700 transition-colors shadow-2xs">
            <div>
              <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/70 text-teal-700 dark:text-teal-300 flex items-center justify-center mb-2.5">
                <FileText className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-teal-950 dark:text-teal-100">Formato CSV con UTF-8 BOM (.CSV)</h4>
              <p className="text-[11px] text-teal-900/80 dark:text-teal-200/80 mt-1 leading-relaxed">
                File di testo delimitato da punto e virgola (;) con codifica UTF-8 BOM, immediatamente apribile con un doppio clic in Excel.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredMatches.length === 0}
              className="mt-4 w-full py-2.5 px-3 text-xs font-bold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors disabled:opacity-50 cursor-pointer shadow-xs flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Scarica CSV (.CSV)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs shrink-0">
        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
          {filteredMatches.length} righe pronte per l'esportazione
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
