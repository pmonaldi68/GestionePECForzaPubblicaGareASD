import React, { useState, useEffect } from 'react';
import { Match } from '../types';
import { CLUBS } from '../config/clubsData';
import { 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  X, 
  Calendar, 
  Hash, 
  FileText, 
  Save, 
  RotateCcw, 
  ShieldCheck, 
  Sparkles,
  AlertTriangle,
  Ban
} from 'lucide-react';
import { formatCurrentSendDate, generateProtocolloNumber } from '../utils/matchMerger';
import { recordMatchStatusChange } from '../utils/statusRegistry';
import { ModalDialog } from './ModalDialog';

interface ChangeStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  matches: Match[];
  onSaveStatus: (updatedMatches: Match[]) => void;
  useDynamicAsdName: boolean;
}

export const ChangeStatusModal: React.FC<ChangeStatusModalProps> = ({
  isOpen,
  onClose,
  matches,
  onSaveStatus,
}) => {
  const hasMatches = Boolean(matches && matches.length > 0);
  const isBulk = matches.length > 1;
  const primaryMatch = hasMatches ? matches[0] : null;
  const allSameStatus = primaryMatch ? matches.every(m => m.status === primaryMatch.status) : false;

  const [selectedStatus, setSelectedStatus] = useState<'da_inviare' | 'inviata' | 'annullata'>(
    primaryMatch ? (allSameStatus ? primaryMatch.status : 'inviata') : 'inviata'
  );
  const [sendDate, setSendDate] = useState<string>(
    primaryMatch?.pecSentDate || formatCurrentSendDate()
  );
  const [protocollo, setProtocollo] = useState<string>(
    primaryMatch?.protocollo || generateProtocolloNumber()
  );
  const [notes, setNotes] = useState<string>(primaryMatch?.notes || '');
  const [isSuccessFeedback, setIsSuccessFeedback] = useState<boolean>(false);
  const [formTouched, setFormTouched] = useState<boolean>(false);

  useEffect(() => {
    if (primaryMatch && isOpen) {
      setSelectedStatus(allSameStatus ? primaryMatch.status : 'inviata');
      setSendDate(primaryMatch.pecSentDate || formatCurrentSendDate());
      setProtocollo(primaryMatch.protocollo || generateProtocolloNumber());
      setNotes(primaryMatch.notes || '');
      setIsSuccessFeedback(false);
      setFormTouched(false);
    }
  }, [primaryMatch?.id, isOpen, allSameStatus]);

  const isDateValid = selectedStatus !== 'inviata' || sendDate.trim().length >= 6;
  const isProtValid = selectedStatus !== 'inviata' || protocollo.trim().length >= 4;

  const handleSetDateNow = () => {
    setSendDate(formatCurrentSendDate());
  };

  const handleRegenerateProtocollo = () => {
    setProtocollo(generateProtocolloNumber());
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!primaryMatch) return;
    setFormTouched(true);
    if (!isDateValid || !isProtValid) return;

    const now = new Date();
    let offsetSec = 0;

    const updatedMatches: Match[] = matches.map((m) => {
      let finalDate = sendDate.trim();
      let finalProt = protocollo.trim();

      if (selectedStatus === 'inviata') {
        if (!finalDate) {
          finalDate = formatCurrentSendDate();
        }
        if (isBulk && (!finalProt || finalProt === primaryMatch.protocollo)) {
          finalProt = generateProtocolloNumber(now, offsetSec++);
        } else if (!finalProt) {
          finalProt = generateProtocolloNumber();
        }
      } else {
        finalDate = undefined as any;
        finalProt = undefined as any;
      }

      const updated: Match = {
        ...m,
        status: selectedStatus,
        pecSentDate: finalDate,
        protocollo: finalProt,
        notes: notes.trim() ? notes.trim() : m.notes,
      };

      recordMatchStatusChange(updated, selectedStatus, finalDate, finalProt, notes.trim());
      return updated;
    });

    setIsSuccessFeedback(true);
    setTimeout(() => {
      onSaveStatus(updatedMatches);
      onClose();
    }, 350);
  };

  return (
    <ModalDialog
      isOpen={isOpen && hasMatches}
      onClose={onClose}
      labelledBy="change-status-title"
      maxWidthClass="max-w-xl"
    >
      {primaryMatch && (
        <>
          <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between shrink-0 gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 id="change-status-title" className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {isBulk ? `Variazione Stato di Gruppo (${matches.length} gare)` : 'Variazione Stato PEC e Protocollo'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Procedura guidata di aggiornamento e memorizzazione permanente dello stato
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
              aria-label="Chiudi"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} noValidate className="p-6 overflow-y-auto space-y-5 flex-1 text-sm">
            {!isBulk ? (
              <div className="bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl p-3.5 text-xs text-slate-700 dark:text-slate-300">
                <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                  <span className="font-bold text-slate-900 dark:text-white text-sm">
                    {primaryMatch.squadraCasa} vs {primaryMatch.squadraOspite}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                    {primaryMatch.category || primaryMatch.campionato}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap text-slate-600 dark:text-slate-400 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {primaryMatch.data} alle ore {primaryMatch.ora}
                  </span>
                  <span>·</span>
                  <span>
                    Stato attuale:{' '}
                    <strong className={primaryMatch.status === 'inviata' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}>
                      {primaryMatch.status === 'inviata' ? `Inviata (${primaryMatch.pecSentDate || 'Data registrata'})` : 'Da Inviare'}
                    </strong>
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800 rounded-xl p-3.5 text-xs text-blue-950 dark:text-blue-100">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <Sparkles className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span>Stai modificando {matches.length} gare contemporaneamente</span>
                </div>
                <p className="text-blue-900/90 dark:text-blue-200/90 leading-relaxed">
                  Lo stato selezionato verrà applicato a tutte le gare scelte, garantendo che non vengano sovrascritte o reimpostate come 'da inviare' alle prossime aperture dell'app.
                </p>
              </div>
            )}

            <div className="space-y-2.5">
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Seleziona Nuovo Stato Gara
              </span>

              <label
                className={`block p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedStatus === 'inviata'
                    ? 'border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/30 ring-1 ring-emerald-500 shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="match_status"
                    value="inviata"
                    checked={selectedStatus === 'inviata'}
                    onChange={() => setSelectedStatus('inviata')}
                    className="mt-1 w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="font-bold text-slate-900 dark:text-white">PEC Inviata (Notifica Conclusa)</span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
                        Consigliato
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Registra la comunicazione PEC come regolarmente inviata al Commissariato di Polizia. La gara viene salvata permanentemente con data di invio e numero di protocollo.
                    </p>
                  </div>
                </div>
              </label>

              <label
                className={`block p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedStatus === 'da_inviare'
                    ? 'border-rose-500 bg-rose-50/30 dark:bg-rose-950/30 ring-1 ring-rose-500 shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="match_status"
                    value="da_inviare"
                    checked={selectedStatus === 'da_inviare'}
                    onChange={() => setSelectedStatus('da_inviare')}
                    className="mt-1 w-4 h-4 text-rose-600 focus:ring-rose-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      <span className="font-bold text-slate-900 dark:text-white">Da Inviare (In Attesa di Invio)</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Reimposta la gara come ancora da inoltrare. Verrà proposta nell'elenco operativo delle PEC da inviare all'apertura dell'applicazione.
                    </p>
                  </div>
                </div>
              </label>

              <label
                className={`block p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedStatus === 'annullata'
                    ? 'border-slate-600 dark:border-slate-400 bg-slate-50 dark:bg-slate-800/70 ring-1 ring-slate-600 dark:ring-slate-400 shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="match_status"
                    value="annullata"
                    checked={selectedStatus === 'annullata'}
                    onChange={() => setSelectedStatus('annullata')}
                    className="mt-1 w-4 h-4 text-slate-600 focus:ring-slate-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Ban className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      <span className="font-bold text-slate-900 dark:text-white">Gara Annullata / Forza Pubblica Non Necessaria</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      Per gare rinviate d'ufficio, disputate a porte chiuse o per le quali non è necessaria la richiesta delle forze dell'ordine.
                    </p>
                  </div>
                </div>
              </label>
            </div>

            {selectedStatus === 'inviata' && (
              <div className="bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-950 dark:text-emerald-200 uppercase tracking-wide">
                  <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>Estremi di Invio e Protocollo Ufficiale</span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="change-status-date" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Data e Ora Effettiva Invio PEC
                    </label>
                    <button
                      type="button"
                      onClick={handleSetDateNow}
                      className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 bg-emerald-100 dark:bg-emerald-900/60 hover:bg-emerald-200 dark:hover:bg-emerald-900 px-2 py-0.5 rounded transition-colors cursor-pointer"
                    >
                      Imposta su adesso
                    </button>
                  </div>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="change-status-date"
                      type="text"
                      required
                      minLength={6}
                      value={sendDate}
                      onChange={e => setSendDate(e.target.value)}
                      onBlur={() => setFormTouched(true)}
                      aria-invalid={formTouched && !isDateValid ? 'true' : undefined}
                      placeholder="Es. 18/10/2026 alle 15:30"
                      className="mwg-input w-full pl-9 pr-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  {formTouched && !isDateValid && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                      Inserisci una data e ora valide (almeno 6 caratteri).
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Questa data comparirà nell'attestazione ufficiale per la forza pubblica.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="change-status-prot" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Numero di Protocollo Assegnato (AAAAMMGGHHMMSS)
                    </label>
                    <button
                      type="button"
                      onClick={handleRegenerateProtocollo}
                      className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 hover:text-blue-900 bg-blue-100 dark:bg-blue-900/60 hover:bg-blue-200 dark:hover:bg-blue-900 px-2 py-0.5 rounded transition-colors cursor-pointer"
                    >
                      Genera Nuovo
                    </button>
                  </div>
                  <div className="relative">
                    <Hash className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="change-status-prot"
                      type="text"
                      required
                      minLength={4}
                      value={protocollo}
                      onChange={e => setProtocollo(e.target.value)}
                      onBlur={() => setFormTouched(true)}
                      aria-invalid={formTouched && !isProtValid ? 'true' : undefined}
                      placeholder="Es. 20261018153022"
                      className="mwg-input w-full pl-9 pr-3 py-2 text-xs font-mono font-semibold border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  {formTouched && !isProtValid && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                      Inserisci un numero di protocollo valido (almeno 4 caratteri).
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {isBulk 
                      ? 'In caso di modifica multipla, ciascuna gara riceverà un numero di protocollo progressivo unico ordinato nel tempo.'
                      : 'Il protocollo viene integrato nell\'attestazione PDF e nel relativo codice QR di verifica.'}
                  </p>
                </div>

                <div>
                  <label htmlFor="change-status-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Note Aggiuntive / Ricevuta Accettazione (Facoltativo)
                  </label>
                  <input
                    id="change-status-notes"
                    type="text"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Es. Ricevuta n. 987654321 / Trasmessa via Aruba PEC"
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            )}

            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong className="text-slate-800 dark:text-white block mb-0.5">Garanzia di persistenza:</strong>
              La variazione viene registrata sia nella sessione locale sia nel registro permanente delle notifiche. Se il foglio Google Sheet viene sincronizzato nuovamente, lo stato <strong>Inviata</strong> verrà preservato e la gara non tornerà 'da inviare'.
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Annulla
              </button>
              <button
                type="submit"
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white rounded-lg shadow-sm transition-all cursor-pointer ${
                  isSuccessFeedback
                    ? 'bg-emerald-700 scale-98'
                    : selectedStatus === 'inviata'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : selectedStatus === 'annullata'
                    ? 'bg-slate-700 hover:bg-slate-800'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSuccessFeedback ? 'Stato Salvato!' : 'Salva e Conferma Stato'}</span>
              </button>
            </div>
          </form>
        </>
      )}
    </ModalDialog>
  );
};
