export type TransactionType = 'income' | 'expense';

export type AccountType = 'cash' | 'bank' | 'card';

export type CurrencyCode =
  | 'LKR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'INR'
  | 'AUD'
  | 'SGD'
  | 'AED'
  | 'JPY';

export type LanguageCode = 'en' | 'si';

export type ThemeMode = 'dark' | 'light';

export type NavTab = 'dashboard' | 'transactions' | 'budgets' | 'reports' | 'settings';

export type CategoryIconName =
  | 'utensils'
  | 'car'
  | 'receipt'
  | 'shopping-bag'
  | 'heart-pulse'
  | 'film'
  | 'briefcase'
  | 'landmark'
  | 'trending-up'
  | 'gift'
  | 'home'
  | 'zap'
  | 'plane'
  | 'coffee'
  | 'graduation-cap'
  | 'sparkles'
  | 'wallet'
  | 'layers';

export interface Category {
  id: string;
  name: string;
  nameSi?: string;
  type: TransactionType;
  icon: CategoryIconName;
  color: string;
  isDefault?: boolean;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  date: string; // YYYY-MM-DD
  note: string;
  account: AccountType;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  monthlyLimit: number;
  updatedAt: string;
}

export interface AppSettings {
  currency: CurrencyCode;
  theme: ThemeMode;
  language: LanguageCode;
  userName: string;
}

export interface SyncQueueItem {
  id: string;
  entity: 'transactions' | 'categories' | 'budgets' | 'settings';
  action: 'upsert' | 'delete';
  payload: unknown;
  timestamp: string;
}

export interface CloudUser {
  id: string;
  email: string;
  fullName?: string;
  provider?: string;
}

export interface BackupPayload {
  version: number;
  app: string;
  exportedAt: string;
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  settings: AppSettings;
}
