import React, { useState, useEffect } from 'react';
import { X, MapPin, Check, Building2, Edit3 } from 'lucide-react';
import { Match } from '../types';
import { STANDARD_FACILITIES, FacilityPreset } from '../config/clubsData';
import { ModalDialog } from './ModalDialog';

interface FacilityChangeModalProps {
  isOpen: boolean;
  match: Match | null;
  onClose: () => void;
  onUpdateFacility: (matchId: string, newFacilityText: string, applyToEntireCategory: boolean) => void;
}

export const FacilityChangeModal: React.FC<FacilityChangeModalProps> = ({
  isOpen,
  match,
  onClose,
  onUpdateFacility,
}) => {
  const [selectedText, setSelectedText] = useState<string>(match?.facilityText || '');
  const [applyToEntireCategory, setApplyToEntireCategory] = useState<boolean>(false);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [touched, setTouched] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && match) {
      setSelectedText(match.facilityText);
      setApplyToEntireCategory(false);
      setIsCustomMode(false);
      setTouched(false);
    }
  }, [isOpen, match]);

  const handleSelectPreset = (preset: FacilityPreset) => {
    setSelectedText(preset.text);
    setIsCustomMode(false);
    setTouched(false);
  };

  const isTextValid = selectedText.trim().length >= 5;

  const handleConfirm = () => {
    if (!match) return;
    setTouched(true);
    if (!isTextValid) return;
    onUpdateFacility(match.id, selectedText.trim(), applyToEntireCategory);
    onClose();
  };

  return (
    <ModalDialog
      isOpen={isOpen && Boolean(match)}
      onClose={onClose}
      labelledBy="facility-modal-title"
      maxWidthClass="max-w-xl"
    >
      {match && (
        <>
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h2 id="facility-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                  Variazione Veloce Campo di Gioco
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {match.squadraCasa} vs {match.squadraOspite} · {match.category}
                </p>
              </div>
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
          <div className="p-6 space-y-4 overflow-y-auto">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Seleziona con un click uno degli impianti sportivi ufficiali di Genzano di Roma oppure modifica il testo personalizzato per questa gara:
            </p>

            {/* Presets List */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Impianti Sportivi Predefiniti:
              </span>

              <div className="grid grid-cols-1 gap-2">
                {STANDARD_FACILITIES.map(preset => {
                  const isSelected = selectedText.trim() === preset.text.trim();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/35 ring-1 ring-amber-500'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <Building2 className={`w-4 h-4 shrink-0 ${isSelected ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`} />
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{preset.name}</span>
                          {preset.recommendedFor && (
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                              · {preset.recommendedFor}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 pl-6 leading-tight">
                          {preset.address}
                        </p>
                      </div>

                      <div className="shrink-0 mt-0.5">
                        {isSelected ? (
                          <div className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Text Editor Section */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="facility-custom-textarea" className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>Testo Integrale nel Corpo PEC:</span>
                </label>
                {!isCustomMode ? (
                  <button
                    type="button"
                    onClick={() => setIsCustomMode(true)}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium cursor-pointer"
                  >
                    Personalizza Testo
                  </button>
                ) : (
                  <span className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                    Modalità personalizzata attiva
                  </span>
                )}
              </div>

              <textarea
                id="facility-custom-textarea"
                required
                minLength={5}
                value={selectedText}
                onChange={e => {
                  setSelectedText(e.target.value);
                  setIsCustomMode(true);
                }}
                onBlur={() => setTouched(true)}
                aria-invalid={touched && !isTextValid ? 'true' : undefined}
                rows={3}
                className="mwg-input field-auto-size w-full min-h-[76px] max-h-[180px] p-2.5 text-xs font-sans bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white dark:focus:bg-slate-900 resize-y leading-relaxed"
              />
              {touched && !isTextValid && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                  Inserisci una descrizione valida per l'impianto sportivo (almeno 5 caratteri).
                </p>
              )}
            </div>

            {/* Option: Apply to Entire Category (Native Switch) */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <input
                type="checkbox"
                id="applyCategory"
                data-tone="amber"
                checked={applyToEntireCategory}
                onChange={e => setApplyToEntireCategory(e.target.checked)}
                className="mwg-switch"
              />
              <label htmlFor="applyCategory" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                <strong>Applica a tutte le gare casalinghe</strong> di <em>{match.category}</em> ({match.squadraCasa})
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Annulla
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 text-white hover:bg-amber-700 shadow-xs transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Conferma Variazione Campo</span>
            </button>
          </div>
        </>
      )}
    </ModalDialog>
  );
};
