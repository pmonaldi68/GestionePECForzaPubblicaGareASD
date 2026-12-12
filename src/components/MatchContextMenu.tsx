import React, { useEffect, useRef } from 'react';
import {
  Eye,
  CheckCircle2,
  FileCheck2,
  Copy,
  MapPin,
  Building2,
  ShieldCheck,
  Home,
  Download,
  Mail,
} from 'lucide-react';
import { Match } from '../types';
import { CLUBS, COMMISSARIATO_INFO } from '../config/clubsData';
import {
  generatePecForMatch,
  formatSeparatedFieldsTxt,
  downloadTextFile,
  createMailtoLink,
  resolveMatchCategory,
} from '../utils/pecGenerator';
import { downloadMatchPecPdf } from '../utils/pdfGenerator';
import { formatCurrentSendDate, generateProtocolloNumber } from '../utils/matchMerger';

export interface ContextMenuState {
  match: Match;
  x: number;
  y: number;
}

interface MatchContextMenuProps {
  state: ContextMenuState | null;
  onClose: () => void;
  useDynamicAsdName: boolean;
  onViewDetails: (match: Match) => void;
  onToggleStatus: (matchId: string) => void;
  onToggleIsHome: (matchId: string) => void;
  onChangeFacility: (match: Match) => void;
  onChangeStatus: (match: Match) => void;
  onChangeClub: (match: Match) => void;
  onUpdateSentDate: (matchId: string, newDate: string, newProtocollo?: string) => void;
  onUpdateProtocollo: (matchId: string, newProtocollo: string) => void;
  onNotify: (message: string) => void;
}

/**
 * Right-click top-layer context menu using native popover="auto"
 * (GoogleChrome/modern-web-guidance: context-menu)
 */
