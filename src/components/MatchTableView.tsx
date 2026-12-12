import React, { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  FileCheck2,
  Mail,
  Home,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  MapPin,
  Building2,
  Edit2,
} from 'lucide-react';
import { Match } from '../types';
import { CLUBS, COMMISSARIATO_INFO } from '../config/clubsData';
import {
  generatePecForMatch,
  createMailtoLink,
} from '../utils/pecGenerator';
import { downloadMatchPecPdf } from '../utils/pdfGenerator';
import { formatCurrentSendDate, generateProtocolloNumber } from '../utils/matchMerger';
import { getMatchPriority } from '../utils/dateUtils';

interface MatchTableViewProps {
  matches: Match[];
  selectedMatchIds: string[];
  isAllSelected: boolean;
  onToggleSelectAll: () => void;
  onToggleSelect: (id: string) => void;
  onViewDetails: (match: Match) => void;
  onToggleStatus: (id: string) => void;
  onToggleIsHome: (id: string) => void;
  useDynamicAsdName: boolean;
  onChangeFacility: (match: Match) => void;
  onUpdateSentDate: (id: string, newDate: string, newProtocollo?: string) => void;
  onUpdateProtocollo: (id: string, newProtocollo: string) => void;
  onChangeStatus: (match: Match) => void;
  onChangeClub: (match: Match) => void;
  onNotify?: (message: string) => void;
  onContextMenu?: (match: Match, e: React.MouseEvent) => void;
  onHoverMatch?: (match: Match, rect: DOMRect) => void;
  onLeaveHoverMatch?: () => void;
}

