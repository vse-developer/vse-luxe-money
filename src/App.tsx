import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  PieChart,
  Plus,
  Settings,
  UserCircle2,
  WifiOff,
} from 'lucide-react';
import {AnimatePresence} from 'motion/react';
import React, {useEffect, useState} from 'react';
import {BudgetsView} from './components/BudgetsView';
import {DashboardView} from './components/DashboardView';
import {LoginScreen} from './components/LoginScreen';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ReportsView} from './components/ReportsView';
import {SettingsView} from './components/SettingsView';
import {SplashScreen} from './components/SplashScreen';
import {TransactionModal} from './components/TransactionModal';
import {TransactionsView} from './components/TransactionsView';
import {ENABLE_AUTH} from './config/features';
import {FinanceProvider, useFinanceStore} from './hooks/useFinanceStore';
import type {NavTab, Transaction} from './types/finance';

const ENTERED_KEY = 'vse_luxe_entered_v1';

const AppShell: React.FC = () => {
  const {t, isOnline, cloudUser} = useFinanceStore();
  const [showSplash, setShowSplash] = useState(true);
  const [hasEntered, setHasEntered] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ENTERED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 950);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (cloudUser) {
      setHasEntered(true);
      setLoginModalOpen(false);
      try {
        localStorage.setItem(ENTERED_KEY, 'true');
      } catch {
        // ignore storage errors
      }
    }
  }, [cloudUser]);

  const handleEnterOffline = () => {
    setHasEntered(true);
    setLoginModalOpen(false);
    try {
      localStorage.setItem(ENTERED_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  const openNewTransaction = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const navItems: {id: NavTab; label: string; icon: React.ComponentType<{className?: string}>}[] =
    [
      {id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard},
      {id: 'transactions', label: t.nav.transactions, icon: ArrowLeftRight},
      {id: 'budgets', label: t.nav.budgets, icon: PieChart},
      {id: 'reports', label: t.nav.reports, icon: BarChart3},
      {id: 'settings', label: t.nav.settings, icon: Settings},
    ];

  if (ENABLE_AUTH && !hasEntered && !cloudUser) {
    return (
      <>
        <AnimatePresence>
          {showSplash && <SplashScreen onSkip={() => setShowSplash(false)} />}
        </AnimatePresence>
        <LoginScreen onContinueOffline={handleEnterOffline} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#141418] dark:bg-[#09090C] dark:text-[#F4F1EA] transition-colors duration-200">
      <AnimatePresence>
        {showSplash && <SplashScreen onSkip={() => setShowSplash(false)} />}
      </AnimatePresence>

      {ENABLE_AUTH && loginModalOpen && (
        <div className="fixed inset-0 z-[90] overflow-y-auto">
          <LoginScreen
            onContinueOffline={handleEnterOffline}
            canClose
            onClose={() => setLoginModalOpen(false)}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col justify-between border-r border-neutral-200/80 dark:border-white/[0.07] bg-white/80 dark:bg-[#0D0D11]/95 backdrop-blur-xl px-5 py-6 z-30">
        <div className="space-y-8">
          {/* Brand */}
          <div className="flex items-center gap-3 px-2">
            <img
              src={`${import.meta.env.BASE_URL}icon.svg`}
              alt="VSE LUXE MONEY"
              className="w-9 h-9 rounded-xl shrink-0"
            />
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold tracking-tight text-neutral-900 dark:text-[#F4F1EA] truncate">
                {t.appName}
              </div>
              <div className="text-[10px] font-semibold tracking-[0.14em] text-[#B58E24] dark:text-[#D4AF37]">
                {t.brandBy}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openNewTransaction}
            className="w-full min-h-[48px] px-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 hover:brightness-105 active:scale-[0.99] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{t.transactionForm.newTitle}</span>
          </button>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#D4AF37]/14 text-[#9A7616] dark:text-[#D4AF37] font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-white/[0.04] hover:text-neutral-900 dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5">
          {ENABLE_AUTH && (
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-neutral-200 dark:border-white/[0.08] text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-2.5 hover:border-[#D4AF37]/40 transition-colors"
            >
              <UserCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span className="truncate">
                {cloudUser ? cloudUser.email : `${t.settings.signIn} / Vault`}
              </span>
            </button>
          )}
          <PWAInstallButton />
        </div>
      </aside>

      {/* Mobile Compact Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-13 px-4 flex items-center justify-between gap-3 bg-[#F6F5F1]/90 dark:bg-[#09090C]/90 backdrop-blur-xl border-b border-neutral-200/70 dark:border-white/[0.07]">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="VSE LUXE MONEY" className="w-7 h-7 rounded-lg shrink-0" />
          <span className="font-display text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA] whitespace-nowrap truncate">
            {t.appName}
          </span>
        </div>

        <button
          type="button"
          onClick={openNewTransaction}
          className="min-h-[38px] px-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.nav.add}</span>
        </button>
      </header>

      {/* Main Content Area */}
      <main className="lg:pl-64 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {activeTab === 'dashboard' && (
            <DashboardView
              onAddTransaction={openNewTransaction}
              onEditTransaction={openEditTransaction}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'transactions' && (
            <TransactionsView
              onAddTransaction={openNewTransaction}
              onEditTransaction={openEditTransaction}
            />
          )}
          {activeTab === 'budgets' && <BudgetsView />}
          {activeTab === 'reports' && <ReportsView />}
          {activeTab === 'settings' && (
            <SettingsView onOpenLogin={() => setLoginModalOpen(true)} />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-[#0D0D11]/92 backdrop-blur-xl border-t border-neutral-200/80 dark:border-white/[0.08] pb-safe">
        <div className="grid grid-cols-5 items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                  active
                    ? 'text-[#B58E24] dark:text-[#D4AF37]'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-[10px] font-medium tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Real Offline Mode Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>{t.settings.offlineNotice}</span>
        </div>
      )}

      {/* Add / Edit Transaction Bottom Sheet / Modal */}
      <TransactionModal
        open={txModalOpen}
        editingTransaction={editingTx}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <FinanceProvider>
      <AppShell />
    </FinanceProvider>
  );
}
