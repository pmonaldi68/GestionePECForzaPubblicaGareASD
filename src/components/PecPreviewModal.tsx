import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Download, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle,
  Building2, 
  UserCheck, 
  Phone, 
  FileText, 
  MapPin, 
  CalendarCheck, 
  FileCheck2, 
  Edit3, 
  Clock 
} from 'lucide-react';
import { Match } from '../types';
import { CLUBS, COMMISSARIATO_INFO } from '../config/clubsData';
import { 
  generatePecForMatch, 
  formatSeparatedFieldsTxt, 
  downloadTextFile, 
  createMailtoLink,
  resolveMatchCategory 
} from '../utils/pecGenerator';
import { downloadMatchPecPdf } from '../utils/pdfGenerator';
import { formatCurrentSendDate, generateProtocolloNumber } from '../utils/matchMerger';
import { getMatchPriority } from '../utils/dateUtils';

interface PecPreviewModalProps {
  match: Match | null;
  onClose: () => void;
  onToggleStatus: (matchId: string) => void;
  useDynamicAsdName: boolean;
  onChangeFacility?: () => void;
  onUpdateSentDate?: (matchId: string, newDate: string, newProtocollo?: string) => void;
  onChangeStatus?: () => void;
  onChangeClub?: () => void;
}

export const PecPreviewModal: React.FC<PecPreviewModalProps> = ({
  match,
  onClose,
  onToggleStatus,
  useDynamicAsdName,
  onChangeFacility,
  onUpdateSentDate,
  onChangeStatus,
  onChangeClub,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isEditingDate, setIsEditingDate] = useState<boolean>(false);
  const [customDate, setCustomDate] = useState<string>('');
  const [customProtocollo, setCustomProtocollo] = useState<string>('');

  if (!match) return null;

  const club = CLUBS[match.clubId] || CLUBS.CYNTHIA_1920;
  const pec = generatePecForMatch(match, useDynamicAsdName);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadTxt = () => {
    const content = formatSeparatedFieldsTxt(match, pec);
    const safeCategory = resolveMatchCategory(match)
      .replace(/[^a-zA-Z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '') || 'GARA';
    const safeDate = match.data.replace(/[^0-9]/g, '-');
    const safeHome = match.squadraCasa.replace(/[^a-zA-Z0-9]/g, '_');
    const safeAway = match.squadraOspite.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `Attestazione_PEC_${safeCategory}_${safeDate}_${safeHome}_vs_${safeAway}.txt`;
    downloadTextFile(filename, content);
  };

  const handleDownloadPdf = () => {
    const prot = match.protocollo || generateProtocolloNumber();
    // If not yet sent, set current timestamp and protocollo
    if (match.status !== 'inviata') {
      const now = formatCurrentSendDate();
      if (onUpdateSentDate) {
        onUpdateSentDate(match.id, now, prot);
      }
      downloadMatchPecPdf({ ...match, status: 'inviata', pecSentDate: now, protocollo: prot }, useDynamicAsdName);
    } else {
      if (!match.protocollo && onUpdateSentDate) {
        onUpdateSentDate(match.id, match.pecSentDate || formatCurrentSendDate(), prot);
      }
      downloadMatchPecPdf({ ...match, protocollo: prot }, useDynamicAsdName);
    }
  };

  const handleSaveCustomDate = (e: React.FormEvent) => {
    e.preventDefault();
    const dateToSave = customDate.trim() || formatCurrentSendDate();
    const protToSave = customProtocollo.trim() || match.protocollo || generateProtocolloNumber();
    if (onUpdateSentDate) {
      onUpdateSentDate(match.id, dateToSave, protToSave);
    }
    setIsEditingDate(false);
  };

  const handleSetDateToNow = () => {
    const now = formatCurrentSendDate();
    const prot = generateProtocolloNumber();
    setCustomDate(now);
    setCustomProtocollo(prot);
    if (onUpdateSentDate) {
      onUpdateSentDate(match.id, now, prot);
    }
    setIsEditingDate(false);
  };

  const mailtoLink = createMailtoLink(
    COMMISSARIATO_INFO.pec,
    pec.oggetto,
    pec.testoCompleto
  );

  const priority = getMatchPriority(match.data, match.status);

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pec-preview-modal-title"
        className="modal-panel bg-white rounded-2xl max-w-3xl w-full my-8 shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0 gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: club.primaryColor }}
              />
              <h2 id="pec-preview-modal-title" className="text-base font-bold text-slate-900 truncate">
                Anteprima Campi PEC - Richiesta Forza Pubblica
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {match.squadraCasa} vs {match.squadraOspite} · {match.data} ore {match.ora}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
            {/* Priority Indicator */}
            {priority.isUpcoming && (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg border whitespace-nowrap shrink-0 ${priority.colorClasses.badge}`}
                title={`Partita programmata ${priority.daysDiff === 0 ? 'OGGI' : priority.daysDiff === 1 ? 'DOMANI' : `tra ${priority.daysDiff} giorni`}: inviare PEC tempestivamente.`}
              >
                <AlertTriangle className={`w-3.5 h-3.5 ${priority.colorClasses.icon} shrink-0`} />
                <span>{match.status === 'inviata' ? `Gara ${priority.shortBadge}` : priority.label}</span>
              </div>
            )}

            <button
              onClick={() => onToggleStatus(match.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                match.status === 'inviata'
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
              }`}
            >
              {match.status === 'inviata' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Stato: Inviata</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Stato: Da Inviare</span>
                </>
              )}
            </button>

            {onChangeClub && (
              <button
                type="button"
                onClick={onChangeClub}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-900 transition-colors cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
                title="Varia società, presidente e tipo di gara"
              >
                <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>Varia Società / Pres.</span>
              </button>
            )}

            {onChangeStatus && (
              <button
                type="button"
                onClick={onChangeStatus}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
                title="Procedura per variare lo stato, data invio e protocollo"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                <span>Varia Stato</span>
              </button>
            )}

            <button
              onClick={onClose}
              aria-label="Chiudi finestra"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content: Separated Fields */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm">
          {/* Destinatario Info & Legal Certification Banner */}
          <div className="bg-emerald-50/70 rounded-xl p-4 border border-emerald-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                  Destinatario Ufficiale & Certificazione PEC
                </span>
              </div>
              <p className="text-xs text-emerald-950 mt-1">
                La presente comunicazione è da inoltrare (o risulta inviata) alla PEC istituzionale:
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-mono font-bold text-xs text-blue-800 bg-white px-2 py-0.5 rounded border border-blue-200">
                  {COMMISSARIATO_INFO.pec}
                </span>
                <span className="text-xs text-emerald-800">
                  ({COMMISSARIATO_INFO.name})
                </span>
              </div>

              {/* Saved Send Date & Protocollo Info */}
              <div className="mt-2.5 text-xs flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-700">Data e Ora Invio:</span>
                  <span className="font-mono font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {match.pecSentDate || (match.status === 'inviata' ? 'Data odierna' : 'Non ancora inviata')}
                  </span>
                </div>

                <span className="text-emerald-300">·</span>

                <div className="flex items-center gap-1 font-mono">
                  <span className="font-sans font-semibold text-slate-700">Protocollo:</span>
                  <span className="font-bold text-emerald-950 bg-white px-2 py-0.5 rounded border border-emerald-300 tracking-wider">
                    {match.protocollo || (match.status === 'inviata' ? 'In assegnazione' : 'Non ancora generato')}
                  </span>
                  {match.protocollo && (
                    <button
                      onClick={() => handleCopy(match.protocollo!, 'protocollo_modal')}
                      className="text-emerald-700 hover:text-emerald-950 p-0.5 rounded cursor-pointer"
                      title="Copia protocollo"
                    >
                      {copiedKey === 'protocollo_modal' ? (
                        <Check className="w-3 h-3 text-emerald-700" />
                      ) : (
                        <Copy className="w-3 h-3 text-emerald-600" />
                      )}
                    </button>
                  )}
                </div>

                {!isEditingDate ? (
                  <button
                    onClick={() => {
                      setCustomDate(match.pecSentDate || formatCurrentSendDate());
                      setCustomProtocollo(match.protocollo || generateProtocolloNumber());
                      setIsEditingDate(true);
                    }}
                    className="text-[11px] font-semibold text-blue-700 hover:text-blue-900 underline ml-1 inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Modifica data / protocollo</span>
                  </button>
                ) : (
                  <form onSubmit={handleSaveCustomDate} className="inline-flex flex-wrap items-center gap-1 ml-1">
                    <input
                      type="text"
                      value={customDate}
                      onChange={e => setCustomDate(e.target.value)}
                      placeholder="GG/MM/AAAA alle OO:MM"
                      title="Data e ora invio"
                      className="bg-white border border-slate-300 text-slate-800 px-2 py-0.5 rounded text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={customProtocollo}
                      onChange={e => setCustomProtocollo(e.target.value)}
                      placeholder="Prot: AAAAMMGGHHMMSS"
                      title="Numero protocollo"
                      className="bg-white border border-slate-300 text-slate-800 px-2 py-0.5 rounded text-xs font-mono w-36"
                    />
                    <button
                      type="submit"
                      className="bg-emerald-600 text-white px-2 py-0.5 rounded text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                    >
                      Salva
                    </button>
                    <button
                      type="button"
                      onClick={handleSetDateToNow}
                      className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded text-xs font-semibold hover:bg-slate-300 cursor-pointer"
                      title="Imposta data e protocollo correnti"
                    >
                      Ora
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 shrink-0">
              <button
                onClick={() => handleCopy(COMMISSARIATO_INFO.pec, 'dest')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                {copiedKey === 'dest' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'dest' ? 'Copiato' : 'Copia PEC Destinatario'}</span>
              </button>

              <button
                onClick={handleDownloadPdf}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-red-600 text-white hover:bg-red-700 shadow-xs transition-colors"
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Scarica Ricevuta PDF</span>
              </button>
            </div>
          </div>

          {/* 1. OGGETTO MAIL */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100/70 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                1. Oggetto Mail (Tutto in Maiuscolo)
              </span>
              <button
                onClick={() => handleCopy(pec.oggetto, 'oggetto')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                {copiedKey === 'oggetto' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'oggetto' ? 'Copiato' : 'Copia'}</span>
              </button>
            </div>
            <div className="p-4 bg-slate-50 font-mono text-xs text-slate-900 whitespace-pre-wrap select-all leading-relaxed">
              {pec.oggetto}
            </div>
          </div>

          {/* 2. INTESTAZIONE MAIL */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100/70 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                2. Intestazione Mail
              </span>
              <button
                onClick={() => handleCopy(pec.intestazione, 'intestazione')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                {copiedKey === 'intestazione' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'intestazione' ? 'Copiato' : 'Copia'}</span>
              </button>
            </div>
            <div className="p-4 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
              {pec.intestazione}
            </div>
          </div>

          {/* 3. CORPO MAIL (Dettagli Gara) */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100/70 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                3. Corpo Mail (Dettagli Gara)
              </span>
              <button
                onClick={() => handleCopy(pec.corpo, 'corpo')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                {copiedKey === 'corpo' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'corpo' ? 'Copiato' : 'Copia'}</span>
              </button>
            </div>
            <div className="p-4 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50">
              {pec.corpo}
            </div>
          </div>

          {/* 4. IMPIANTO SPORTIVO */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100/70 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  4. Dettagli Impianto Sportivo
                </span>
                {onChangeFacility && (
                  <button
                    onClick={onChangeFacility}
                    className="text-[10px] font-semibold text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 px-1.5 py-0.5 rounded border border-amber-200 transition-colors"
                  >
                    Varia Campo
                  </button>
                )}
              </div>
              <button
                onClick={() => handleCopy(pec.impianto, 'impianto')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                {copiedKey === 'impianto' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'impianto' ? 'Copiato' : 'Copia'}</span>
              </button>
            </div>
            <div className="p-4 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
              {pec.impianto}
            </div>
          </div>

          {/* 5. CONTATTI REFERENTE */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100/70 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                5. Contatti per Informazioni
              </span>
              <button
                onClick={() => handleCopy(pec.contatto, 'contatto')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                {copiedKey === 'contatto' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'contatto' ? 'Copiato' : 'Copia'}</span>
              </button>
            </div>
            <div className="p-4 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50">
              {pec.contatto}
            </div>
          </div>

          {/* 6. CHIUSURA E FIRMA PRESIDENTE */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100/70 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  6. Saluti Finali e Firma del Presidente
                </span>
                {onChangeClub && (
                  <button
                    onClick={onChangeClub}
                    className="text-[10px] font-semibold text-indigo-800 hover:text-indigo-950 bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.5 rounded border border-indigo-200 transition-colors cursor-pointer"
                  >
                    Varia Presidente / Società
                  </button>
                )}
              </div>
              <button
                onClick={() => handleCopy(pec.chiusuraFirma, 'firma')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                {copiedKey === 'firma' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'firma' ? 'Copiato' : 'Copia'}</span>
              </button>
            </div>
            <div className="p-4 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
              {pec.chiusuraFirma}
            </div>
          </div>

          {/* 7. TESTO INTEGRALE COMPLETO */}
          <div className="border-2 border-blue-200 rounded-xl overflow-hidden bg-white">
            <div className="bg-blue-50 px-4 py-2 border-b border-blue-200 flex items-center justify-between">
              <span className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-700" />
                <span>Testo Integrale PEC Pronto per Invio</span>
              </span>
              <button
                onClick={() => handleCopy(pec.testoCompleto, 'completo')}
                className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs"
              >
                {copiedKey === 'completo' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'completo' ? 'Copiato!' : 'Copia Testo Intero'}</span>
              </button>
            </div>
            <div className="p-4 text-xs font-sans text-slate-800 whitespace-pre-wrap leading-relaxed bg-white">
              {pec.testoCompleto}
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-red-600 text-white hover:bg-red-700 shadow-xs transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Scarica PDF Attestazione</span>
            </button>

            <button
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 shadow-xs transition-colors"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Salva File .TXT</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={mailtoLink}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-xs transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Invia con Client PEC</span>
            </a>

            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Chiudi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
