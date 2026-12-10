import {Pencil, Plus, Trash2, X} from 'lucide-react';
import React, {useState} from 'react';
import {useFinanceStore} from '../hooks/useFinanceStore';
import type {Category, CategoryIconName, TransactionType} from '../types/finance';
import {CATEGORY_COLOR_OPTIONS, CATEGORY_ICON_OPTIONS, CategoryIcon} from './CategoryIcon';

export const CategoryManagerModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({open, onClose}) => {
  const {categories, settings, t, addCategory, updateCategory, deleteCategory} =
    useFinanceStore();

  const [editing, setEditing] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [icon, setIcon] = useState<CategoryIconName>('utensils');
  const [color, setColor] = useState('#D4AF37');
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const openAdd = () => {
    setEditing(null);
    setName('');
    setType('expense');
    setIcon('sparkles');
    setColor('#D4AF37');
    setErrorMsg('');
    setFormOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setType(cat.type);
    setIcon(cat.icon);
    setColor(cat.color);
    setErrorMsg('');
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateCategory(editing.id, {name: name.trim(), type, icon, color});
    } else {
      addCategory({name: name.trim(), type, icon, color});
    }
    setFormOpen(false);
  };

  const handleDelete = (id: string) => {
    const res = deleteCategory(id);
    if (!res.ok) {
      setErrorMsg(t.categories.inUseWarning);
    } else {
      setErrorMsg('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/65 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-t-3xl lg:rounded-3xl bg-white dark:bg-[#121216] border border-neutral-200 dark:border-[#D4AF37]/20 shadow-2xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-white/[0.07]">
          <h3 className="text-base font-semibold text-neutral-900 dark:text-[#F4F1EA]">
            {t.categories.title}
          </h3>
          <div className="flex items-center gap-2">
            {!formOpen && (
              <button
                type="button"
                onClick={openAdd}
                className="min-h-[40px] px-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-xs font-bold flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.categories.addCategory}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs font-medium text-amber-700 dark:text-amber-300">
              {errorMsg}
            </div>
          )}

          {formOpen ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-white/[0.05]">
                {(['expense', 'income'] as const).map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setType(tp)}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold ${
                      type === tp
                        ? 'bg-white dark:bg-[#1E1E24] text-neutral-900 dark:text-[#D4AF37] shadow-sm'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {tp === 'expense' ? t.transactionForm.expense : t.transactionForm.income}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                  {t.categories.name}
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.categories.namePlaceholder}
                  className="w-full min-h-[44px] px-4 rounded-xl text-sm bg-neutral-50 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.1] text-neutral-900 dark:text-[#F4F1EA]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
                  {t.categories.icon}
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {CATEGORY_ICON_OPTIONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setIcon(ic)}
                      className={`min-h-[44px] rounded-xl border flex items-center justify-center transition-all ${
                        icon === ic
                          ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#D4AF37]'
                          : 'border-neutral-200 dark:border-white/[0.08] text-neutral-500'
                      }`}
                    >
                      <CategoryIcon name={ic} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-2">
                  {t.categories.color}
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {CATEGORY_COLOR_OPTIONS.map((clr) => (
                    <button
                      key={clr}
                      type="button"
                      onClick={() => setColor(clr)}
                      className={`w-9 h-9 rounded-full border-2 transition-transform ${
                        color === clr
                          ? 'border-neutral-900 dark:border-white scale-110'
                          : 'border-transparent'
                      }`}
                      style={{backgroundColor: clr}}
                      aria-label={clr}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 min-h-[44px] rounded-xl border border-neutral-200 dark:border-white/[0.1] text-sm font-medium text-neutral-700 dark:text-neutral-300"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B58E24] text-[#0A0A0D] text-sm font-bold"
                >
                  {t.categories.save}
                </button>
              </div>
            </form>
          ) : (
            <div className="divide-y divide-neutral-200/70 dark:divide-white/[0.06]">
              {categories.map((cat) => {
                const label =
                  settings.language === 'si' && cat.nameSi ? cat.nameSi : cat.name;
                return (
                  <div key={cat.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                        style={{backgroundColor: `${cat.color}22`, color: cat.color}}
                      >
                        <CategoryIcon name={cat.icon} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-900 dark:text-[#F4F1EA] truncate">
                          {label}
                        </p>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          {cat.type === 'income'
                            ? t.transactionForm.income
                            : t.transactionForm.expense}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        aria-label={t.transactions.edit}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-[#D4AF37]"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat.id)}
                        aria-label={t.transactions.delete}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-neutral-500 hover:text-rose-500"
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
      </div>
    </div>
  );
};
