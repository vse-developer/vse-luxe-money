import {Pencil, Plus, Search, Trash2} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useMemo, useState} from 'react';
import {useFinanceStore} from '../hooks/useFinanceStore';
import type {AccountType, Transaction, TransactionType} from '../types/finance';
import {
  formatCurrency,
  formatDateLabel,
  getCurrentMonthKey,
  getMonthKey,
  getPreviousMonthKey,
} from '../utils/format';
import {CategoryIcon} from './CategoryIcon';

interface TransactionsViewProps {
  onAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

type PeriodFilter = 'this-month' | 'last-month' | 'all' | 'custom';

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  onAddTransaction,
  onEditTransaction,
}) => {
  const {transactions, categories, settings, t, deleteTransaction} = useFinanceStore();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [accountFilter, setAccountFilter] = useState<'all' | AccountType>('all');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const thisMonth = getCurrentMonthKey();
    const prevMonth = getPreviousMonthKey();

    return transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) return false;
        if (accountFilter !== 'all' && tx.account !== accountFilter) return false;

        if (period === 'this-month' && getMonthKey(tx.date) !== thisMonth) return false;
        if (period === 'last-month' && getMonthKey(tx.date) !== prevMonth) return false;
        if (period === 'custom') {
          if (customFrom && tx.date < customFrom) return false;
          if (customTo && tx.date > customTo) return false;
        }

        if (q) {
          const cat = categoryMap.get(tx.categoryId);
          const hay = `${tx.note} ${cat?.name ?? ''} ${cat?.nameSi ?? ''} ${tx.account} ${tx.date}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [
    transactions,
    search,
    typeFilter,
    categoryFilter,
    accountFilter,
    period,
    customFrom,
    customTo,
    categoryMap,
  ]);

  const filteredNet = useMemo(
    () =>
      filtered.reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amount : -tx.amount), 0),
    [filtered],
  );

  return (
    <motion.div
      initial={{opacity: 0, y: 8}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.25}}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-[#F4F1EA]">
          {t.transactions.title}
        </h2>
        <button
          type="button"
          onClick={onAddTransaction}
          className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#D4AF37]/15 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.nav.add}</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="luxe-glass rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.transactions.searchPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl text-sm bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* Segmented Type Filter */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-white/[0.04]">
            {(['all', 'income', 'expense'] as const).map((tp) => (
              <button
                key={tp}
                type="button"
                onClick={() => setTypeFilter(tp)}
                className={`min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  typeFilter === tp
                    ? 'bg-white dark:bg-[#1E1E24] text-neutral-900 dark:text-[#D4AF37] shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {tp === 'all'
                  ? t.transactions.all
                  : tp === 'income'
                    ? t.transactionForm.income
                    : t.transactionForm.expense}
              </button>
            ))}
          </div>

          {/* Period Select */}
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
            aria-label={t.transactions.filterPeriod}
            className="min-h-[44px] px-3 rounded-xl text-xs font-medium bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="all">{t.transactions.allTime}</option>
            <option value="this-month">{t.transactions.thisMonth}</option>
            <option value="last-month">{t.transactions.lastMonth}</option>
            <option value="custom">{t.transactions.customRange}</option>
          </select>

          {/* Category Select */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label={t.transactions.filterCategory}
            className="min-h-[44px] px-3 rounded-xl text-xs font-medium bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="all">{t.transactions.filterCategory}: {t.transactions.all}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {settings.language === 'si' && c.nameSi ? c.nameSi : c.name}
              </option>
            ))}
          </select>

          {/* Account Select */}
          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value as 'all' | AccountType)}
            aria-label={t.transactions.filterAccount}
            className="min-h-[44px] px-3 rounded-xl text-xs font-medium bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="all">{t.transactions.filterAccount}: {t.transactions.all}</option>
            <option value="cash">{t.dashboard.accounts.cash}</option>
            <option value="bank">{t.dashboard.accounts.bank}</option>
            <option value="card">{t.dashboard.accounts.card}</option>
          </select>
        </div>

        {period === 'custom' && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                {t.transactions.from}
              </label>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl text-xs bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                {t.transactions.to}
              </label>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl text-xs bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] text-neutral-900 dark:text-[#F4F1EA]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Summary line */}
      <div className="flex items-center justify-between px-1 text-xs text-neutral-600 dark:text-neutral-400">
        <span>
          {filtered.length} {t.transactions.entriesCount}
        </span>
        <span className="font-mono-num">
          {t.transactions.totalFiltered}:{' '}
          <strong className="text-neutral-900 dark:text-[#F4F1EA]">
            {formatCurrency(filteredNet, settings.currency)}
          </strong>
        </span>
      </div>

      {/* Ledger List */}
      <div className="luxe-glass rounded-3xl p-4 sm:p-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-neutral-500 dark:text-neutral-400">
            {t.transactions.noResults}
          </div>
        ) : (
          <div className="divide-y divide-neutral-200/70 dark:divide-white/[0.06]">
            {filtered.map((tx) => {
              const cat = categoryMap.get(tx.categoryId);
              const catLabel =
                settings.language === 'si' && cat?.nameSi
                  ? cat.nameSi
                  : (cat?.name ?? 'Other');
              const accLabel = t.dashboard.accounts[tx.account];

              return (
                <div
                  key={tx.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${cat?.color ?? '#D4AF37'}1E`,
                        color: cat?.color ?? '#D4AF37',
                      }}
                    >
                      <CategoryIcon name={cat?.icon ?? 'layers'} className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-neutral-900 dark:text-[#F4F1EA] truncate">
                        {tx.note || catLabel}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                        {catLabel} · {accLabel} · {formatDateLabel(tx.date, settings.language)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <span
                      className={`text-sm font-semibold font-mono-num mr-1 ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, settings.currency)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      aria-label={t.transactions.edit}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-[#D4AF37] hover:bg-neutral-100 dark:hover:bg-white/[0.05] transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(tx.id)}
                      aria-label={t.transactions.delete}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-white/[0.1] p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-neutral-900 dark:text-[#F4F1EA]">
              {t.transactions.confirmDeleteTitle}
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {t.transactions.confirmDeleteDesc}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 min-h-[44px] rounded-xl border border-neutral-200 dark:border-white/[0.1] text-sm font-medium text-neutral-700 dark:text-neutral-300"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTransaction(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors"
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
