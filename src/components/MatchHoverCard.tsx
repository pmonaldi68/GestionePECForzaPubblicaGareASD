import React, { useEffect, useRef } from 'react';
import {
  MapPin,
  UserCheck,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Eye,
  Home,
} from 'lucide-react';
import { Match } from '../types';
import { CLUBS } from '../config/clubsData';

export interface HoverCardState {
  match: Match;
  rect: DOMRect;
}

interface MatchHoverCardProps {
  state: HoverCardState | null;
  onMouseEnterCard: () => void;
  onMouseLeaveCard: () => void;
  onOpenDetails: (match: Match) => void;
}

/**
 * Rich hovercard preview using popover="hint" top-layer semantics
 * (GoogleChrome/modern-web-guidance: hovercard)
 */
export const MatchHoverCard: React.FC<MatchHoverCardProps> = ({
  state,
  onMouseEnterCard,
  onMouseLeaveCard,
  onOpenDetails,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current as (HTMLDivElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
      matches: (s: string) => boolean;
    }) | null;
    if (!el || typeof el.showPopover !== 'function') return;

    try {
      if (state) {
        if (!el.matches(':popover-open')) {
          el.showPopover();
        }
      } else if (el.matches(':popover-open')) {
        el.hidePopover?.();
      }
    } catch {
      // Ignore transient popover state errors
    }
  }, [state]);

  if (!state) {
    return <div ref={cardRef} id="match-hovercard-preview" popover="hint" className="mwg-hovercard hidden" />;
  }

  const { match, rect } = state;
  const club = CLUBS[match.clubId] || CLUBS.CYNTHIA_1920;

  const cardWidth = 320;
  const estimatedHeight = 220;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const showAbove = rect.bottom + estimatedHeight + 16 > vh && rect.top > estimatedHeight + 16;
  const top = showAbove ? rect.top - estimatedHeight - 8 : rect.bottom + 8;
  const left = Math.max(12, Math.min(rect.left, vw - cardWidth - 12));

  return (
    <div
      ref={cardRef}
      id="match-hovercard-preview"
      popover="hint"
      role="tooltip"
      onMouseEnter={onMouseEnterCard}
      onMouseLeave={onMouseLeaveCard}
      style={{
        top: `${Math.max(12, top)}px`,
        left: `${left}px`,
      }}
      className="mwg-hovercard fixed w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-3.5 text-xs text-slate-700 dark:text-slate-200 z-40"
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white truncate">
          <span
            className="w-2.5 h-2.5 rounded-xs shrink-0"
            style={{ backgroundColor: club.primaryColor }}
            aria-hidden="true"
          />
          <span className="truncate">{club.name}</span>
        </span>
        <span
          className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
            match.isHome ? 'text-amber-700 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Home className="w-3 h-3" />
          <span>{match.isHome ? 'Casa' : 'Trasferta'}</span>
        </span>
      </div>

      <div className="pt-2.5 space-y-1.5">
        <div className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
          {match.squadraCasa} vs {match.squadraOspite}
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{match.category || match.campionato}</span>
          <span aria-hidden="true">·</span>
          <span>Gir. {match.girone}</span>
          <span aria-hidden="true">·</span>
          <span>{match.giornata}</span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300 tabular-nums pt-0.5">
          <span className="inline-flex items-center gap-1 font-medium">
            <Calendar className="w-3 h-3 text-slate-400" />
            {match.data}
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock className="w-3 h-3 text-slate-400" />
            {match.ora}
          </span>
        </div>

        <div className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 pt-1">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span className="leading-snug">{match.facilityText}</span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Pres. {club.president}</span>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        {match.status === 'inviata' ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Inviata {match.protocollo ? `· #${match.protocollo.slice(-6)}` : ''}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-400">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>PEC da inviare</span>
          </span>
        )}

        <button
          type="button"
          onClick={() => onOpenDetails(match)}
          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 text-[11px] font-semibold cursor-pointer transition-colors"
        >
          <Eye className="w-3 h-3" />
          <span>Anteprima</span>
        </button>
      </div>
    </div>
  );
};
