import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {ENABLE_AUTH} from '../config/features';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  createSampleBudgets,
  createSampleTransactions,
} from '../data/defaults';
import {getTranslations} from '../i18n/translations';
import {
  isSupabaseConfigured,
  pullSnapshotFromSupabase,
  pushSnapshotToSupabase,
  supabase,
} from '../lib/supabase';
import type {
  AppSettings,
  BackupPayload,
  Budget,
  Category,
  CloudUser,
  Transaction,
} from '../types/finance';
import {useOnlineStatus} from './usePWAInstall';

const STORAGE_KEYS = {
  transactions: 'vse_luxe_transactions_v1',
  categories: 'vse_luxe_categories_v1',
  budgets: 'vse_luxe_budgets_v1',
  settings: 'vse_luxe_settings_v1',
  theme: 'vse_luxe_theme',
  pendingSync: 'vse_luxe_pending_sync_v1',
  initialized: 'vse_luxe_initialized_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface FinanceContextValue {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  settings: AppSettings;
  t: ReturnType<typeof getTranslations>;
  isOnline: boolean;
  cloudUser: CloudUser | null;
  hasPendingSync: boolean;
  isSyncing: boolean;
  syncError: string | null;
  lastSyncedAt: string | null;
  isSupabaseAvailable: boolean;

  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTransaction: (id: string, patch: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => void;
  deleteTransaction: (id: string) => void;

  addCategory: (cat: Omit<Category, 'id' | 'updatedAt'>) => void;
  updateCategory: (id: string, patch: Partial<Omit<Category, 'id'>>) => void;
  deleteCategory: (id: string) => {ok: boolean; reason?: string};

  upsertBudget: (categoryId: string, monthlyLimit: number) => void;
  deleteBudget: (id: string) => void;

  updateSettings: (patch: Partial<AppSettings>) => void;
  exportBackupJson: () => BackupPayload;
  restoreBackupJson: (payload: unknown) => {ok: boolean; message?: string};
  loadSampleData: () => void;
  clearAllData: () => void;

  syncNow: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{error?: string}>;
  signUpWithEmail: (email: string, password: string) => Promise<{error?: string}>;
  signInWithGoogle: () => Promise<{error?: string}>;
  sendPasswordRecovery: (email: string) => Promise<{error?: string}>;
  signOutCloud: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export const FinanceProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const isOnline = useOnlineStatus();

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const isInit = localStorage.getItem(STORAGE_KEYS.initialized);
    if (!isInit) {
      const sample = createSampleTransactions();
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(sample));
      return sample;
    }
    return readStorage<Transaction[]>(STORAGE_KEYS.transactions, []);
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const isInit = localStorage.getItem(STORAGE_KEYS.initialized);
    if (!isInit) {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    return readStorage<Category[]>(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const isInit = localStorage.getItem(STORAGE_KEYS.initialized);
    if (!isInit) {
      const sampleBudgets = createSampleBudgets();
      localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(sampleBudgets));
      localStorage.setItem(STORAGE_KEYS.initialized, 'true');
      return sampleBudgets;
    }
    return readStorage<Budget[]>(STORAGE_KEYS.budgets, []);
  });

  const [settings, setSettings] = useState<AppSettings>(() =>
    readStorage<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  );

  const [hasPendingSync, setHasPendingSync] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.pendingSync, false),
  );
  const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // Persist locally on every state update
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    localStorage.setItem(STORAGE_KEYS.theme, settings.theme);
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#0A0A0D' : '#F6F5F1');
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.pendingSync, JSON.stringify(hasPendingSync));
  }, [hasPendingSync]);

  // Mark pending sync whenever data changes locally
  const markDirty = useCallback(() => {
    if (ENABLE_AUTH && isSupabaseConfigured && cloudUser) {
      setHasPendingSync(true);
    }
  }, [cloudUser]);

  // Supabase auth listener (active when ENABLE_AUTH is true and Supabase env vars are provided)
  useEffect(() => {
    if (!ENABLE_AUTH || !supabase) return;

    supabase.auth.getSession().then(({data}) => {
      const u = data.session?.user;
      if (u) {
        setCloudUser({
          id: u.id,
          email: u.email ?? '',
          fullName: u.user_metadata?.full_name,
          provider: u.app_metadata?.provider,
        });
      }
    });

    const {data: sub} = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      if (u) {
        setCloudUser({
          id: u.id,
          email: u.email ?? '',
          fullName: u.user_metadata?.full_name,
          provider: u.app_metadata?.provider,
        });
      } else {
        setCloudUser(null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const syncNow = useCallback(async () => {
    if (!supabase || !cloudUser || !isOnline) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      if (hasPendingSync) {
        await pushSnapshotToSupabase(cloudUser.id, {
          transactions,
          categories,
          budgets,
          settings,
        });
        setHasPendingSync(false);
      } else {
        const remote = await pullSnapshotFromSupabase(cloudUser.id);
        if (remote) {
          if (remote.transactions.length > 0) setTransactions(remote.transactions);
          if (remote.categories.length > 0) setCategories(remote.categories);
          if (remote.budgets.length > 0) setBudgets(remote.budgets);
          if (remote.settings) setSettings(remote.settings);
        } else {
          await pushSnapshotToSupabase(cloudUser.id, {
            transactions,
            categories,
            budgets,
            settings,
          });
        }
      }
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Cloud sync failed.');
    } finally {
      setIsSyncing(false);
    }
  }, [cloudUser, isOnline, hasPendingSync, transactions, categories, budgets, settings]);

  // Auto-sync when coming back online while signed in
  useEffect(() => {
    if (isOnline && cloudUser && hasPendingSync) {
      void syncNow();
    }
  }, [isOnline, cloudUser, hasPendingSync, syncNow]);

  const addTransaction = useCallback(
    (tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Transaction = {
        ...tx,
        id: `tx-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
        createdAt: now,
        updatedAt: now,
      };
      setTransactions((prev) => [created, ...prev]);
      markDirty();
    },
    [markDirty],
  );

  const updateTransaction = useCallback(
    (id: string, patch: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      setTransactions((prev) =>
        prev.map((item) => (item.id === id ? {...item, ...patch, updatedAt: now} : item)),
      );
      markDirty();
    },
    [markDirty],
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setTransactions((prev) => prev.filter((item) => item.id !== id));
      markDirty();
    },
    [markDirty],
  );

  const addCategory = useCallback(
    (cat: Omit<Category, 'id' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Category = {
        ...cat,
        id: `cat-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
        updatedAt: now,
      };
      setCategories((prev) => [...prev, created]);
      markDirty();
    },
    [markDirty],
  );

  const updateCategory = useCallback(
    (id: string, patch: Partial<Omit<Category, 'id'>>) => {
      const now = new Date().toISOString();
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? {...c, ...patch, updatedAt: now} : c)),
      );
      markDirty();
    },
    [markDirty],
  );

  const deleteCategory = useCallback(
    (id: string) => {
      const inUse = transactions.some((tx) => tx.categoryId === id);
      if (inUse) {
        return {ok: false, reason: 'in-use'};
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setBudgets((prev) => prev.filter((b) => b.categoryId !== id));
      markDirty();
      return {ok: true};
    },
    [transactions, markDirty],
  );

  const upsertBudget = useCallback(
    (categoryId: string, monthlyLimit: number) => {
      const now = new Date().toISOString();
      setBudgets((prev) => {
        const existing = prev.find((b) => b.categoryId === categoryId);
        if (existing) {
          return prev.map((b) =>
            b.categoryId === categoryId ? {...b, monthlyLimit, updatedAt: now} : b,
          );
        }
        return [
          ...prev,
          {
            id: `bud-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
            categoryId,
            monthlyLimit,
            updatedAt: now,
          },
        ];
      });
      markDirty();
    },
    [markDirty],
  );

  const deleteBudget = useCallback(
    (id: string) => {
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      markDirty();
    },
    [markDirty],
  );

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings((prev) => ({...prev, ...patch}));
      markDirty();
    },
    [markDirty],
  );

  const exportBackupJson = useCallback((): BackupPayload => {
    return {
      version: 1,
      app: 'VSE LUXE MONEY',
      exportedAt: new Date().toISOString(),
      transactions,
      categories,
      budgets,
      settings,
    };
  }, [transactions, categories, budgets, settings]);

  const restoreBackupJson = useCallback(
    (payload: unknown): {ok: boolean; message?: string} => {
      if (!payload || typeof payload !== 'object') {
        return {ok: false};
      }
      const data = payload as Partial<BackupPayload>;
      if (!Array.isArray(data.transactions) || !Array.isArray(data.categories)) {
        return {ok: false};
      }
      setTransactions(data.transactions);
      setCategories(data.categories.length > 0 ? data.categories : DEFAULT_CATEGORIES);
      if (Array.isArray(data.budgets)) {
        setBudgets(data.budgets);
      }
      if (data.settings && typeof data.settings === 'object') {
        setSettings({...DEFAULT_SETTINGS, ...data.settings});
      }
      markDirty();
      return {ok: true};
    },
    [markDirty],
  );

  const loadSampleData = useCallback(() => {
    setCategories(DEFAULT_CATEGORIES);
    setTransactions(createSampleTransactions());
    setBudgets(createSampleBudgets());
    markDirty();
  }, [markDirty]);

  const clearAllData = useCallback(() => {
    setTransactions([]);
    setBudgets([]);
    markDirty();
  }, [markDirty]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    if (!supabase) return {error: 'Supabase is not configured.'};
    const {error} = await supabase.auth.signInWithPassword({email, password});
    return error ? {error: error.message} : {};
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    if (!supabase) return {error: 'Supabase is not configured.'};
    const {error} = await supabase.auth.signUp({email, password});
    return error ? {error: error.message} : {};
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) return {error: 'Supabase is not configured.'};
    const {error} = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {redirectTo: window.location.origin},
    });
    return error ? {error: error.message} : {};
  }, []);

  const sendPasswordRecovery = useCallback(async (email: string) => {
    if (!supabase) return {error: 'Supabase is not configured.'};
    const {error} = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    return error ? {error: error.message} : {};
  }, []);

  const signOutCloud = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setCloudUser(null);
  }, []);

  const t = useMemo(() => getTranslations(settings.language), [settings.language]);

  const value: FinanceContextValue = {
    transactions,
    categories,
    budgets,
    settings,
    t,
    isOnline,
    cloudUser,
    hasPendingSync,
    isSyncing,
    syncError,
    lastSyncedAt,
    isSupabaseAvailable: isSupabaseConfigured,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
    upsertBudget,
    deleteBudget,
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
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export function useFinanceStore() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinanceStore must be used inside FinanceProvider');
  }
  return ctx;
}