export const MatchContextMenu: React.FC<MatchContextMenuProps> = ({
  state,
  onClose,
  useDynamicAsdName,
  onViewDetails,
  onToggleStatus,
  onToggleIsHome,
  onChangeFacility,
  onChangeStatus,
  onChangeClub,
  onUpdateSentDate,
  onUpdateProtocollo,
  onNotify,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = menuRef.current as (HTMLDivElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
      matches: (s: string) => boolean;
    }) | null;
    if (!el) return;

    const handleToggle = (e: Event) => {
      const toggleEv = e as ToggleEvent;
      if (toggleEv.newState === 'closed' && state) {
        onClose();
      }
    };
    el.addEventListener('toggle', handleToggle);

    if (state && typeof el.showPopover === 'function') {
      try {
        if (!el.matches(':popover-open')) {
          el.showPopover();
        }
        // Focus first action for keyboard accessibility
        const firstBtn = el.querySelector<HTMLButtonElement>('[role="menuitem"]');
        firstBtn?.focus();
      } catch {
        // Ignore if already open
      }
    } else if (!state && typeof el.hidePopover === 'function') {
      try {
        if (el.matches(':popover-open')) {
          el.hidePopover();
        }
      } catch {
        // Ignore
      }
    }

    return () => el.removeEventListener('toggle', handleToggle);
  }, [state, onClose]);

  if (!state) {
    return <div ref={menuRef} popover="auto" className="mwg-popover hidden" />;
  }

  const { match, x, y } = state;
  const club = CLUBS[match.clubId] || CLUBS.CYNTHIA_1920;
  const pec = generatePecForMatch(match, useDynamicAsdName);
  const mailtoLink = createMailtoLink(COMMISSARIATO_INFO.pec, pec.oggetto, pec.testoCompleto);

  const menuWidth = 256;
  const menuHeight = 360;
  const clampedLeft =
    typeof window !== 'undefined'
      ? Math.max(8, Math.min(x, window.innerWidth - menuWidth - 12))
      : x;
  const clampedTop =
    typeof window !== 'undefined'
      ? Math.max(8, Math.min(y, window.innerHeight - menuHeight - 12))
      : y;

  const closeMenu = () => {
    const el = menuRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null;
    try {
      el?.hidePopover?.();
    } catch {
      // Ignore
    }
    onClose();
  };

  const handleKeyNavigation = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')
    );
    const activeIdx = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(activeIdx + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(activeIdx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
    }
  };

  const handlePdf = () => {
    if (match.status !== 'inviata') {
      const now = formatCurrentSendDate();
      const prot = match.protocollo || generateProtocolloNumber();
      onUpdateSentDate(match.id, now, prot);
      downloadMatchPecPdf(
        { ...match, status: 'inviata', pecSentDate: now, protocollo: prot },
        useDynamicAsdName
      );
      onNotify(`PDF generato e gara contrassegnata come Inviata (Prot. ${prot})`);
    } else {
      const prot = match.protocollo || generateProtocolloNumber();
      if (!match.protocollo) onUpdateProtocollo(match.id, prot);
      downloadMatchPecPdf({ ...match, protocollo: prot }, useDynamicAsdName);
      onNotify(`Attestazione PDF scaricata (Prot. ${prot})`);
    }
    closeMenu();
  };

  const handleCopyBody = () => {
    navigator.clipboard.writeText(pec.testoCompleto);
    onNotify('Testo completo PEC copiato negli appunti');
    closeMenu();
  };

  const handleDownloadTxt = () => {
    const content = formatSeparatedFieldsTxt(match, pec);
    const safeCategory =
      resolveMatchCategory(match)
        .replace(/[^a-zA-Z0-9]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '') || 'GARA';
    const safeDate = match.data.replace(/[^0-9]/g, '-');
    const safeHome = match.squadraCasa.replace(/[^a-zA-Z0-9]/g, '_');
    const safeAway = match.squadraOspite.replace(/[^a-zA-Z0-9]/g, '_');
    downloadTextFile(`Attestazione_PEC_${safeCategory}_${safeDate}_${safeHome}_vs_${safeAway}.txt`, content);
    onNotify(`File .TXT scaricato per ${match.squadraCasa} vs ${match.squadraOspite}`);
    closeMenu();
  };

  return (
    <div
      ref={menuRef}
      popover="auto"
      role="menu"
      aria-label={`Azioni rapide per ${match.squadraCasa} vs ${match.squadraOspite}`}
      onKeyDown={handleKeyNavigation}
      style={{
        top: `${clampedTop}px`,
        left: `${clampedLeft}px`,
      }}
      className="mwg-popover fixed w-64 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xl py-1.5 text-xs text-slate-800 dark:text-slate-100"
    >
      <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 mb-1">
        <div className="font-semibold text-slate-900 dark:text-white truncate">
          {match.squadraCasa} vs {match.squadraOspite}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
          {club.shortName} · {match.data} ore {match.ora}
        </div>
      </div>

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          closeMenu();
          onViewDetails(match);
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 font-medium cursor-pointer"
      >
        <Eye className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
        <span>Anteprima Campi PEC</span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onToggleStatus(match.id);
          onNotify(
            match.status === 'inviata'
              ? 'Gara riportata a Da Inviare'
              : 'PEC contrassegnata come Inviata con protocollo'
          );
          closeMenu();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 font-medium cursor-pointer"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>{match.status === 'inviata' ? 'Segna come Da Inviare' : 'Segna PEC Inviata Oggi'}</span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          closeMenu();
          onChangeStatus(match);
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
        <span>Varia Stato e Protocollo...</span>
      </button>

      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          closeMenu();
          onChangeClub(match);
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
      >
        <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
        <span>Varia Società / Presidente...</span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          onToggleIsHome(match.id);
          onNotify(`Gara impostata su ${match.isHome ? 'Trasferta' : 'Casa'}`);
          closeMenu();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
      >
        <Home className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>Passa a {match.isHome ? 'Trasferta' : 'In Casa'}</span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={() => {
          closeMenu();
          onChangeFacility(match);
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
      >
        <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>Cambia Impianto Sportivo...</span>
      </button>

      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

      <button
        type="button"
        role="menuitem"
        onClick={handlePdf}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-rose-700 dark:text-rose-400 font-medium cursor-pointer"
      >
        <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
        <span>Scarica Attestazione PDF</span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={handleCopyBody}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
      >
        <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span>Copia Testo PEC Completo</span>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={handleDownloadTxt}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span>Salva File .TXT</span>
      </button>

      <a
        href={mailtoLink}
        role="menuitem"
        onClick={closeMenu}
        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-blue-700 dark:text-blue-400 font-medium cursor-pointer"
      >
        <Mail className="w-3.5 h-3.5 shrink-0" />
        <span>Apri in Client PEC</span>
      </a>
    </div>
  );
};
