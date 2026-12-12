import React, { useState, useEffect } from 'react';
import {
  X,
  Cloud,
  UploadCloud,
  DownloadCloud,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  Laptop,
  ArrowRight,
  LogOut,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Clock,
  Layers
} from 'lucide-react';
import { User } from 'firebase/auth';
import { Match } from '../types';
import {
  DRIVE_FOLDER_NAME,
  DRIVE_BACKUP_FILENAME,
  googleSignIn,
  googleSignOut,
  saveWorkspaceToGoogleDrive,
  loadWorkspaceFromGoogleDrive,
  checkDriveBackupStatus,
  getAccessToken,
  DriveSyncPayload,
  DriveAuthError
} from '../services/googleDriveService';
import { mergeMatchesPreservingSent, ensureUniqueMatchIds } from '../utils/matchMerger';
import { STATUS_REGISTRY_STORAGE_KEY } from '../utils/statusRegistry';
import { ModalDialog } from './ModalDialog';

interface GoogleDriveSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onUserChange: (user: User | null) => void;
  matches: Match[];
  useDynamicAsdName: boolean;
  sheetUrl: string;
  lastSyncTime: string | null;
  onRestoreFromDrive: (
    newMatches: Match[],
    newSettings?: { useDynamicAsdName: boolean; sheetUrl: string; lastSyncTime: string | null },
    restoreSettings?: boolean
  ) => void;
}

