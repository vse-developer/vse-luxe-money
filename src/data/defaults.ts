import type {AppSettings, Budget, Category, Transaction} from '../types/finance';

const nowIso = new Date().toISOString();

export const DEFAULT_CATEGORIES: Category[] = [
  {id: 'cat-food', name: 'Food & Dining', nameSi: 'ආහාර පාන', type: 'expense', icon: 'utensils', color: '#E2A03F', isDefault: true, updatedAt: nowIso},
  {id: 'cat-transport', name: 'Transport', nameSi: 'ප්‍රවාහන', type: 'expense', icon: 'car', color: '#38BDF8', isDefault: true, updatedAt: nowIso},
  {id: 'cat-bills', name: 'Bills & Utilities', nameSi: 'බිල්පත් සහ සේවා', type: 'expense', icon: 'receipt', color: '#F97316', isDefault: true, updatedAt: nowIso},
  {id: 'cat-shopping', name: 'Shopping', nameSi: 'සාප්පු සවාරි', type: 'expense', icon: 'shopping-bag', color: '#A78BFA', isDefault: true, updatedAt: nowIso},
  {id: 'cat-housing', name: 'Housing & Rent', nameSi: 'නිවාස සහ කුලී', type: 'expense', icon: 'home', color: '#FB7185', isDefault: true, updatedAt: nowIso},
  {id: 'cat-health', name: 'Health & Wellness', nameSi: 'සෞඛ්‍යය', type: 'expense', icon: 'heart-pulse', color: '#34D399', isDefault: true, updatedAt: nowIso},
  {id: 'cat-entertainment', name: 'Entertainment', nameSi: 'විනෝදාස්වාදය', type: 'expense', icon: 'film', color: '#F472B6', isDefault: true, updatedAt: nowIso},
  {id: 'cat-salary', name: 'Salary', nameSi: 'වැටුප', type: 'income', icon: 'briefcase', color: '#10B981', isDefault: true, updatedAt: nowIso},
  {id: 'cat-freelance', name: 'Freelance & Consulting', nameSi: 'අමතර ආදායම්', type: 'income', icon: 'sparkles', color: '#D4AF37', isDefault: true, updatedAt: nowIso},
  {id: 'cat-investments', name: 'Investments', nameSi: 'ආයෝජන', type: 'income', icon: 'trending-up', color: '#2DD4BF', isDefault: true, updatedAt: nowIso},
  {id: 'cat-gifts', name: 'Gifts & Bonus', nameSi: 'ත්‍යාග සහ ප්‍රසාද', type: 'income', icon: 'gift', color: '#FBBF24', isDefault: true, updatedAt: nowIso},
];

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'LKR',
  theme: 'dark',
  language: 'en',
  userName: 'Private Portfolio',
};

function offsetDate(monthsAgo: number, day: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const safeDay = Math.min(day, maxDay);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(safeDay).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export function createSampleTransactions(): Transaction[] {
  const ts = new Date().toISOString();
  return [
    {id: 'tx-1', type: 'income', amount: 285000, categoryId: 'cat-salary', date: offsetDate(0, 1), note: 'Monthly Executive Salary', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-2', type: 'income', amount: 65000, categoryId: 'cat-freelance', date: offsetDate(0, 5), note: 'UI Architecture Advisory', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-3', type: 'expense', amount: 48000, categoryId: 'cat-housing', date: offsetDate(0, 2), note: 'Colombo Residence Maintenance', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-4', type: 'expense', amount: 21500, categoryId: 'cat-food', date: offsetDate(0, 4), note: 'Gourmet Groceries & Dining', account: 'card', createdAt: ts, updatedAt: ts},
    {id: 'tx-5', type: 'expense', amount: 14200, categoryId: 'cat-bills', date: offsetDate(0, 6), note: 'Fiber Internet & Electricity', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-6', type: 'expense', amount: 12800, categoryId: 'cat-transport', date: offsetDate(0, 7), note: 'Fuel & Highway Toll', account: 'cash', createdAt: ts, updatedAt: ts},
    {id: 'tx-7', type: 'expense', amount: 18500, categoryId: 'cat-shopping', date: offsetDate(0, 8), note: 'Tailored Apparel', account: 'card', createdAt: ts, updatedAt: ts},
    {id: 'tx-8', type: 'expense', amount: 9500, categoryId: 'cat-food', date: offsetDate(0, 9), note: 'Client Coffee & Lunch', account: 'cash', createdAt: ts, updatedAt: ts},
    {id: 'tx-9', type: 'income', amount: 275000, categoryId: 'cat-salary', date: offsetDate(1, 1), note: 'Monthly Executive Salary', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-10', type: 'expense', amount: 48000, categoryId: 'cat-housing', date: offsetDate(1, 3), note: 'Residence Maintenance', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-11', type: 'expense', amount: 34000, categoryId: 'cat-food', date: offsetDate(1, 14), note: 'Dining & Groceries', account: 'card', createdAt: ts, updatedAt: ts},
    {id: 'tx-12', type: 'expense', amount: 19500, categoryId: 'cat-transport', date: offsetDate(1, 19), note: 'Fuel & Servicing', account: 'card', createdAt: ts, updatedAt: ts},
    {id: 'tx-13', type: 'income', amount: 260000, categoryId: 'cat-salary', date: offsetDate(2, 1), note: 'Monthly Salary', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-14', type: 'income', amount: 42000, categoryId: 'cat-investments', date: offsetDate(2, 12), note: 'Dividend Payout', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-15', type: 'expense', amount: 88000, categoryId: 'cat-housing', date: offsetDate(2, 5), note: 'Residence & Utilities', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-16', type: 'expense', amount: 46000, categoryId: 'cat-shopping', date: offsetDate(2, 18), note: 'Tech & Desk Setup', account: 'card', createdAt: ts, updatedAt: ts},
    {id: 'tx-17', type: 'income', amount: 260000, categoryId: 'cat-salary', date: offsetDate(3, 1), note: 'Monthly Salary', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-18', type: 'expense', amount: 112000, categoryId: 'cat-bills', date: offsetDate(3, 10), note: 'Annual Insurance & Bills', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-19', type: 'income', amount: 255000, categoryId: 'cat-salary', date: offsetDate(4, 1), note: 'Monthly Salary', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-20', type: 'expense', amount: 96000, categoryId: 'cat-food', date: offsetDate(4, 15), note: 'Family Dining & Groceries', account: 'card', createdAt: ts, updatedAt: ts},
    {id: 'tx-21', type: 'income', amount: 255000, categoryId: 'cat-salary', date: offsetDate(5, 1), note: 'Monthly Salary', account: 'bank', createdAt: ts, updatedAt: ts},
    {id: 'tx-22', type: 'expense', amount: 105000, categoryId: 'cat-entertainment', date: offsetDate(5, 20), note: 'Weekend Getaway', account: 'card', createdAt: ts, updatedAt: ts},
  ];
}

export function createSampleBudgets(): Budget[] {
  const ts = new Date().toISOString();
  return [
    {id: 'bud-food', categoryId: 'cat-food', monthlyLimit: 36000, updatedAt: ts},
    {id: 'bud-bills', categoryId: 'cat-bills', monthlyLimit: 20000, updatedAt: ts},
    {id: 'bud-transport', categoryId: 'cat-transport', monthlyLimit: 18000, updatedAt: ts},
    {id: 'bud-shopping', categoryId: 'cat-shopping', monthlyLimit: 20000, updatedAt: ts},
  ];
}
