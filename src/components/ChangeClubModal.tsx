import React, { useState, useEffect } from 'react';
import { 
  X, 
  Building2, 
  UserCheck, 
  Phone, 
  Home, 
  Car, 
  Check, 
  MapPin, 
  Layers, 
  CheckCircle2
} from 'lucide-react';
import { Match, ClubId } from '../types';
import { CLUBS } from '../config/clubsData';
import { resolveFacilityText } from '../utils/pecGenerator';
import { ModalDialog } from './ModalDialog';

interface ChangeClubModalProps {
  matches: Match[];
  allMatches?: Match[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    targetMatchIds: string[],
    newClubId: ClubId,
    newIsHome: boolean,
    updateFacility: boolean,
    applyToEntireCategory: boolean
  ) => void;
}

export const ChangeClubModal: React.FC<ChangeClubModalProps> = ({
  matches,
  allMatches = [],
  isOpen,
  onClose,
  onSave,
}) => {
  const hasMatches = Boolean(matches && matches.length > 0);
  const isSingle = matches.length === 1;
  const targetMatch = hasMatches ? matches[0] : null;

  const [selectedClubId, setSelectedClubId] = useState<ClubId>(targetMatch?.clubId || 'CYNTHIA_1920');
  const [isHome, setIsHome] = useState<boolean>(targetMatch?.isHome ?? true);
  const [updateFacility, setUpdateFacility] = useState<boolean>(true);
  const [applyToEntireCategory, setApplyToEntireCategory] = useState<boolean>(false);

  useEffect(() => {
    if (targetMatch && isOpen) {
      setSelectedClubId(targetMatch.clubId || 'CYNTHIA_1920');
      setIsHome(targetMatch.isHome);
      setUpdateFacility(true);
      setApplyToEntireCategory(false);
    }
  }, [targetMatch?.id, isOpen]);

  const selectedClub = CLUBS[selectedClubId];
  const matchCat = targetMatch ? (targetMatch.category || targetMatch.campionato) : '';
  const categoryMatchCount = matchCat
    ? allMatches.filter(m => (m.category === matchCat || m.campionato === matchCat)).length
    : 0;
  const previewFacility = resolveFacilityText(selectedClubId, matchCat);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetMatch) return;
    const ids = matches.map(m => m.id);
    onSave(ids, selectedClubId, isHome, updateFacility, isSingle && applyToEntireCategory);
    onClose();
  };

  return (
    <ModalDialog
      isOpen={isOpen && hasMatches}
      onClose={onClose}
      labelledBy="change-club-title"
      maxWidthClass="max-w-2xl"
    >
      {targetMatch && (
        <>
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between shrink-0 gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="p-2 bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-400 rounded-xl shrink-0">
                <Building2 className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 id="change-club-title" className="text-base font-bold text-slate-900 dark:text-white truncate">
                  Variazione Società, Presidente e Tipo Gara
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isSingle
                    ? 'Verifica e correggi l\'abbinamento della società, presidente e la condizione Casa / Trasferta.'
                    : `Modifica rapida per ${matches.length} gare selezionate.`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="Chiudi finestra"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-sm">
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl p-3.5 space-y-1.5">
              <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {isSingle ? 'Gara da Aggiornare' : `${matches.length} Gare Selezionate`}
              </div>
              {isSingle ? (
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                    <span>{targetMatch.squadraCasa}</span>
                    <span className="text-slate-400 dark:text-slate-500 font-normal text-xs">vs</span>
                    <span>{targetMatch.squadraOspite}</span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-2 mt-1 tabular-nums">
                    <span className="font-semibold text-blue-700 dark:text-blue-400">{targetMatch.category || targetMatch.campionato}</span>
                    <span>·</span>
                    <span>Data: <strong>{targetMatch.data}</strong> ore <strong>{targetMatch.ora}</strong></span>
                    <span>·</span>
                    <span>Girone {targetMatch.girone} ({targetMatch.giornata})</span>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  Verranno aggiornate tutte le <strong>{matches.length}</strong> gare selezionate con la società e il tipo di gara indicati di seguito.
                </div>
              )}
            </div>

            {/* 1. Casa vs Trasferta */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                1. Tipo di Gara (Condizione Campo)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsHome(true)}
                  className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                    isHome
                      ? 'border-amber-400 bg-amber-50/80 dark:bg-amber-950/35 ring-2 ring-amber-300 dark:ring-amber-600/60 text-amber-950 dark:text-amber-100 shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className={`p-2 rounded-lg mt-0.5 ${isHome ? 'bg-amber-200 dark:bg-amber-900/70 text-amber-900 dark:text-amber-200' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                    <Home className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs uppercase tracking-wide">Gara in Casa</span>
                      {isHome && <Check className="w-4 h-4 text-amber-700 dark:text-amber-400" />}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                      Disputata presso il nostro impianto. <strong>Richiede l'invio della PEC</strong> di Forza Pubblica (art. 62 NOIF).
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsHome(false)}
                  className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                    !isHome
                      ? 'border-blue-400 bg-blue-50/80 dark:bg-blue-950/35 ring-2 ring-blue-300 dark:ring-blue-600/60 text-blue-950 dark:text-blue-100 shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className={`p-2 rounded-lg mt-0.5 ${!isHome ? 'bg-blue-200 dark:bg-blue-900/70 text-blue-900 dark:text-blue-200' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                    <Car className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs uppercase tracking-wide">Gara in Trasferta</span>
                      {!isHome && <Check className="w-4 h-4 text-blue-700 dark:text-blue-400" />}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                      Disputata fuori casa. <strong>Non richiede</strong> richiesta di Forza Pubblica né PEC da parte nostra.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Società e Presidente */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
                  2. Società Gestore e Relativo Presidente
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Il presidente e il contatto vengono aggiornati in automatico
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(Object.keys(CLUBS) as ClubId[]).map(clubId => {
                  const c = CLUBS[clubId];
                  const isSelected = selectedClubId === clubId;

                  let categoriesHint = '';
                  if (clubId === 'CYNTHIA_1920') {
                    categoriesHint = 'Under 19 Prov., Under 18 Reg., Promozione';
                  } else if (clubId === 'ACADEMY_CYNTHIA') {
                    categoriesHint = 'Under 17, 16, 15, 14 Reg., 3ª Cat., C5 Femm.';
                  } else if (clubId === 'PGS_DON_BOSCO') {
                    categoriesHint = '2ª Categoria, Serie C2 C5, Serie D C5 PGS';
                  } else if (clubId === 'ALBACYNTHIA') {
                    categoriesHint = 'Under 14 Provinciali';
                  }

                  return (
                    <button
                      type="button"
                      key={clubId}
                      onClick={() => setSelectedClubId(clubId)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/35 ring-2 ring-blue-500/20 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/60 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs"
                            style={{ backgroundColor: c.primaryColor }}
                          />
                          <span className="text-xs font-bold text-slate-900 dark:text-white tracking-tight truncate">
                            {c.name}
                          </span>
                        </div>
                        {isSelected ? (
                          <span className="p-0.5 bg-blue-600 text-white rounded-full shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
                        )}
                      </div>

                      <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-950/50 rounded-lg p-2 border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                          <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>Presidente: <strong>{c.president}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>Referente: {c.contactName} ({c.contactPhone})</span>
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 italic pt-0.5">
                          {categoriesHint}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active President Live Preview */}
            <div className="bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <span className="p-1.5 bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300 rounded-lg shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div>
                  <span className="font-semibold text-emerald-950 dark:text-emerald-100">Chiusura PEC Attestata:</span>
                  <span className="ml-1 text-emerald-900 dark:text-emerald-200">
                    "IL PRESIDENTE <strong>{selectedClub.president}</strong>"
                  </span>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Società firmataria: {selectedClub.name}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Impianto Sportivo */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-start justify-between gap-3 cursor-pointer">
                <div className="text-xs text-slate-700 dark:text-slate-300 flex-1">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Aggiorna automaticamente l'impianto sportivo predefinito
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    Imposta l'impianto di gioco ufficiale assegnato alla categoria per <strong>{selectedClub.name}</strong>.
                  </p>
                  {updateFacility && (
                    <div className="mt-2 flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 p-2 rounded-lg border border-slate-200 dark:border-slate-700 font-mono">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <span>{previewFacility}</span>
                    </div>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={updateFacility}
                  onChange={e => setUpdateFacility(e.target.checked)}
                  className="mwg-switch mt-0.5"
                />
              </label>
            </div>

            {/* 4. Applicazione di Massa a Tutta la Categoria */}
            {isSingle && categoryMatchCount > 1 && (
              <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3.5">
                <label className="flex items-start justify-between gap-3 cursor-pointer">
                  <div className="text-xs text-amber-950 dark:text-amber-100 flex-1">
                    <span className="font-bold flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                      <span>
                        Applica a TUTTE le {categoryMatchCount} gare del campionato "{matchCat}"
                      </span>
                    </span>
                    <p className="text-[11px] text-amber-800 dark:text-amber-200/90 mt-0.5 leading-snug">
                      Attiva per assegnare l'intero girone/categoria a <strong>{selectedClub.name}</strong> con presidente <strong>{selectedClub.president}</strong> in un solo clic.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    data-tone="amber"
                    checked={applyToEntireCategory}
                    onChange={e => setApplyToEntireCategory(e.target.checked)}
                    className="mwg-switch mt-0.5"
                  />
                </label>
              </div>
            )}
          </form>

          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between shrink-0 gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              Annulla
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              className="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              <span>
                {isSingle
                  ? (applyToEntireCategory ? `Salva per Tutte le ${categoryMatchCount} Gare` : 'Salva Modifiche Gara')
                  : `Salva Modifiche (${matches.length} Gare)`}
              </span>
            </button>
          </div>
        </>
      )}
    </ModalDialog>
  );
};