export const GoogleDriveSyncModal: React.FC<GoogleDriveSyncModalProps> = ({
  isOpen,
  onClose,
  user,
  onUserChange,
  matches,
  useDynamicAsdName,
  sheetUrl,
  lastSyncTime,
  onRestoreFromDrive,
}) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Cloud status state
  const [cloudStatus, setCloudStatus] = useState<{
    exists: boolean;
    fileId?: string;
    folderId?: string;
    modifiedTime?: string;
    webViewLink?: string;
  } | null>(null);
  const [isCheckingCloud, setIsCheckingCloud] = useState<boolean>(false);

  // Permission recovery state
  const [needsDriveReauth, setNeedsDriveReauth] = useState<boolean>(false);

  // Confirmation dialogs
  const [confirmSaveOpen, setConfirmSaveOpen] = useState<boolean>(false);
  const [confirmLoadOpen, setConfirmLoadOpen] = useState<boolean>(false);
  const [loadMode, setLoadMode] = useState<'replace' | 'merge'>('replace');

  useEffect(() => {
    let isMounted = true;
    if (isOpen && user) {
      setIsCheckingCloud(true);
      setErrorMessage(null);
      setNeedsDriveReauth(false);
      getAccessToken()
        .then(token => {
          if (!token) {
            if (isMounted) setIsCheckingCloud(false);
            return;
          }
          return checkDriveBackupStatus(token);
        })
        .then(res => {
          if (isMounted && res) {
            setCloudStatus(res);
          }
        })
        .catch(err => {
          if (!isMounted) return;
          if (err instanceof DriveAuthError || err?.code === 'DRIVE_SCOPE_MISSING' || err?.code === 'DRIVE_TOKEN_EXPIRED') {
            setNeedsDriveReauth(true);
            setCloudStatus(null);
            setErrorMessage(err.message);
          } else {
            console.warn('Error checking drive backup:', err);
          }
        })
        .finally(() => {
          if (isMounted) setIsCheckingCloud(false);
        });
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen, user]);

  const totalMatches = matches.length;
  const sentMatches = matches.filter(m => m.status === 'inviata').length;

  const handleSignIn = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setNeedsDriveReauth(false);
    try {
      const res = await googleSignIn();
      if (res) {
        onUserChange(res.user);
        setSuccessMessage(`Accesso effettuato con ${res.user.email}!`);
        const status = await checkDriveBackupStatus(res.accessToken);
        if (status) setCloudStatus(status);
        setTimeout(() => setSuccessMessage(null), 3500);
      }
    } catch (err: any) {
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      if (err instanceof DriveAuthError || err?.code === 'DRIVE_SCOPE_MISSING' || err?.code === 'DRIVE_TOKEN_EXPIRED') {
        setNeedsDriveReauth(true);
        setCloudStatus(null);
        setErrorMessage(err.message);
      } else if (err?.code === 'auth/popup-closed-by-user') {
        setErrorMessage('Accesso annullato: la finestra di accesso Google è stata chiusa.');
      } else if (err?.code === 'auth/popup-blocked') {
        setErrorMessage('Il browser ha bloccato il popup di accesso Google. Consenti i popup per questo sito e riprova.');
      } else if (err?.code === 'auth/cancelled-popup-request') {
        setErrorMessage('Richiesta di accesso annullata perché era già aperta un\'altra finestra.');
      } else if (err?.code === 'auth/unauthorized-domain') {
        setErrorMessage(
          `Dominio "${host}" non ancora autorizzato in Firebase Authentication. Aggiungi "${host}" tra i Domini autorizzati su Firebase Console (progetto gen-lang-client-0474127624) e tra le origini JavaScript autorizzate del Client OAuth.`
        );
      } else {
        setErrorMessage(err?.message || 'Errore durante l\'accesso con Google.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await googleSignOut();
      onUserChange(null);
      setCloudStatus(null);
      setSuccessMessage('Disconnessione effettuata con successo.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Errore durante la disconnessione.');
    } finally {
      setIsLoading(false);
    }
  };

  const executeSaveToDrive = async () => {
    setConfirmSaveOpen(false);
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      let token = await getAccessToken();
      if (!token) {
        const loginRes = await googleSignIn();
        if (!loginRes) throw new Error('Autenticazione richiesta.');
        token = loginRes.accessToken;
        onUserChange(loginRes.user);
      }

      const res = await saveWorkspaceToGoogleDrive(token, {
        matches,
        useDynamicAsdName,
        sheetUrl,
        lastSyncTime,
      });

      setSuccessMessage(
        `Archivio salvato con successo su Google Drive nella cartella "${DRIVE_FOLDER_NAME}"! (${totalMatches} gare, ${sentMatches} protocolli).`
      );

      setCloudStatus({
        exists: true,
        fileId: res.fileId,
        folderId: res.folderId,
        modifiedTime: res.modifiedTime,
      });
    } catch (err: any) {
      if (err instanceof DriveAuthError || err?.code === 'DRIVE_SCOPE_MISSING' || err?.code === 'DRIVE_TOKEN_EXPIRED') {
        setNeedsDriveReauth(true);
        setCloudStatus(null);
        setErrorMessage(err.message);
      } else {
        setErrorMessage(`Errore durante il salvataggio su Google Drive: ${err?.message || err}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const executeLoadFromDrive = async () => {
    setConfirmLoadOpen(false);
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      let token = await getAccessToken();
      if (!token) {
        const loginRes = await googleSignIn();
        if (!loginRes) throw new Error('Autenticazione richiesta.');
        token = loginRes.accessToken;
        onUserChange(loginRes.user);
      }

      const backup = await loadWorkspaceFromGoogleDrive(token);
      if (!backup) {
        throw new Error('Nessun file di archivio trovato nella cartella Google Drive.');
      }

      const payload: DriveSyncPayload = backup.payload;
      if (!payload.matches || !Array.isArray(payload.matches)) {
        throw new Error('Il file presente su Google Drive non ha una struttura valida.');
      }

      if (payload.statusRegistry && typeof payload.statusRegistry === 'object') {
        try {
          localStorage.setItem(STATUS_REGISTRY_STORAGE_KEY, JSON.stringify(payload.statusRegistry));
        } catch {
          // Ignore
        }
      }

      let finalMatches: Match[] = [];
      if (loadMode === 'replace') {
        finalMatches = ensureUniqueMatchIds(payload.matches);
      } else {
        finalMatches = mergeMatchesPreservingSent(matches, payload.matches);
      }

      onRestoreFromDrive(
        finalMatches,
        payload.settings,
        true
      );

      setSuccessMessage(
        loadMode === 'replace'
          ? `Lavoro ripristinato con successo da Google Drive! Caricate ${finalMatches.length} gare con i rispettivi protocolli e stati PEC.`
          : `Gare da Google Drive unite con successo all'archivio corrente. Totale: ${finalMatches.length} gare.`
      );

      setCloudStatus(prev => ({
        exists: true,
        fileId: backup.fileId,
        folderId: backup.folderId,
        modifiedTime: backup.modifiedTime,
        webViewLink: prev?.webViewLink,
      }));
    } catch (err: any) {
      if (err instanceof DriveAuthError || err?.code === 'DRIVE_SCOPE_MISSING' || err?.code === 'DRIVE_TOKEN_EXPIRED') {
        setNeedsDriveReauth(true);
        setCloudStatus(null);
        setErrorMessage(err.message);
      } else {
        setErrorMessage(`Errore durante il caricamento da Google Drive: ${err?.message || err}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <ModalDialog
        isOpen={isOpen}
        onClose={() => {
          if (!confirmSaveOpen && !confirmLoadOpen) {
            onClose();
          }
        }}
        labelledBy="drive-sync-modal-title"
        maxWidthClass="max-w-2xl"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-linear-to-r from-blue-50 via-sky-50 to-slate-50 dark:from-blue-950/50 dark:via-sky-950/30 dark:to-slate-900 flex items-center justify-between shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 id="drive-sync-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
                  Sincronizzazione Google Drive
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Multi-Dispositivo
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Salva il tuo lavoro sul cloud e riprendi le richieste PEC su un altro computer in tempo reale
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alerts */}
        {(successMessage || errorMessage) && (
          <div className="px-6 pt-4 space-y-2 shrink-0">
            {successMessage && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100 rounded-xl text-xs space-y-2.5">
                <div className="flex items-start gap-2 font-semibold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div className="flex-1 leading-relaxed">{errorMessage}</div>
                  <button
                    type="button"
                    onClick={() => { setErrorMessage(null); setNeedsDriveReauth(false); }}
                    aria-label="Chiudi errore"
                    className="text-rose-500 hover:text-rose-800 dark:hover:text-rose-200 text-xs font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                {needsDriveReauth && (
                  <div className="pl-6 space-y-2 border-t border-rose-200/70 dark:border-rose-800/70 pt-2">
                    <ul className="list-disc pl-4 space-y-1 text-[11px] text-rose-800 dark:text-rose-200">
                      <li>
                        Nella finestra di accesso Google, <strong>spunta la casella</strong> per consentire l&apos;accesso ai file creati dall&apos;app su Google Drive.
                      </li>
                      <li>
                        Se il blocco persiste, verifica su <strong>Google Cloud Console → API e servizi → Schermata consenso OAuth</strong> che l&apos;ambito <code className="bg-rose-100 dark:bg-rose-900/70 px-1 rounded">.../auth/drive.file</code> sia presente e che la tua email sia tra gli utenti di test (se l&apos;app è in modalità Test).
                      </li>
                    </ul>
                    <button
                      type="button"
                      onClick={handleSignIn}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                      <span>Riconnetti Google e Concedi Permessi Drive</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="p-6 space-y-5 overflow-y-auto">
          {/* User Authentication Status Card */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {user ? (
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Utente'}
                    className="w-10 h-10 rounded-full border border-blue-200 dark:border-blue-800 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
                    {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <strong className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {user.displayName || user.email}
                    </strong>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Connesso
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                    {user.email}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <strong className="text-xs font-bold text-slate-900 dark:text-white block">
                  Nessun account Google collegato
                </strong>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Accedi con il tuo account Google per salvare l'archivio direttamente nel tuo Google Drive personale.
                </p>
              </div>
            )}

            <div className="shrink-0">
              {user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>Disconnetti</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold shadow-xs transition-all cursor-pointer whitespace-nowrap"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{isLoading ? 'Accesso in corso...' : 'Accedi con Google'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Multi-Device Instructions Guide */}
          <div className="rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/50 dark:bg-blue-950/30 p-4 space-y-3">
            <div className="flex items-center gap-2 text-blue-950 dark:text-blue-200 font-bold text-xs uppercase tracking-wider">
              <Laptop className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Come proseguire il lavoro da un altro PC:</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-blue-100 dark:border-slate-700/80 shadow-2xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-blue-300">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">1</span>
                  <span>Salva qui su Drive</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  Clicca su <strong>"Salva Lavoro su Drive"</strong>. Verrà creata la cartella <em>"{DRIVE_FOLDER_NAME}"</em> con tutte le gare e i protocolli.
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-blue-100 dark:border-slate-700/80 shadow-2xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-blue-300">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">2</span>
                  <span>Apri l'altro PC</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  Accedi all'applicazione dal nuovo computer ed effettua il login con lo stesso account Google (<strong>{user?.email || 'paolomonaldi@gmail.com'}</strong>).
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-blue-100 dark:border-slate-700/80 shadow-2xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-blue-300">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">3</span>
                  <span>Carica da Drive</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  Clicca su <strong>"Carica da Drive"</strong>. Tutte le gare, le ricevute PEC inviate e i protocolli saranno ripristinati istantaneamente!
                </p>
              </div>
            </div>
          </div>

          {/* Cloud Status Info */}
          {user && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Cartella Google Drive: <span className="text-blue-700 dark:text-blue-300">{DRIVE_FOLDER_NAME}</span>
                  </span>
                </div>
                {isCheckingCloud ? (
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin text-blue-600 dark:text-blue-400" />
                    Verifica cloud...
                  </span>
                ) : cloudStatus?.exists ? (
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Archivio presente su Drive
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                    Nessun backup trovato su Drive
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Stato Locale Attuale</span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <strong className="text-base font-bold text-slate-900 dark:text-white">{totalMatches}</strong>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">gare ({sentMatches} inviate)</span>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase font-semibold">Ultimo Aggiornamento Cloud</span>
                  <div className="mt-1">
                    {cloudStatus?.modifiedTime ? (
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {new Date(cloudStatus.modifiedTime).toLocaleDateString('it-IT')} alle {new Date(cloudStatus.modifiedTime).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-slate-500">Non ancora sincronizzato</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (!user) {
                  handleSignIn();
                } else {
                  setConfirmSaveOpen(true);
                }
              }}
              disabled={isLoading || matches.length === 0}
              className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Salva Lavoro su Google Drive</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!user) {
                  handleSignIn();
                } else {
                  setConfirmLoadOpen(true);
                }
              }}
              disabled={isLoading || (!cloudStatus?.exists && Boolean(user))}
              className={`py-3 px-4 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                cloudStatus?.exists
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
              }`}
            >
              <DownloadCloud className="w-4 h-4" />
              <span>Carica da Google Drive</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs shrink-0">
          <span className="text-slate-500 dark:text-slate-400 truncate">
            {user ? `Account: ${user.email}` : 'Accesso Google per sincronizzazione cloud'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            Chiudi
          </button>
        </div>
      </ModalDialog>

      {/* NESTED CONFIRMATION DIALOG: SAVE TO DRIVE */}
      <ModalDialog
        isOpen={confirmSaveOpen}
        onClose={() => setConfirmSaveOpen(false)}
        labelledBy="drive-confirm-save-title"
        maxWidthClass="max-w-md"
        className="p-6 space-y-4"
      >
        <div className="flex items-center gap-3 text-blue-700 dark:text-blue-400">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/70 flex items-center justify-center shrink-0">
            <UploadCloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0">
            <h3 id="drive-confirm-save-title" className="text-sm font-bold text-slate-900 dark:text-white">
              Conferma Salvataggio su Google Drive
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
              Account: {user?.email}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Stai per caricare l'intero archivio nella cartella <strong className="text-slate-900 dark:text-white">"{DRIVE_FOLDER_NAME}"</strong> su Google Drive:
        </p>

        <div className="p-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-950 dark:text-blue-100 space-y-1 tabular-nums">
          <div className="flex justify-between gap-2">
            <span>Gare nel calendario:</span>
            <strong className="font-bold">{totalMatches}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span>Ricevute PEC inviate e protocolli:</span>
            <strong className="font-bold text-emerald-800 dark:text-emerald-400">{sentMatches}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span>File di destinazione:</span>
            <span className="font-mono text-[11px] text-blue-800 dark:text-blue-300">{DRIVE_BACKUP_FILENAME}</span>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Se esisteva già una copia precedente sul cloud, verrà aggiornata con lo stato corrente.
        </p>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setConfirmSaveOpen(false)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Annulla
          </button>
          <button
            type="button"
            onClick={executeSaveToDrive}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            Sì, Salva su Google Drive
          </button>
        </div>
      </ModalDialog>

      {/* NESTED CONFIRMATION DIALOG: LOAD FROM DRIVE */}
      <ModalDialog
        isOpen={confirmLoadOpen}
        onClose={() => setConfirmLoadOpen(false)}
        labelledBy="drive-confirm-load-title"
        maxWidthClass="max-w-md"
        className="p-6 space-y-4"
      >
        <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-400">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 flex items-center justify-center shrink-0">
            <DownloadCloud className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h3 id="drive-confirm-load-title" className="text-sm font-bold text-slate-900 dark:text-white">
              Conferma Caricamento da Google Drive
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Ripristina archivio su questo PC
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Vuoi scaricare e applicare l'archivio salvato su Google Drive?
        </p>

        {/* Mode selection */}
        <div className="space-y-2 text-xs">
          <label className={`p-2.5 rounded-lg border flex items-start gap-2 cursor-pointer transition-colors ${
            loadMode === 'replace'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 ring-1 ring-emerald-500'
              : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
          }`}>
            <input
              type="radio"
              name="driveLoadMode"
              checked={loadMode === 'replace'}
              onChange={() => setLoadMode('replace')}
              className="mt-0.5 text-emerald-600"
            />
            <div>
              <strong className="text-slate-900 dark:text-white block font-bold">Sostituisci Tutto (Consigliato per cambio PC)</strong>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight block">
                Carica esattamente la versione presente su Google Drive.
              </span>
            </div>
          </label>

          <label className={`p-2.5 rounded-lg border flex items-start gap-2 cursor-pointer transition-colors ${
            loadMode === 'merge'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 ring-1 ring-emerald-500'
              : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
          }`}>
            <input
              type="radio"
              name="driveLoadMode"
              checked={loadMode === 'merge'}
              onChange={() => setLoadMode('merge')}
              className="mt-0.5 text-emerald-600"
            />
            <div>
              <strong className="text-slate-900 dark:text-white block font-bold">Unisci con le gare attuali</strong>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight block">
                Mantiene eventuali gare non presenti nel file cloud.
              </span>
            </div>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setConfirmLoadOpen(false)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Annulla
          </button>
          <button
            type="button"
            onClick={executeLoadFromDrive}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            Sì, Carica da Google Drive
          </button>
        </div>
      </ModalDialog>
    </>
  );
};
