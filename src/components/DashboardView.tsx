import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  ChevronRight,
  CreditCard,
  Landmark,
  Plus,
} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useMemo} from 'react';
import {useFinanceStore} from '../hooks/useFinanceStore';
import type {NavTab, Transaction} from '../types/finance';
import {formatCurrency, formatDateLabel, getCurrentMonthKey, getMonthKey} from '../utils/format';
import {CategoryIcon} from './CategoryIcon';
import {CashflowChart, DonutBreakdownChart, type CashflowPoint, type DonutSlice} from './Charts';

interface DashboardViewProps {
  onAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onNavigate: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onAddTransaction,
  onEditTransaction,
  onNavigate,
}) => {
  const {transactions, categories, budgets, settings, t} = useFinanceStore();
  const currentMonth = getCurrentMonthKey();

  const stats = useMemo(() => {
    let totalBalance = 0;
    let cashBalance = 0;
    let bankBalance = 0;
    let cardBalance = 0;
    let monthIncome = 0;
    let monthExpense = 0;

    for (const tx of transactions) {
      const signed = tx.type === 'income' ? tx.amount : -tx.amount;
      totalBalance += signed;
      if (tx.account === 'cash') cashBalance += signed;
      if (tx.account === 'bank') bankBalance += signed;
      if (tx.account === 'card') cardBalance += signed;

      if (getMonthKey(tx.date) === currentMonth) {
        if (tx.type === 'income') monthIncome += tx.amount;
        else monthExpense += tx.amount;
      }
    }

    const savingsRate =
      monthIncome > 0 ? Math.round(((monthIncome - monthExpense) / monthIncome) * 100) : 0;

    return {
      totalBalance,
      cashBalance,
      bankBalance,
      cardBalance,
      monthIncome,
      monthExpense,
      savingsRate,
    };
  }, [transactions, currentMonth]);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const donutSlices: DonutSlice[] = useMemo(() => {
    const sums = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === currentMonth) {
        sums.set(tx.categoryId, (sums.get(tx.categoryId) ?? 0) + tx.amount);
      }
    }
    return Array.from(sums.entries())
      .map(([catId, value]) => {
        const cat = categoryMap.get(catId);
        return {
          id: catId,
          label:
            settings.language === 'si' && cat?.nameSi
              ? cat.nameSi
              : (cat?.name ?? 'Other'),
          value,
          color: cat?.color ?? '#D4AF37',
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [transactions, currentMonth, categoryMap, settings.language]);

  const cashflowData: CashflowPoint[] = useMemo(() => {
    const points: CashflowPoint[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', {month: 'short'});
      let income = 0;
      let expense = 0;
      for (const tx of transactions) {
        if (getMonthKey(tx.date) === key) {
          if (tx.type === 'income') income += tx.amount;
          else expense += tx.amount;
        }
      }
      points.push({label, income, expense});
    }
    return points;
  }, [transactions]);

  const budgetWarnings = useMemo(() => {
    return budgets
      .map((b) => {
        const spent = transactions
          .filter(
            (tx) =>
              tx.type === 'expense' &&
              tx.categoryId === b.categoryId &&
              getMonthKey(tx.date) === currentMonth,
          )
          .reduce((acc, tx) => acc + tx.amount, 0);
        const pct = b.monthlyLimit > 0 ? Math.round((spent / b.monthlyLimit) * 100) : 0;
        const cat = categoryMap.get(b.categoryId);
        return {budget: b, spent, pct, cat};
      })
      .filter((item) => item.pct >= 80);
  }, [budgets, transactions, currentMonth, categoryMap]);

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6),
    [transactions],
  );

  return (
    <motion.div
      initial={{opacity: 0, y: 8}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.25}}
      className="space-y-6"
    >
      {/* Top Hero Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Dominant Luxury Net Balance Card */}
        <div className="lg:col-span-7 luxe-gold-card rounded-3xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute -right-12 -top-12 w-52 h-52 rounded-full bg-[#D4AF37]/12 blur-3xl pointer-events-none" />
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium tracking-wide text-[#D4AF37]">
                {t.dashboard.totalBalance}
              </span>
              <span className="text-xs text-neutral-400 font-mono-num">
                {settings.userName}
              </span>
            </div>
            <div className="mt-3 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#F7F4EC] font-mono-num">
              {formatCurrency(stats.totalBalance, settings.currency)}
            </div>
          </div>

          <div className="mt-7 pt-5 border-t border-white/[0.1] grid grid-cols-3 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                <Banknote className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{t.dashboard.accounts.cash}</span>
              </div>
              <div className="mt-1 text-xs sm:text-sm font-semibold font-mono-num text-[#F4F1EA] truncate">
                {formatCurrency(stats.cashBalance, settings.currency, true)}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                <Landmark className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{t.dashboard.accounts.bank}</span>
              </div>
              <div className="mt-1 text-xs sm:text-sm font-semibold font-mono-num text-[#F4F1EA] truncate">
                {formatCurrency(stats.bankBalance, settings.currency, true)}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                <CreditCard className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{t.dashboard.accounts.card}</span>
              </div>
              <div className="mt-1 text-xs sm:text-sm font-semibold font-mono-num text-[#F4F1EA] truncate">
                {formatCurrency(stats.cardBalance, settings.currency, true)}
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Income & Expenses */}
        <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="luxe-glass rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                {t.dashboard.thisMonthIncome}
              </span>
              <span className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ArrowDownLeft className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3 text-xl sm:text-2xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
              +{formatCurrency(stats.monthIncome, settings.currency)}
            </div>
          </div>

          <div className="luxe-glass rounded-3xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                {t.dashboard.thisMonthExpense}
              </span>
              <span className="w-8 h-8 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2 flex-wrap">
              <span className="text-xl sm:text-2xl font-bold font-mono-num text-rose-600 dark:text-rose-400">
                -{formatCurrency(stats.monthExpense, settings.currency)}
              </span>
              <span className="text-xs font-mono-num text-neutral-500 dark:text-neutral-400">
                {t.dashboard.savingsRate}: {stats.savingsRate}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Alert Strip (only shown when any budget reaches >= 80%) */}
      {budgetWarnings.length > 0 && (
        <button
          type="button"
          onClick={() => onNavigate('budgets')}
          className="w-full luxe-glass rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4 border-amber-500/35 hover:border-amber-500/60 transition-colors text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA] truncate">
                {budgetWarnings[0].pct >= 100 ? t.budgets.exceeded100 : t.budgets.warning80}
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 truncate">
                {budgetWarnings
                  .map(
                    (w) =>
                      `${settings.language === 'si' && w.cat?.nameSi ? w.cat.nameSi : (w.cat?.name ?? '')} (${w.pct}%)`,
                  )
                  .join(' · ')}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
        </button>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 luxe-glass rounded-3xl p-6">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA] mb-4">
            {t.dashboard.monthlyCashflow}
          </h3>
          <CashflowChart
            data={cashflowData}
            currency={settings.currency}
            incomeLabel={t.transactionForm.income}
            expenseLabel={t.transactionForm.expense}
          />
        </div>

        <div className="lg:col-span-5 luxe-glass rounded-3xl p-6">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA] mb-4">
            {t.dashboard.expenseBreakdown}
          </h3>
          <DonutBreakdownChart
            slices={donutSlices}
            currency={settings.currency}
            emptyLabel={t.dashboard.noExpenseThisMonth}
            centerLabel={t.transactionForm.expense}
          />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="luxe-glass rounded-3xl p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-base font-semibold text-neutral-900 dark:text-[#F4F1EA]">
            {t.dashboard.recentTransactions}
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="min-h-[40px] px-3 text-xs font-semibold text-[#B58E24] dark:text-[#D4AF37] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>{t.dashboard.viewAll}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {t.dashboard.noTransactionsYet}
            </p>
            <button
              type="button"
              onClick={onAddTransaction}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>{t.dashboard.addFirstEntry}</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-neutral-200/70 dark:divide-white/[0.06]">
            {recentTransactions.map((tx) => {
              const cat = categoryMap.get(tx.categoryId);
              const catLabel =
                settings.language === 'si' && cat?.nameSi
                  ? cat.nameSi
                  : (cat?.name ?? 'Other');
              const accLabel = t.dashboard.accounts[tx.account];
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onEditTransaction(tx)}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-neutral-50 dark:hover:bg-white/[0.02] rounded-xl px-2 -mx-2 transition-colors min-h-[60px]"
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

                  <span
                    className={`text-sm font-semibold font-mono-num shrink-0 ${
                      tx.type === 'income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount, settings.currency)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
