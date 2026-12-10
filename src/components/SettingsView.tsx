import {
  Cloud,
  CloudOff,
  Download,
  Globe,
  HardDrive,
  Layers,
  LogOut,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useRef, useState} from 'react';
import {ENABLE_AUTH} from '../config/features';
import {useFinanceStore} from '../hooks/useFinanceStore';
import type {CurrencyCode, LanguageCode} from '../types/finance';
import {CURRENCIES, getTodayISO} from '../utils/format';
import {CategoryManagerModal} from './CategoryManagerModal';
import {PWAInstallButton} from './PWAInstallButton';

export const SettingsView: React.FC<{onOpenLogin?: () => void}> = ({onOpenLogin}) => {
  const {
    settings,
    t,
    isOnline,
    cloudUser,
    hasPendingSync,
    isSyncing,
    syncError,
    isSupabaseAvailable,
    updateSettings,
    exportBackupJson,
    restoreBackupJson,
    loadSampleData,
    clearAllData,
    syncNow,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordRecovery,
    signOutCloud,
  } = useFinanceStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [catManagerOpen, setCatManagerOpen] = useState(false);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{type: 'ok' | 'err'; text: string} | null>(
    null,
  );

  // Cloud Auth form states (used only when Supabase env vars are configured)
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const handleBackupExport = () => {
    const payload = exportBackupJson();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vse-luxe-money-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage({type: 'ok', text: t.settings.backupSuccess});
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = restoreBackupJson(parsed);
      if (res.ok) {
        setStatusMessage({type: 'ok', text: t.settings.restoreSuccess});
      } else {
        setStatusMessage({type: 'err', text: t.settings.restoreError});
      }
    } catch {
      setStatusMessage({type: 'err', text: t.settings.restoreError});
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthMsg('');
    if (authMode === 'forgot') {
      const {error} = await sendPasswordRecovery(email);
      setAuthMsg(error ?? t.settings.resetSent);
    } else if (authMode === 'signup') {
      const {error} = await signUpWithEmail(email, password);
      setAuthMsg(error ?? 'Check your email to confirm your account.');
    } else {
      const {error} = await signInWithEmail(email, password);
      if (error) setAuthMsg(error);
    }
    setAuthLoading(false);
  };

  return (
    <motion.div
      initial={{opacity: 0, y: 8}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.25}}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-[#F4F1EA]">
          {t.settings.title}
        </h2>
        <div className="lg:hidden">
          <PWAInstallButton compact />
        </div>
      </div>

      {statusMessage && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-medium border ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/12 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Appearance & Locale */}
        <div className="luxe-glass rounded-3xl p-6 space-y-5">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA]">
            {t.settings.appearance}
          </h3>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.settings.profileName}
            </label>
            <input
              type="text"
              maxLength={40}
              value={settings.userName}
              onChange={(e) => updateSettings({userName: e.target.value})}
              className="w-full min-h-[44px] px-4 rounded-xl text-sm bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.settings.currency}
            </label>
            <select
              value={settings.currency}
              onChange={(e) => updateSettings({currency: e.target.value as CurrencyCode})}
              className="w-full min-h-[44px] px-3.5 rounded-xl text-sm bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA]"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Toggle */}
          <div>
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.settings.theme}
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-neutral-100 dark:bg-white/[0.05]">
              <button
                type="button"
                onClick={() => updateSettings({theme: 'dark'})}
                className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  settings.theme === 'dark'
                    ? 'bg-[#18181D] text-[#D4AF37] shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>{t.settings.darkTheme}</span>
              </button>
              <button
                type="button"
                onClick={() => updateSettings({theme: 'light'})}
                className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  settings.theme === 'light'
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>{t.settings.lightTheme}</span>
              </button>
            </div>
          </div>

          {/* Language Toggle */}
          <div>
            <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.settings.language}
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-neutral-100 dark:bg-white/[0.05]">
              {(
                [
                  {code: 'en', label: t.settings.english},
                  {code: 'si', label: t.settings.sinhala},
                ] as {code: LanguageCode; label: string}[]
              ).map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => updateSettings({language: lang.code})}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    settings.language === lang.code
                      ? 'bg-white dark:bg-[#1E1E24] text-neutral-900 dark:text-[#D4AF37] shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>{lang.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Categories & Data Vault */}
        <div className="space-y-5">
          <div className="luxe-glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA]">
                {t.settings.categoriesSection}
              </h3>
              <button
                type="button"
                onClick={() => setCatManagerOpen(true)}
                className="min-h-[44px] px-4 rounded-xl border border-[#D4AF37]/40 text-xs font-semibold text-[#B58E24] dark:text-[#D4AF37] flex items-center gap-2 hover:bg-[#D4AF37]/10 transition-colors"
              >
                <Layers className="w-4 h-4" />
                <span>{t.categories.manageBtn}</span>
              </button>
            </div>
          </div>

          <div className="luxe-glass rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA]">
              {t.settings.dataVault}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleBackupExport}
                className="min-h-[46px] px-4 rounded-xl border border-neutral-200 dark:border-white/[0.1] bg-neutral-50 dark:bg-white/[0.03] text-xs font-semibold text-neutral-900 dark:text-[#F4F1EA] flex items-center justify-center gap-2 hover:border-[#D4AF37]/50 transition-colors"
              >
                <Download className="w-4 h-4 text-[#D4AF37]" />
                <span>{t.settings.exportBackup}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[46px] px-4 rounded-xl border border-neutral-200 dark:border-white/[0.1] bg-neutral-50 dark:bg-white/[0.03] text-xs font-semibold text-neutral-900 dark:text-[#F4F1EA] flex items-center justify-center gap-2 hover:border-[#D4AF37]/50 transition-colors"
              >
                <Upload className="w-4 h-4 text-[#D4AF37]" />
                <span>{t.settings.importBackup}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleRestoreFile}
                className="hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  loadSampleData();
                  setStatusMessage({type: 'ok', text: t.common.success});
                }}
                className="min-h-[44px] px-4 rounded-xl border border-neutral-200 dark:border-white/[0.08] text-xs font-medium text-neutral-600 dark:text-neutral-300 flex items-center justify-center gap-2 hover:bg-neutral-100 dark:hover:bg-white/[0.04]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.settings.loadSampleData}</span>
              </button>

              <button
                type="button"
                onClick={() => setClearModalOpen(true)}
                className="min-h-[44px] px-4 rounded-xl border border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center justify-center gap-2 hover:bg-rose-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.settings.clearAllData}</span>
              </button>
            </div>
          </div>

          {/* Account & Sync */}
          <div className="luxe-glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {!ENABLE_AUTH || !isSupabaseAvailable ? (
                  <HardDrive className="w-4 h-4 text-[#D4AF37]" />
                ) : isOnline ? (
                  <Cloud className="w-4 h-4 text-[#D4AF37]" />
                ) : (
                  <CloudOff className="w-4 h-4 text-amber-500" />
                )}
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA]">
                  {ENABLE_AUTH ? t.settings.cloudSync : t.settings.accountTitle}
                </h3>
              </div>

              {ENABLE_AUTH && hasPendingSync && (
                <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                  {t.settings.pendingSync}
                </span>
              )}
            </div>

            {!ENABLE_AUTH ? (
              <div className="space-y-3">
                <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                  {t.settings.offlineReady}
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {t.settings.localModeHint}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="min-h-[44px] px-4 rounded-xl border border-neutral-200 dark:border-white/[0.1] bg-neutral-100/70 dark:bg-white/[0.03] text-xs font-semibold text-neutral-500 dark:text-neutral-400 opacity-65 cursor-not-allowed whitespace-nowrap"
                  >
                    {t.settings.signInComingSoon}
                  </button>
                  <PWAInstallButton />
                </div>
              </div>
            ) : !isSupabaseAvailable ? (
              <div className="space-y-3">
                <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                  {t.settings.offlineReady}
                </p>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {t.settings.localModeHint}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {onOpenLogin && (
                    <button
                      type="button"
                      onClick={onOpenLogin}
                      className="min-h-[44px] px-4 rounded-xl border border-[#D4AF37]/40 text-xs font-semibold text-[#B58E24] dark:text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors"
                    >
                      {t.settings.signIn} / Cloud Vault
                    </button>
                  )}
                  <PWAInstallButton />
                </div>
              </div>
            ) : cloudUser ? (
              <div className="space-y-3">
                <p className="text-xs text-neutral-600 dark:text-neutral-300">
                  {t.settings.cloudConfiguredHint} ({cloudUser.email})
                </p>
                {syncError && (
                  <p className="text-xs text-rose-500">{syncError}</p>
                )}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={!isOnline || isSyncing}
                    onClick={syncNow}
                    className="flex-1 min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{t.settings.syncNow}</span>
                  </button>
                  <button
                    type="button"
                    onClick={signOutCloud}
                    className="min-h-[44px] px-4 rounded-xl border border-neutral-200 dark:border-white/[0.1] text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.settings.signOut}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-white/[0.05]">
                  {(['signin', 'signup', 'forgot'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setAuthMode(m);
                        setAuthMsg('');
                      }}
                      className={`min-h-[36px] rounded-lg text-[11px] font-semibold ${
                        authMode === m
                          ? 'bg-white dark:bg-[#1E1E24] text-neutral-900 dark:text-[#D4AF37]'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {m === 'signin'
                        ? t.settings.signIn
                        : m === 'signup'
                          ? t.settings.signUp
                          : t.settings.forgotPassword}
                    </button>
                  ))}
                </div>

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.settings.email}
                  className="w-full min-h-[44px] px-3.5 rounded-xl text-xs bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA]"
                />
                {authMode !== 'forgot' && (
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.settings.password}
                    className="w-full min-h-[44px] px-3.5 rounded-xl text-xs bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA]"
                  />
                )}
                {authMsg && (
                  <p className="text-xs text-[#B58E24] dark:text-[#D4AF37]">{authMsg}</p>
                )}
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold"
                >
                  {authMode === 'forgot'
                    ? t.settings.sendResetLink
                    : authMode === 'signup'
                      ? t.settings.signUp
                      : t.settings.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="w-full min-h-[44px] rounded-xl border border-neutral-200 dark:border-white/[0.1] text-xs font-semibold text-neutral-800 dark:text-[#F4F1EA]"
                >
                  {t.settings.googleSignIn}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Quiet Brand Footer */}
      <footer className="pt-4 pb-2 text-center text-xs text-neutral-500 dark:text-neutral-500">
        <span>VSE LUXE MONEY</span>
        <span aria-hidden="true"> · </span>
        <span className="font-semibold tracking-wide text-[#B58E24] dark:text-[#D4AF37]">
          {t.brandBy}
        </span>
      </footer>

      <CategoryManagerModal open={catManagerOpen} onClose={() => setCatManagerOpen(false)} />

      {clearModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-white/[0.1] p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-neutral-900 dark:text-[#F4F1EA]">
              {t.settings.clearConfirmTitle}
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {t.settings.clearConfirmDesc}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setClearModalOpen(false)}
                className="flex-1 min-h-[44px] rounded-xl border border-neutral-200 dark:border-white/[0.1] text-sm font-medium text-neutral-700 dark:text-neutral-300"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setClearModalOpen(false);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-rose-600 text-white text-sm font-semibold"
              >
                {t.common.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
