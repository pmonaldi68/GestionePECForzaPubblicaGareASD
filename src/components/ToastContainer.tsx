import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

export type ToastTone = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  tone?: ToastTone;
  paused?: boolean;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  onPauseChange?: (id: string, paused: boolean) => void;
}

/**
 * Stackable top-layer toast notifications using popover="manual"
 * (GoogleChrome/modern-web-guidance: persistent-toast-notifications)
 */
export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
  onPauseChange,
}) => {
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stackRef.current as (HTMLDivElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
      matches: (s: string) => boolean;
    }) | null;
    if (!el || typeof el.showPopover !== 'function') return;

    try {
      if (toasts.length > 0) {
        if (!el.matches(':popover-open')) {
          el.showPopover();
        }
      } else if (el.matches(':popover-open')) {
        el.hidePopover?.();
      }
    } catch {
      // Fallback safely if popover API throws during unmount/transition
    }
  }, [toasts.length]);

  const renderIcon = (tone: ToastTone = 'success') => {
    switch (tone) {
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'info':
        return <Info className="w-4 h-4 text-blue-400 shrink-0" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
    }
  };

  return (
    <div
      ref={stackRef}
      popover="manual"
      aria-live="polite"
      aria-label="Notifiche di stato"
      className="mwg-toast-stack fixed top-20 right-4 sm:right-5 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] sm:w-96 max-w-sm"
    >
      {toasts.map(toast => (
        <div
          key={toast.id}
          role="status"
          onMouseEnter={() => onPauseChange?.(toast.id, true)}
          onMouseLeave={() => onPauseChange?.(toast.id, false)}
          onFocus={() => onPauseChange?.(toast.id, true)}
          onBlur={() => onPauseChange?.(toast.id, false)}
          className="toast-enter pointer-events-auto bg-slate-900 dark:bg-slate-800 text-white px-4 py-2.5 rounded-xl shadow-xl border border-slate-800 dark:border-slate-700 flex items-center gap-2.5 text-xs font-medium"
        >
          {renderIcon(toast.tone)}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Chiudi notifica"
            className="text-slate-400 hover:text-white p-0.5 rounded transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
