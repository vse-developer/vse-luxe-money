import {ArrowRight, HardDrive, Lock, Mail, ShieldCheck, X} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useState} from 'react';
import {useFinanceStore} from '../hooks/useFinanceStore';

interface LoginScreenProps {
  onContinueOffline: () => void;
  canClose?: boolean;
  onClose?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onContinueOffline,
  canClose = false,
  onClose,
}) => {
  const {
    t,
    isOnline,
    isSupabaseAvailable,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendPasswordRecovery,
  } = useFinanceStore();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'ok' | 'err'; text: string} | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!isSupabaseAvailable) {
      setMessage({
        type: 'err',
        text: 'Cloud authentication is inactive without Supabase configuration. Use Offline Vault below to enter immediately.',
      });
      return;
    }

    setLoading(true);
    try {
      if (mode === 'forgot') {
        const {error} = await sendPasswordRecovery(email);
        if (error) {
          setMessage({type: 'err', text: error});
        } else {
          setMessage({type: 'ok', text: t.settings.resetSent});
        }
      } else if (mode === 'signup') {
        const {error} = await signUpWithEmail(email, password);
        if (error) {
          setMessage({type: 'err', text: error});
        } else {
          setMessage({type: 'ok', text: 'Account created. Check your email or continue.'});
        }
      } else {
        const {error} = await signInWithEmail(email, password);
        if (error) {
          setMessage({type: 'err', text: error});
        } else {
          onContinueOffline();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setMessage(null);
    if (!isSupabaseAvailable) {
      setMessage({
        type: 'err',
        text: 'Google Cloud Login requires Supabase configuration in .env. Use Offline Vault below to enter immediately.',
      });
      return;
    }
    const {error} = await signInWithGoogle();
    if (error) {
      setMessage({type: 'err', text: error});
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F5F1] dark:bg-[#09090C] text-[#141418] dark:text-[#F4F1EA] px-4 py-8 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{opacity: 0, y: 14}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
        className="relative z-10 w-full max-w-md luxe-glass rounded-3xl p-6 sm:p-8 space-y-6"
      >
        {canClose && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="absolute top-4 right-4 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Brand Lockup */}
        <div className="flex flex-col items-center text-center">
          <img
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt="VSE LUXE MONEY"
            className="w-14 h-14 rounded-2xl shadow-lg shadow-[#D4AF37]/15"
          />
          <h1 className="mt-4 font-display text-2xl font-semibold tracking-wide text-neutral-900 dark:text-[#F7F4EC]">
            VSE LUXE MONEY
          </h1>
          <p className="mt-1 text-[11px] font-semibold tracking-[0.2em] text-[#B58E24] dark:text-[#D4AF37]">
            by VSE DEVELOPER
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-neutral-100 dark:bg-white/[0.05]">
          {(['signin', 'signup', 'forgot'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setMessage(null);
              }}
              className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === m
                  ? 'bg-white dark:bg-[#1E1E24] text-neutral-900 dark:text-[#D4AF37] shadow-sm'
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

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="relative">
            <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.settings.email}
              className="w-full min-h-[46px] pl-10 pr-4 rounded-xl text-sm bg-neutral-50 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {mode !== 'forgot' && (
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.settings.password}
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl text-sm bg-neutral-50 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          )}

          {message && (
            <p
              className={`text-xs font-medium leading-relaxed ${
                message.type === 'ok'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !isOnline}
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-sm font-bold shadow-lg shadow-[#D4AF37]/20 hover:brightness-105 disabled:opacity-50 transition-all"
          >
            {mode === 'forgot'
              ? t.settings.sendResetLink
              : mode === 'signup'
                ? t.settings.signUp
                : t.settings.signIn}
          </button>

          {mode !== 'forgot' && (
            <button
              type="button"
              disabled={!isOnline}
              onClick={handleGoogle}
              className="w-full min-h-[46px] rounded-xl border border-neutral-200 dark:border-white/[0.12] bg-white/70 dark:bg-white/[0.03] text-xs font-semibold text-neutral-800 dark:text-[#F4F1EA] hover:border-[#D4AF37]/50 disabled:opacity-50 transition-colors"
            >
              {t.settings.googleSignIn}
            </button>
          )}
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-neutral-200 dark:border-white/[0.08]" />
          <span className="px-3 text-[11px] text-neutral-500 dark:text-neutral-400">
            {t.settings.offlineReady}
          </span>
          <div className="flex-grow border-t border-neutral-200 dark:border-white/[0.08]" />
        </div>

        {/* Offline / Local Vault Immediate Entry */}
        <button
          type="button"
          onClick={onContinueOffline}
          className="w-full min-h-[48px] px-4 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-xs font-semibold text-[#9A7616] dark:text-[#F3D574] flex items-center justify-between gap-2 hover:bg-[#D4AF37]/18 transition-colors"
        >
          <span className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 shrink-0" />
            <span>Continue with Local Offline Vault</span>
          </span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          <span>Local storage persistence · Auto-sync when online</span>
        </div>
      </motion.div>
    </div>
  );
};
