import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog, Modal } from '../components/Modal';
import { supabase } from '../lib/supabase';
import type { Budget } from '../lib/types';
import { MONTHS, currentMonth, currentYear, formatCurrency, isSameMonth, monthName } from '../lib/utils';

export function BudgetsPage() {
  const { budgets, categories, transactions, loading, reload } = useData();
  const toast = useToast();

  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [deleting, setDeleting] = useState<Budget | null>(null);

  const monthBudgets = useMemo(
    () => budgets.filter((b) => b.month === month && b.year === year),
    [budgets, month, year]
  );

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'expense' && isSameMonth(t.date, month, year))
      .forEach((t) => {
        if (t.category_id) map.set(t.category_id, (map.get(t.category_id) ?? 0) + Number(t.amount));
      });
    return map;
  }, [transactions, month, year]);

  const years = useMemo(() => {
    const set = new Set<number>(budgets.map((b) => b.year));
    set.add(currentYear());
    return Array.from(set).sort((a, b) => b - a);
  }, [budgets]);

  const handleDelete = async () => {
    if (!deleting) return;
    const { error } = await supabase.from('budgets').delete().eq('id', deleting.id);
    if (error) {
      toast.error('Erro ao excluir orçamento.');
    } else {
      toast.success('Orçamento excluído.');
      await reload();
    }
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">Orçamentos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Limites mensais por categoria</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className="input w-auto" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select className="input w-auto" value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> Novo orçamento
          </button>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
        </div>
      ) : monthBudgets.length === 0 ? (
        <div className="card p-10 text-center text-sm text-gray-500 dark:text-gray-400">
          Nenhum orçamento para {monthName(month)} de {year}.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {monthBudgets.map((b) => {
            const cat = categories.find((c) => c.id === b.category_id);
            const spent = spentByCategory.get(b.category_id) ?? 0;
            const pct = Math.min((spent / Number(b.amount)) * 100, 100);
            const over = spent > Number(b.amount);
            const near = !over && pct >= 80;
            const barColor = over ? 'bg-error-500' : near ? 'bg-warning-500' : 'bg-primary-500';
            return (
              <div key={b.id} className="card group p-5 transition hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{cat?.name ?? 'Categoria'}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatCurrency(spent)} de {formatCurrency(Number(b.amount))}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditing(b);
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-secondary-600 dark:hover:bg-gray-800"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleting(b)}
                      className="rounded-lg p-1.5 text-gray-400 transition hover:bg-error-50 hover:text-error-500 dark:hover:bg-gray-800"
                      aria-label="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-900 dark:text-gray-100">{Math.round(pct)}% usado</span>
                  {over ? (
                    <span className="flex items-center gap-1 font-semibold text-error-500">
                      <AlertTriangle className="h-3.5 w-3.5" /> Orçamento estourado
                    </span>
                  ) : near ? (
                    <span className="flex items-center gap-1 font-semibold text-warning-600 dark:text-warning-500">
                      <AlertTriangle className="h-3.5 w-3.5" /> Atenção: 80% do limite
                    </span>
                  ) : (
                    <span className="text-gray-500 dark:text-gray-400">No caminho certo</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BudgetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        month={month}
        year={year}
        onSaved={async () => {
          setModalOpen(false);
          await reload();
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Excluir orçamento"
        message="Esta ação não pode ser desfeita. Deseja continuar?"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

function BudgetModal({
  open,
  onClose,
  editing,
  month,
  year,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  editing: Budget | null;
  month: number;
  year: number;
  onSaved: () => void;
}) {
  const { categories } = useData();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [bMonth, setBMonth] = useState(month);
  const [bYear, setBYear] = useState(year);

  useEffect(() => {
    if (!open) return;
    setCategoryId(editing?.category_id ?? '');
    setAmount(editing ? String(editing.amount) : '');
    setBMonth(editing?.month ?? month);
    setBYear(editing?.year ?? year);
  }, [open, editing, month, year]);

  const expenseCategories = categories.filter((c) => c.type === 'expense' || c.type === 'both');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(',', '.'));
    if (!categoryId) {
      toast.error('Escolha uma categoria.');
      return;
    }
    if (!(value > 0)) {
      toast.error('O limite deve ser maior que zero.');
      return;
    }
    setBusy(true);
    const payload = { category_id: categoryId, amount: value, month: bMonth, year: bYear };
    const { error } = editing
      ? await supabase.from('budgets').update(payload).eq('id', editing.id)
      : await supabase.from('budgets').insert(payload);
    setBusy(false);
    if (error) {
      toast.error('Erro ao salvar orçamento.');
      return;
    }
    toast.success(editing ? 'Orçamento atualizado.' : 'Orçamento criado.');
    onSaved();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar orçamento' : 'Novo orçamento'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Categoria</label>
          <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Escolha uma categoria</option>
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Limite mensal (R$)</label>
          <input className="input" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Mês</label>
            <select className="input" value={bMonth} onChange={(e) => setBMonth(Number(e.target.value))}>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Ano</label>
            <input className="input" type="number" value={bYear} onChange={(e) => setBYear(Number(e.target.value))} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancelar
          </button>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Salvar
          </button>
        </div>
      </form>
    </Modal>
  );
}
