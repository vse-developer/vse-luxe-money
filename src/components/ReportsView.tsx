import {Download, FileSpreadsheet, FileText} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useMemo, useState} from 'react';
import {useFinanceStore} from '../hooks/useFinanceStore';
import {
  exportReportToPdf,
  exportTransactionsToCsv,
  formatCurrency,
  getCurrentMonthKey,
  getMonthKey,
} from '../utils/format';
import {CategoryIcon} from './CategoryIcon';
import {CashflowChart, DonutBreakdownChart, type CashflowPoint, type DonutSlice} from './Charts';

export const ReportsView: React.FC = () => {
  const {transactions, categories, settings, t} = useFinanceStore();

  const currentMonth = getCurrentMonthKey();
  const currentYear = currentMonth.slice(0, 4);

  const [mode, setMode] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const availableYears = useMemo(() => {
    const years = new Set<string>([currentYear]);
    for (const tx of transactions) {
      years.add(tx.date.slice(0, 4));
    }
    return Array.from(years).sort().reverse();
  }, [transactions, currentYear]);

  const periodTransactions = useMemo(() => {
    return transactions
      .filter((tx) =>
        mode === 'monthly'
          ? getMonthKey(tx.date) === selectedMonth
          : tx.date.slice(0, 4) === selectedYear,
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, mode, selectedMonth, selectedYear]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of periodTransactions) {
      if (tx.type === 'income') income += tx.amount;
      else expense += tx.amount;
    }
    return {income, expense, net: income - expense};
  }, [periodTransactions]);

  const trendData: CashflowPoint[] = useMemo(() => {
    if (mode === 'yearly') {
      return Array.from({length: 12}, (_, idx) => {
        const m = String(idx + 1).padStart(2, '0');
        const key = `${selectedYear}-${m}`;
        const label = new Date(Number(selectedYear), idx, 1).toLocaleDateString('en-US', {
          month: 'short',
        });
        let income = 0;
        let expense = 0;
        for (const tx of periodTransactions) {
          if (getMonthKey(tx.date) === key) {
            if (tx.type === 'income') income += tx.amount;
            else expense += tx.amount;
          }
        }
        return {label, income, expense};
      });
    }

    // Monthly mode: 4 week buckets
    const buckets = [
      {label: 'W1', min: 1, max: 7, income: 0, expense: 0},
      {label: 'W2', min: 8, max: 14, income: 0, expense: 0},
      {label: 'W3', min: 15, max: 21, income: 0, expense: 0},
      {label: 'W4', min: 22, max: 31, income: 0, expense: 0},
    ];
    for (const tx of periodTransactions) {
      const day = Number(tx.date.slice(8, 10));
      const b = buckets.find((bk) => day >= bk.min && day <= bk.max) ?? buckets[3];
      if (tx.type === 'income') b.income += tx.amount;
      else b.expense += tx.amount;
    }
    return buckets.map(({label, income, expense}) => ({label, income, expense}));
  }, [mode, selectedYear, periodTransactions]);

  const expenseBreakdown: DonutSlice[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of periodTransactions) {
      if (tx.type === 'expense') {
        map.set(tx.categoryId, (map.get(tx.categoryId) ?? 0) + tx.amount);
      }
    }
    return Array.from(map.entries())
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
  }, [periodTransactions, categoryMap, settings.language]);

  const periodLabel = mode === 'monthly' ? selectedMonth : selectedYear;

  const handleExportCsv = () => {
    exportTransactionsToCsv(
      periodTransactions,
      categories,
      settings.currency,
      `vse-luxe-${periodLabel}`,
    );
  };

  const handleExportPdf = () => {
    exportReportToPdf({
      title: mode === 'monthly' ? 'Monthly Statement' : 'Annual Statement',
      periodLabel,
      currency: settings.currency,
      totalIncome: totals.income,
      totalExpense: totals.expense,
      transactions: periodTransactions,
      categories,
    });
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
          {t.reports.title}
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[44px] px-3.5 rounded-xl border border-neutral-200 dark:border-white/[0.12] bg-white/70 dark:bg-white/[0.04] text-xs font-semibold text-neutral-800 dark:text-[#F4F1EA] flex items-center gap-1.5 hover:border-[#D4AF37]/50 transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.reports.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="min-h-[44px] px-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#D4AF37]/15 whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            <span>{t.reports.exportPdf}</span>
          </button>
        </div>
      </div>

      {/* Mode & Period Picker */}
      <div className="luxe-glass rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-white/[0.05]">
          <button
            type="button"
            onClick={() => setMode('monthly')}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'monthly'
                ? 'bg-white dark:bg-[#1E1E24] text-neutral-900 dark:text-[#D4AF37] shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            {t.reports.monthlyView}
          </button>
          <button
            type="button"
            onClick={() => setMode('yearly')}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'yearly'
                ? 'bg-white dark:bg-[#1E1E24] text-neutral-900 dark:text-[#D4AF37] shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            {t.reports.yearlyView}
          </button>
        </div>

        {mode === 'monthly' ? (
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label={t.reports.selectMonth}
            className="min-h-[42px] px-3.5 rounded-xl text-xs font-mono-num bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA]"
          />
        ) : (
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label={t.reports.selectYear}
            className="min-h-[42px] px-4 rounded-xl text-xs font-mono-num bg-neutral-100/80 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA]"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Period Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="luxe-glass rounded-3xl p-5">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {t.reports.totalIncome}
          </span>
          <div className="mt-2 text-xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
            +{formatCurrency(totals.income, settings.currency)}
          </div>
        </div>
        <div className="luxe-glass rounded-3xl p-5">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {t.reports.totalExpense}
          </span>
          <div className="mt-2 text-xl font-bold font-mono-num text-rose-600 dark:text-rose-400">
            -{formatCurrency(totals.expense, settings.currency)}
          </div>
        </div>
        <div className="luxe-glass rounded-3xl p-5">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {t.reports.netSavings}
          </span>
          <div className="mt-2 text-xl font-bold font-mono-num text-[#B58E24] dark:text-[#D4AF37]">
            {formatCurrency(totals.net, settings.currency)}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 luxe-glass rounded-3xl p-6">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA] mb-4">
            {t.reports.incomeVsExpense} ({periodLabel})
          </h3>
          {periodTransactions.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-500 dark:text-neutral-400">
              {t.reports.noDataPeriod}
            </div>
          ) : (
            <CashflowChart
              data={trendData}
              currency={settings.currency}
              incomeLabel={t.transactionForm.income}
              expenseLabel={t.transactionForm.expense}
            />
          )}
        </div>

        <div className="lg:col-span-5 luxe-glass rounded-3xl p-6">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA] mb-4">
            {t.reports.categoryBreakdown}
          </h3>
          <DonutBreakdownChart
            slices={expenseBreakdown}
            currency={settings.currency}
            emptyLabel={t.reports.noDataPeriod}
            centerLabel={t.transactionForm.expense}
          />
        </div>
      </div>

      {/* Category Detailed Rows */}
      {expenseBreakdown.length > 0 && (
        <div className="luxe-glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA]">
              {t.reports.categoryBreakdown}
            </h3>
            <span className="text-xs font-mono-num text-neutral-500 dark:text-neutral-400">
              <Download className="w-3.5 h-3.5 inline mr-1" />
              {periodTransactions.length} {t.transactions.entriesCount}
            </span>
          </div>

          <div className="space-y-3.5">
            {expenseBreakdown.map((item) => {
              const cat = categoryMap.get(item.id);
              const pct = totals.expense > 0 ? Math.round((item.value / totals.expense) * 100) : 0;
              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                        style={{backgroundColor: `${item.color}22`, color: item.color}}
                      >
                        <CategoryIcon name={cat?.icon ?? 'layers'} className="w-3.5 h-3.5" />
                      </span>
                      <span className="font-medium text-neutral-800 dark:text-neutral-200 truncate">
                        {item.label}
                      </span>
                    </div>
                    <div className="font-mono-num shrink-0 flex items-center gap-3">
                      <span className="text-neutral-500 dark:text-neutral-400">{pct}%</span>
                      <span className="font-semibold text-neutral-900 dark:text-[#F4F1EA]">
                        {formatCurrency(item.value, settings.currency)}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-neutral-200 dark:bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{width: `${pct}%`, backgroundColor: item.color}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
};