export const MatchTableView: React.FC<MatchTableViewProps> = ({
  matches,
  selectedMatchIds,
  isAllSelected,
  onToggleSelectAll,
  onToggleSelect,
  onViewDetails,
  onToggleStatus,
  onToggleIsHome,
  useDynamicAsdName,
  onChangeFacility,
  onUpdateSentDate,
  onUpdateProtocollo,
  onChangeStatus,
  onChangeClub,
  onNotify,
  onContextMenu,
  onHoverMatch,
  onLeaveHoverMatch,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string, label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    onNotify?.(`${label} copiato negli appunti`);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleDownloadPdf = (match: Match, e: React.MouseEvent) => {
    e.stopPropagation();
    if (match.status !== 'inviata') {
      const now = formatCurrentSendDate();
      const prot = match.protocollo || generateProtocolloNumber();
      onUpdateSentDate(match.id, now, prot);
      downloadMatchPecPdf(
        { ...match, status: 'inviata', pecSentDate: now, protocollo: prot },
        useDynamicAsdName
      );
      onNotify?.(`PDF generato e gara contrassegnata come Inviata (Prot. ${prot})`);
    } else {
      const prot = match.protocollo || generateProtocolloNumber();
      if (!match.protocollo) {
        onUpdateProtocollo(match.id, prot);
      }
      downloadMatchPecPdf({ ...match, protocollo: prot }, useDynamicAsdName);
      onNotify?.(`Attestazione PDF scaricata (Prot. ${prot})`);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hc-border overflow-hidden">
      <div className="table-scroll-region">
        <table className="w-full border-collapse text-left text-xs min-w-[960px]">
          <thead>
            <tr className="bg-slate-50/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <th scope="col" className="w-10 px-3.5 py-3 text-center">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={onToggleSelectAll}
                  aria-label="Seleziona tutte le gare filtrate"
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 cursor-pointer align-middle"
                />
              </th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">
                Data / Ora
              </th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">
                Società &amp; Categoria
              </th>
              <th scope="col" className="px-3 py-3">
                Incontro (Casa vs Ospite)
              </th>
              <th scope="col" className="px-3 py-3">
                Impianto Sportivo
              </th>
              <th scope="col" className="px-3 py-3 whitespace-nowrap">
                Stato PEC / Prot.
              </th>
              <th scope="col" className="px-3.5 py-3 text-right whitespace-nowrap">
                Azioni Rapide
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {matches.map((match, idx) => {
              const club = CLUBS[match.clubId] || CLUBS.CYNTHIA_1920;
              const pec = generatePecForMatch(match, useDynamicAsdName);
              const priority = getMatchPriority(match.data, match.status);
              const isSelected = selectedMatchIds.includes(match.id);
              const mailtoLink = createMailtoLink(
                COMMISSARIATO_INFO.pec,
                pec.oggetto,
                pec.testoCompleto
              );

              return (
                <tr
                  key={`${match.id}_${idx}`}
                  onContextMenu={e => {
                    if (onContextMenu) {
                      e.preventDefault();
                      onContextMenu(match, e);
                    }
                  }}
                  className={`transition-colors ${
                    isSelected
                      ? 'bg-blue-50/55 dark:bg-blue-950/30 hover:bg-blue-50/80 dark:hover:bg-blue-950/45'
                      : match.status === 'inviata'
                      ? 'bg-emerald-50/15 dark:bg-emerald-950/15 hover:bg-emerald-50/35 dark:hover:bg-emerald-950/30'
                      : priority.isUpcoming
                      ? 'bg-amber-50/35 dark:bg-amber-950/20 hover:bg-amber-50/60 dark:hover:bg-amber-950/35'
                      : 'hover:bg-slate-50/85 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {/* Selection */}
                  <td className="px-3.5 density-table-cell text-center align-middle">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(match.id)}
                      aria-label={`Seleziona ${match.squadraCasa} vs ${match.squadraOspite}`}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 cursor-pointer align-middle"
                    />
                  </td>

                  {/* Date & Time */}
                  <td className="px-3 density-table-cell whitespace-nowrap align-middle tabular-nums">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{match.data}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <span>ore {match.ora}</span>
                      {priority.isUpcoming && match.status !== 'inviata' && (
                        <span
                          className="inline-flex items-center gap-0.5 font-semibold text-amber-800 dark:text-amber-300"
                          title={priority.label}
                        >
                          <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span>{priority.shortBadge}</span>
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Club & Category */}
                  <td className="px-3 density-table-cell align-middle max-w-[200px]">
                    <button
                      type="button"
                      onClick={() => onChangeClub(match)}
                      className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer text-left max-w-full group"
                      title="Clicca per variare società o presidente"
                    >
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{ backgroundColor: club.primaryColor }}
                        aria-hidden="true"
                      />
                      <span className="truncate group-hover:underline underline-offset-2">
                        {club.shortName}
                      </span>
                      <Building2 className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
                    </button>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5" title={match.category || match.campionato}>
                      {match.category || match.campionato} · Gir. {match.girone}
                    </div>
                  </td>

                  {/* Teams & Home/Away (HoverCard preview target) */}
                  <td className="px-3 density-table-cell align-middle min-w-[220px] max-w-[280px]">
                    <button
                      type="button"
                      onClick={() => onViewDetails(match)}
                      onMouseEnter={e => onHoverMatch?.(match, e.currentTarget.getBoundingClientRect())}
                      onMouseLeave={() => onLeaveHoverMatch?.()}
                      onFocus={e => onHoverMatch?.(match, e.currentTarget.getBoundingClientRect())}
                      onBlur={() => onLeaveHoverMatch?.()}
                      aria-describedby="match-hovercard-preview"
                      className="flex items-center gap-1.5 min-w-0 max-w-full text-left rounded hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      <span
                        className={`truncate ${
                          match.isHome ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-600 dark:text-slate-300'
                        }`}
                        title={match.squadraCasa}
                      >
                        {match.squadraCasa}
                      </span>
                      <span className="text-slate-400 shrink-0">vs</span>
                      <span
                        className={`truncate ${
                          !match.isHome ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-600 dark:text-slate-300'
                        }`}
                        title={match.squadraOspite}
                      >
                        {match.squadraOspite}
                      </span>
                    </button>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <button
                        type="button"
                        onClick={() => onToggleIsHome(match.id)}
                        className={`inline-flex items-center gap-1 font-semibold hover:underline underline-offset-2 cursor-pointer ${
                          match.isHome ? 'text-amber-700 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                        title="Clicca per invertire Casa / Trasferta"
                      >
                        <Home className="w-3 h-3 shrink-0" />
                        <span>{match.isHome ? 'Casa' : 'Trasferta'}</span>
                      </button>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="truncate">{match.giornata}</span>
                    </div>
                  </td>

                  {/* Venue */}
                  <td className="px-3 density-table-cell align-middle max-w-[210px]">
                    <button
                      type="button"
                      onClick={() => onChangeFacility(match)}
                      className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer max-w-full text-left group"
                      title={`${match.facilityText} — Clicca per cambiare impianto`}
                    >
                      <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0" />
                      <span className="truncate group-hover:underline underline-offset-2">
                        {match.facilityText}
                      </span>
                    </button>
                  </td>

                  {/* PEC Status & Protocol */}
                  <td className="px-3 density-table-cell whitespace-nowrap align-middle">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onToggleStatus(match.id);
                          onNotify?.(
                            match.status === 'inviata'
                              ? 'Gara riportata a Da Inviare'
                              : 'PEC contrassegnata come Inviata'
                          );
                        }}
                        className={`inline-flex items-center gap-1 h-7 px-2 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer ${
                          match.status === 'inviata'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                            : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                        }`}
                        title="Clicca per cambiare stato rapido"
                      >
                        {match.status === 'inviata' ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>Inviata</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
                            <span>Da Inviare</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onChangeStatus(match)}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer"
                        title="Modifica stato, data invio e protocollo"
                        aria-label="Modifica stato e protocollo"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {match.status === 'inviata' && match.protocollo && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-800 dark:text-emerald-300 font-mono tabular-nums">
                        <span>Prot. {match.protocollo}</span>
                        <button
                          type="button"
                          onClick={e =>
                            handleCopy(match.protocollo!, `prot_${match.id}`, 'Protocollo', e)
                          }
                          className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200 cursor-pointer"
                          title="Copia protocollo"
                          aria-label="Copia numero protocollo"
                        >
                          {copiedKey === `prot_${match.id}` ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-3.5 density-table-cell whitespace-nowrap align-middle text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onViewDetails(match)}
                        className="inline-flex items-center gap-1 h-7 px-2.5 text-[11px] font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        title="Apri anteprima completa campi PEC"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                        <span>Dettagli</span>
                      </button>

                      <button
                        type="button"
                        onClick={e => handleDownloadPdf(match, e)}
                        className="inline-flex items-center gap-1 h-7 px-2 text-[11px] font-semibold rounded-md bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
                        title="Scarica attestazione ufficiale PDF"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        <span>PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={e =>
                          handleCopy(pec.testoCompleto, `body_${match.id}`, 'Testo PEC', e)
                        }
                        className="inline-flex items-center gap-1 h-7 px-2 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Copia testo PEC completo"
                      >
                        {copiedKey === `body_${match.id}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span>{copiedKey === `body_${match.id}` ? 'Copiato' : 'Testo'}</span>
                      </button>

                      <a
                        href={mailtoLink}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                        title={`Apri nel client PEC (${COMMISSARIATO_INFO.pec})`}
                        aria-label="Apri client PEC"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
