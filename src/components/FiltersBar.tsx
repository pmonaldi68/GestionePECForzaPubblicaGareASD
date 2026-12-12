import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  CheckSquare,
  Square,
  X,
  Calendar as CalendarIcon,
  List,
  Table2,
  CalendarRange,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Rows3,
  LayoutList,
} from 'lucide-react';
import { ClubId, DateRangeFilter, DateRangePreset } from '../types';
import { CLUBS } from '../config/clubsData';
import { DensityMode } from '../utils/themeAndDensity';

export type WorkspaceViewMode = 'list' | 'table' | 'calendar';

interface FiltersBarProps {
  selectedClub: ClubId | 'ALL';
  onSelectClub: (club: ClubId | 'ALL') => void;
  onlyHomeMatches: boolean;
  onToggleOnlyHome: (val: boolean) => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  availableCategories: string[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: 'ALL' | 'da_inviare' | 'inviata';
  onStatusFilterChange: (status: 'ALL' | 'da_inviare' | 'inviata') => void;
  totalFilteredCount: number;
  totalSentCount: number;
  selectedMatchIds: string[];
  onToggleSelectAll: () => void;
  isAllSelected: boolean;
  viewMode: WorkspaceViewMode;
  onToggleViewMode: (mode: WorkspaceViewMode) => void;
  density: DensityMode;
  onDensityChange: (next: DensityMode) => void;
  dateRange: DateRangeFilter;
  onDateRangeChange: (val: DateRangeFilter) => void;
  onOpenExportExcel?: () => void;
  onDeleteSelected?: () => void;
  onChangeStatusSelected?: () => void;
  onChangeClubSelected?: () => void;
  onExportSelectedMergedPdf?: () => void;
}

export const FiltersBar: React.FC<FiltersBarProps> = ({
  selectedClub,
  onSelectClub,
  onlyHomeMatches,
  onToggleOnlyHome,
  selectedCategory,
  onSelectCategory,
  availableCategories,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  totalFilteredCount,
  totalSentCount,
  selectedMatchIds,
  onToggleSelectAll,
  isAllSelected,
  viewMode,
  onToggleViewMode,
  density,
  onDensityChange,
  dateRange,
  onDateRangeChange,
  onOpenExportExcel,
}) => {
  const [showCustomDateInputs, setShowCustomDateInputs] = useState(dateRange.preset === 'CUSTOM');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Ctrl+K / Cmd+K or "/" to focus quick search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === '/' && !isInputFocused) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePresetSelect = (preset: DateRangePreset) => {
    if (preset === 'CUSTOM') {
      setShowCustomDateInputs(true);
      onDateRangeChange({
        preset: 'CUSTOM',
        startDate: dateRange.startDate || '',
        endDate: dateRange.endDate || '',
      });
    } else {
      setShowCustomDateInputs(false);
      onDateRangeChange({ preset });
    }
  };

