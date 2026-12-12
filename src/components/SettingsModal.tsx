import React from 'react';
import { X, Phone, ShieldCheck, Mail, Sun, Moon, Monitor, Rows3, LayoutList } from 'lucide-react';
import { CLUBS, CATEGORY_FACILITY_RULES, COMMISSARIATO_INFO } from '../config/clubsData';
import { ModalDialog } from './ModalDialog';
import { ThemePreference, DensityMode } from '../utils/themeAndDensity';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  useDynamicAsdName: boolean;
  onToggleDynamicAsdName: (val: boolean) => void;
  theme?: ThemePreference;
  onThemeChange?: (next: ThemePreference) => void;
  density?: DensityMode;
  onDensityChange?: (next: DensityMode) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  useDynamicAsdName,
  onToggleDynamicAsdName,
  theme,
  onThemeChange,
  density,
  onDensityChange,
}) => {
  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="settings-modal-title"
      maxWidthClass="max-w-3xl"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 id="settings-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
            Configurazione Società & Commissariato di P.S.
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi finestra"
          className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700 dark:text-slate-300">
        {/* Aspect & Ergonomics (Theme & Density) */}
        {(onThemeChange || onDensityChange) && (
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-800/40 space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white">Aspetto & Densità Interfaccia</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {onThemeChange && theme && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block">
                    Tema Cromatico
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    {(
                      [
                        { id: 'light', label: 'Chiaro', Icon: Sun },
                        { id: 'dark', label: 'Scuro', Icon: Moon },
                        { id: 'system', label: 'Sistema', Icon: Monitor },
                      ] as const
                    ).map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onThemeChange(id)}
                        className={`h-7 px-2 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                          theme === id
                            ? 'bg-slate-900 dark:bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {onDensityChange && density && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block">
                    Densità Schede e Tabella
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => onDensityChange('comfortable')}
                      className={`h-7 px-2 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        density === 'comfortable'
                          ? 'bg-slate-900 dark:bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <LayoutList className="w-3 h-3" />
                      <span>Comfort</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDensityChange('compact')}
                      className={`h-7 px-2 rounded-md text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        density === 'compact'
                          ? 'bg-slate-900 dark:bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Rows3 className="w-3 h-3" />
                      <span>Compatta</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Commissariato Info Box */}
        <div className="border border-blue-200 dark:border-blue-800/70 bg-blue-50/60 dark:bg-blue-950/35 rounded-xl p-4 space-y-2">
          <h3 className="font-bold text-sm text-blue-950 dark:text-blue-200 flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Destinatario Istituzionale PEC</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
            <div>
              <span className="font-semibold text-blue-900 dark:text-blue-300 block">Autorità di Pubblica Sicurezza:</span>
              <span className="text-blue-800 dark:text-blue-200">{COMMISSARIATO_INFO.name}</span>
            </div>
            <div>
              <span className="font-semibold text-blue-900 dark:text-blue-300 block">Indirizzo PEC Ufficiale:</span>
              <span className="font-mono text-blue-950 dark:text-white font-bold select-all">{COMMISSARIATO_INFO.pec}</span>
            </div>
            <div>
              <span className="font-semibold text-blue-900 dark:text-blue-300 block">Indirizzo:</span>
              <span className="text-blue-800 dark:text-blue-200">{COMMISSARIATO_INFO.address}</span>
            </div>
            <div>
              <span className="font-semibold text-blue-900 dark:text-blue-300 block">Telefono Centralino:</span>
              <span className="text-blue-800 dark:text-blue-200">{COMMISSARIATO_INFO.telephone}</span>
            </div>
          </div>
        </div>

        {/* Setting: Dynamic vs Static ASD Name in Header with Native Switch */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-800/40 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Intestazione Dinamica ASD</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">
                Quando attivo, inserisce nell'intestazione la specifica ASD che disputa la gara in casa; disattivando utilizza sempre CYNTHIA 1920.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer shrink-0 pt-0.5">
              <input
                type="checkbox"
                checked={useDynamicAsdName}
                onChange={e => onToggleDynamicAsdName(e.target.checked)}
                aria-label="Attiva intestazione dinamica per ASD"
                className="mwg-switch"
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 flex-1">
              <input
                type="radio"
                name="asdHeader"
                checked={useDynamicAsdName}
                onChange={() => onToggleDynamicAsdName(true)}
                className="w-4 h-4 text-blue-600 border-slate-300 dark:border-slate-600"
              />
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">Dinamica (Consigliata)</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Usa il nome esatto dell'ASD di appartenenza per ciascuna gara.
                </span>
              </div>
            </label>

            <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 flex-1">
              <input
                type="radio"
                name="asdHeader"
                checked={!useDynamicAsdName}
                onChange={() => onToggleDynamicAsdName(false)}
                className="w-4 h-4 text-blue-600 border-slate-300 dark:border-slate-600"
              />
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">Fissa CYNTHIA 1920</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Usa sempre "ASSOCIAZIONE SPORTIVA DILETTANTISTICA CYNTHIA 1920".
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* ASD Clubs & Category Facility Matrix */}
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Regole Assegnazione Impianti, Referenti e Presidenti
          </h3>

          <div className="space-y-3">
            {Object.values(CLUBS).map(club => {
              const clubRules = CATEGORY_FACILITY_RULES.filter(r => r.clubId === club.id);
              return (
                <div key={club.id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900 space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: club.primaryColor }}
                      />
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">{club.name}</h4>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Presidente: <strong className="text-slate-800 dark:text-slate-200">{club.president}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Referente Gara: <strong className="text-slate-800 dark:text-slate-100">{club.contactName}</strong> · {club.contactPhone}</span>
                  </div>

                  <div className="pt-1">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Impianti Disputa Gare per Categoria:
                    </span>
                    <div className="space-y-1">
                      {clubRules.map((rule, idx) => (
                        <div key={idx} className="bg-slate-50 dark:bg-slate-800/70 p-2 rounded text-[11px] border border-slate-100 dark:border-slate-700/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{rule.category}</span>
                          <span className="text-slate-600 dark:text-slate-400 italic sm:text-right">{rule.facilityName} ({rule.facilityAddress})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-end shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
        >
          Chiudi
        </button>
      </div>
    </ModalDialog>
  );
};
