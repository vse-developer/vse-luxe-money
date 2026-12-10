import {Banknote, CreditCard, Landmark, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useEffect, useMemo, useState} from 'react';
import {useFinanceStore} from '../hooks/useFinanceStore';
import type {AccountType, Transaction, TransactionType} from '../types/finance';
import {getTodayISO} from '../utils/format';
import {CategoryIcon} from './CategoryIcon';

interface TransactionModalProps {
  open: boolean;
  editingTransaction?: Transaction | null;
  onClose: () => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  editingTransaction,
  onClose,
}) => {
  const {categories, settings, t, addTransaction, updateTransaction} = useFinanceStore();

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [account, setAccount] = useState<AccountType>('bank');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type],
  );

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setCategoryId(editingTransaction.categoryId);
      setDate(editingTransaction.date);
      setAccount(editingTransaction.account);
      setNote(editingTransaction.note);
    } else {
      setType('expense');
      setAmount('');
      const firstExp = categories.find((c) => c.type === 'expense');
      setCategoryId(firstExp?.id ?? '');
      setDate(getTodayISO());
      setAccount('bank');
      setNote('');
    }
    setError('');
  }, [open, editingTransaction, categories]);

  // Keep category synced when switching income/expense
  useEffect(() => {
    if (!open) return;
    const valid = filteredCategories.some((c) => c.id === categoryId);
    if (!valid && filteredCategories.length > 0) {
      setCategoryId(filteredCategories[0].id);
    }
  }, [type, filteredCategories, categoryId, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError(t.transactionForm.amountRequired);
      return;
    }
    if (!categoryId) {
      setError(t.transactionForm.categoryRequired);
      return;
    }

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, {
        type,
        amount: numericAmount,
        categoryId,
        date,
        account,
        note: note.trim(),
      });
    } else {
      addTransaction({
        type,
        amount: numericAmount,
        categoryId,
        date,
        account,
        note: note.trim(),
      });
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center">
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{y: 40, opacity: 0}}
            animate={{y: 0, opacity: 1}}
            exit={{y: 40, opacity: 0}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            className="relative z-10 w-full max-w-lg rounded-t-3xl lg:rounded-3xl bg-white dark:bg-[#121216] border border-neutral-200 dark:border-[#D4AF37]/20 shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
          >
            <div className="lg:hidden w-10 h-1.5 rounded-full bg-neutral-300 dark:bg-neutral-700 mx-auto mt-3 shrink-0" />

            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-white/[0.07]">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-[#F4F1EA]">
                {editingTransaction ? t.transactionForm.editTitle : t.transactionForm.newTitle}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.common.close}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
              {/* Type segmented switch */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-neutral-100 dark:bg-white/[0.05]">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                    type === 'expense'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {t.transactionForm.expense}
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                    type === 'income'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {t.transactionForm.income}
                </button>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                  {t.transactionForm.amount} ({settings.currency})
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError('');
                  }}
                  placeholder="0.00"
                  className="w-full px-4 py-3.5 rounded-2xl text-2xl font-bold font-mono-num bg-neutral-50 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Category selector */}
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
                  {t.transactionForm.category}
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto pr-1">
                  {filteredCategories.map((cat) => {
                    const selected = categoryId === cat.id;
                    const label =
                      settings.language === 'si' && cat.nameSi ? cat.nameSi : cat.name;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryId(cat.id)}
                        className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl border text-center min-h-[68px] transition-all ${
                          selected
                            ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-neutral-900 dark:text-[#F4F1EA]'
                            : 'border-neutral-200 dark:border-white/[0.08] bg-neutral-50/80 dark:bg-white/[0.02] text-neutral-600 dark:text-neutral-400 hover:border-[#D4AF37]/40'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center"
                          style={{backgroundColor: `${cat.color}22`, color: cat.color}}
                        >
                          <CategoryIcon name={cat.icon} className="w-4 h-4" />
                        </span>
                        <span className="text-[11px] font-medium leading-tight line-clamp-1">
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Account & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                    {t.transactionForm.account}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        {id: 'cash', label: t.dashboard.accounts.cash, icon: Banknote},
                        {id: 'bank', label: t.dashboard.accounts.bank, icon: Landmark},
                        {id: 'card', label: t.dashboard.accounts.card, icon: CreditCard},
                      ] as const
                    ).map((acc) => {
                      const Icon = acc.icon;
                      const active = account === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setAccount(acc.id)}
                          className={`min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-all whitespace-nowrap ${
                            active
                              ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-neutral-900 dark:text-[#F4F1EA]'
                              : 'border-neutral-200 dark:border-white/[0.08] text-neutral-600 dark:text-neutral-400'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{acc.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                    {t.transactionForm.date}
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl text-sm bg-neutral-50 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                  {t.transactionForm.note}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.transactionForm.notePlaceholder}
                  className="w-full min-h-[44px] px-4 rounded-xl text-sm bg-neutral-50 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 min-h-[48px] rounded-xl border border-neutral-200 dark:border-white/[0.1] text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/[0.05] transition-colors"
                >
                  {t.transactionForm.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-sm font-bold shadow-lg shadow-[#D4AF37]/20 hover:brightness-105 active:scale-[0.99] transition-all"
                >
                  {editingTransaction ? t.transactionForm.update : t.transactionForm.save}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