  return (
    <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 space-y-2.5">
        {/* Row 1: Club Switcher & Mode/Density/Switch Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          {/* Club Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="Filtro Società"
            className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-none"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedClub === 'ALL'}
              onClick={() => onSelectClub('ALL')}
              className={`h-8 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedClub === 'ALL'
                  ? 'bg-slate-900 dark:bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Tutte le Società
            </button>

            {Object.values(CLUBS).map(club => {
              const isSelected = selectedClub === club.id;
              return (
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  key={club.id}
                  onClick={() => onSelectClub(club.id)}
                  className={`h-8 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: club.primaryColor }}
                    aria-hidden="true"
                  />
                  <span>{club.shortName}</span>
                </button>
              );
            })}
          </div>

          {/* Right Controls: View Mode, Density Switch, Solo Casa Native Switch, Status */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* 3-Way View Mode Toggle */}
            <div
              role="group"
              aria-label="Modalità visualizzazione"
              className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800 p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => onToggleViewMode('list')}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Visualizzazione a schede dettagliate"
              >
                <List className="w-3.5 h-3.5" />
                <span>Schede</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleViewMode('table')}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Visualizzazione tabellare compatta ad alta densità"
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Tabella</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleViewMode('calendar')}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'calendar'
                    ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Visualizzazione calendario mensile e agenda"
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Calendario</span>
              </button>
            </div>

            {/* Density Toggle (design-token-reactivity) */}
            {viewMode !== 'calendar' && (
              <div
                role="group"
                aria-label="Densità visualizzazione"
                className="hidden sm:inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800 p-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onDensityChange('comfortable')}
                  aria-pressed={density === 'comfortable'}
                  className={`inline-flex items-center gap-1 h-7 px-2 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    density === 'comfortable'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Spaziatura ampia (Comfort)"
                >
                  <LayoutList className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Comfort</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDensityChange('compact')}
                  aria-pressed={density === 'compact'}
                  className={`inline-flex items-center gap-1 h-7 px-2 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    density === 'compact'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Spaziatura ravvicinata (Compatta)"
                >
                  <Rows3 className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Compatta</span>
                </button>
              </div>
            )}

            {/* Native Switch Control for Home Matches (modern-web-guidance: switch) */}
            <label
              htmlFor="filter-only-home-switch"
              title="Per regolamento N.O.I.F., la PEC di forza pubblica va richiesta solo per le gare disputate in casa"
              className={`inline-flex items-center gap-2 h-8 px-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer select-none ${
                onlyHomeMatches
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <input
                id="filter-only-home-switch"
                type="checkbox"
                checked={onlyHomeMatches}
                onChange={e => onToggleOnlyHome(e.target.checked)}
                data-tone="amber"
                className="mwg-switch"
              />
              <span>Solo In Casa</span>
            </label>

            {/* Status Segmented Filter */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800 p-0.5 text-xs items-center">
              <button
                type="button"
                onClick={() => onStatusFilterChange('da_inviare')}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === 'da_inviare'
                    ? 'bg-white dark:bg-slate-700 text-rose-700 dark:text-rose-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Gare con richiesta PEC ancora da inviare"
              >
                <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>Da Inviare</span>
              </button>

              <button
                type="button"
                onClick={() => onStatusFilterChange('inviata')}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  statusFilter === 'inviata'
                    ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Gare con PEC già registrata come inviata"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Inviate ({totalSentCount})</span>
              </button>

              <button
                type="button"
                onClick={() => onStatusFilterChange('ALL')}
                className={`h-7 px-2.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === 'ALL'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Tutte
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Search (with Ctrl+K hint), Date Range, Category, Count & Select All */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative min-w-[210px] flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={e => onSearchChange(e.target.value)}
                placeholder="Cerca squadra, data o girone..."
                className="w-full h-8 pl-8 pr-12 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 transition-colors"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Pulisci ricerca"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd
                  className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  Ctrl K
                </kbd>
              )}
            </div>

            {/* Date Range Selector */}
            <div className="inline-flex items-center gap-1.5">
              <div className="relative">
                <select
                  aria-label="Filtro periodo date"
                  value={dateRange.preset}
                  onChange={e => handlePresetSelect(e.target.value as DateRangePreset)}
                  className="h-8 pl-7 pr-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 font-medium cursor-pointer"
                >
                  <option value="ALL">Tutte le Date</option>
                  <option value="CURRENT_MONTH">Questo Mese</option>
                  <option value="NEXT_MONTH">Mese Prossimo</option>
                  <option value="THIS_WEEKEND">Questo Fine Settimana</option>
                  <option value="CUSTOM">Periodo Personalizzato...</option>
                </select>
                <CalendarRange className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {showCustomDateInputs && (
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-2 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Da</span>
                  <input
                    type="date"
                    value={dateRange.startDate || ''}
                    onChange={e => onDateRangeChange({ ...dateRange, startDate: e.target.value })}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-slate-800 dark:text-slate-100"
                  />
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">A</span>
                  <input
                    type="date"
                    value={dateRange.endDate || ''}
                    onChange={e => onDateRangeChange({ ...dateRange, endDate: e.target.value })}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
              )}
            </div>

            {/* Category Dropdown */}
            {availableCategories.length > 0 && (
              <div className="shrink-0">
                <select
                  aria-label="Filtro categoria"
                  value={selectedCategory}
                  onChange={e => onSelectCategory(e.target.value)}
                  className="h-8 px-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 font-medium cursor-pointer max-w-[200px] truncate"
                >
                  <option value="ALL">Tutte le Categorie ({availableCategories.length})</option>
                  {availableCategories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Right Utilities: Visible Count, Hidden Sent Link, Export Excel & Select All */}
          <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 justify-between sm:justify-end shrink-0">
            <div className="flex items-center gap-2 tabular-nums whitespace-nowrap">
              <span>
                <strong className="text-slate-900 dark:text-white font-semibold">{totalFilteredCount}</strong>{' '}
                {totalFilteredCount === 1 ? 'gara' : 'gare'}
              </span>

              {statusFilter === 'da_inviare' && totalSentCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  <button
                    type="button"
                    onClick={() => onStatusFilterChange('inviata')}
                    className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 font-medium underline-offset-2 hover:underline transition-colors cursor-pointer"
                    title="Clicca per visualizzare le gare con PEC già inviata"
                  >
                    <EyeOff className="w-3 h-3 shrink-0" />
                    <span>{totalSentCount} inviate nascoste</span>
                  </button>
                </>
              )}
            </div>

            {totalFilteredCount > 0 && (
              <div className="flex items-center gap-2">
                {onOpenExportExcel && (
                  <button
                    type="button"
                    onClick={onOpenExportExcel}
                    className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title="Esporta le gare filtrate in formato Excel (.xlsx) o CSV"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="hidden md:inline">Esporta Excel</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleSelectAll}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer text-xs tabular-nums"
                >
                  {isAllSelected ? (
                    <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400" />
                  )}
                  <span>
                    {selectedMatchIds.length > 0
                      ? `Selezionate (${selectedMatchIds.length})`
                      : 'Seleziona tutte'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
