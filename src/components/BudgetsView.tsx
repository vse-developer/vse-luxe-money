import {AlertOctagon, AlertTriangle, CheckCircle2, Pencil, Plus, Trash2, X} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useMemo, useState} from 'react';
import {useFinanceStore} from '../hooks/useFinanceStore';
import {formatCurrency, getCurrentMonthKey, getMonthKey} from '../utils/format';
import {CategoryIcon} from './CategoryIcon';

export const BudgetsView: React.FC = () => {
  const {budgets, categories, transactions, settings, t, upsertBudget, deleteBudget} =
    useFinanceStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [limitInput, setLimitInput] = useState('');

  const currentMonth = getCurrentMonthKey();
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories],
  );
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const spendingByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === currentMonth) {
        map.set(tx.categoryId, (map.get(tx.categoryId) ?? 0) + tx.amount);
      }
    }
    return map;
  }, [transactions, currentMonth]);

  const enrichedBudgets = useMemo(
    () =>
      budgets.map((b) => {
        const cat = categoryMap.get(b.categoryId);
        const spent = spendingByCategory.get(b.categoryId) ?? 0;
        const pct = b.monthlyLimit > 0 ? Math.round((spent / b.monthlyLimit) * 100) : 0;
        return {budget: b, cat, spent, pct};
      }),
    [budgets, categoryMap, spendingByCategory],
  );

  const totals = useMemo(() => {
    const totalLimit = enrichedBudgets.reduce((s, x) => s + x.budget.monthlyLimit, 0);
    const totalSpent = enrichedBudgets.reduce((s, x) => s + x.spent, 0);
    return {totalLimit, totalSpent};
  }, [enrichedBudgets]);

  const openCreateModal = () => {
    const unbudgeted = expenseCategories.find(
      (c) => !budgets.some((b) => b.categoryId === c.id),
    );
    setSelectedCatId(unbudgeted?.id ?? expenseCategories[0]?.id ?? '');
    setLimitInput('');
    setModalOpen(true);
  };

  const openEditModal = (categoryId: string, currentLimit: number) => {
    setSelectedCatId(categoryId);
    setLimitInput(String(currentLimit));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(limitInput);
    if (!selectedCatId || !Number.isFinite(val) || val <= 0) return;
    upsertBudget(selectedCatId, val);
    setModalOpen(false);
  };

  return (
    <motion.div
      initial={{opacity: 0, y: 8}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.25}}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-[#F4F1EA]">
            {t.budgets.title}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {t.budgets.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#D4AF37]/15 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.budgets.setLimit}</span>
        </button>
      </div>

      {/* Overview KPI strip */}
      <div className="grid grid-cols-2 gap-4">
        <div className="luxe-glass rounded-3xl p-5">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {t.budgets.totalBudgeted}
          </span>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono-num text-neutral-900 dark:text-[#F4F1EA]">
            {formatCurrency(totals.totalLimit, settings.currency)}
          </div>
        </div>
        <div className="luxe-glass rounded-3xl p-5">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {t.budgets.totalSpent}
          </span>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono-num text-[#B58E24] dark:text-[#D4AF37]">
            {formatCurrency(totals.totalSpent, settings.currency)}
          </div>
        </div>
      </div>

      {/* Budget Cards */}
      {enrichedBudgets.length === 0 ? (
        <div className="luxe-glass rounded-3xl p-10 text-center space-y-4">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">{t.budgets.noBudgets}</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>{t.budgets.createFirst}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {enrichedBudgets.map(({budget, cat, spent, pct}) => {
            const isExceeded = pct >= 100;
            const isWarning = pct >= 80 && pct < 100;
            const clampedPct = Math.min(100, pct);
            const remaining = budget.monthlyLimit - spent;
            const catLabel =
              settings.language === 'si' && cat?.nameSi
                ? cat.nameSi
                : (cat?.name ?? 'Category');

            return (
              <div key={budget.id} className="luxe-glass rounded-3xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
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
                      <h3 className="text-sm font-semibold text-neutral-900 dark:text-[#F4F1EA] truncate">
                        {catLabel}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5 text-xs">
                        {isExceeded ? (
                          <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                            <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.budgets.exceeded100} ({pct}%)</span>
                          </span>
                        ) : isWarning ? (
                          <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.budgets.warning80} ({pct}%)</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.budgets.onTrack} ({pct}%)</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(budget.categoryId, budget.monthlyLimit)}
                      aria-label={t.budgets.editLimit}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-[#D4AF37] transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBudget(budget.id)}
                      aria-label={t.budgets.removeLimit}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 rounded-full bg-neutral-200 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isExceeded
                        ? 'bg-rose-500'
                        : isWarning
                          ? 'bg-amber-500'
                          : 'bg-gradient-to-r from-[#D4AF37] to-[#F3D574]'
                    }`}
                    style={{width: `${clampedPct}%`}}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-mono-num">
                  <span className="text-neutral-600 dark:text-neutral-400">
                    {t.budgets.spent}:{' '}
                    <strong className="text-neutral-900 dark:text-[#F4F1EA]">
                      {formatCurrency(spent, settings.currency)}
                    </strong>
                  </span>
                  <span
                    className={
                      remaining < 0
                        ? 'text-rose-600 dark:text-rose-400 font-semibold'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }
                  >
                    {remaining < 0 ? t.budgets.overBy : t.budgets.remaining}:{' '}
                    {formatCurrency(Math.abs(remaining), settings.currency)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Set / Edit Budget Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-[#D4AF37]/20 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-neutral-900 dark:text-[#F4F1EA]">
                {t.budgets.setLimit}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-neutral-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                  {t.budgets.selectCategory}
                </label>
                <select
                  value={selectedCatId}
                  onChange={(e) => setSelectedCatId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl text-sm bg-neutral-50 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA]"
                >
                  {expenseCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {settings.language === 'si' && c.nameSi ? c.nameSi : c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                  {t.budgets.monthlyLimit} ({settings.currency})
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={limitInput}
                  onChange={(e) => setLimitInput(e.target.value)}
                  placeholder="25000"
                  className="w-full min-h-[48px] px-4 rounded-xl text-lg font-bold font-mono-num bg-neutral-50 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA]"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 min-h-[44px] rounded-xl border border-neutral-200 dark:border-white/[0.1] text-sm font-medium text-neutral-700 dark:text-neutral-300"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-sm font-bold"
                >
                  {t.budgets.saveBudget}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};
