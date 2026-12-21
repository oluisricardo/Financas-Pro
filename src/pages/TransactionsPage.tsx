import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Download, Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog, Modal } from '../components/Modal';
import { DynamicIcon } from '../components/DynamicIcon';
import { supabase } from '../lib/supabase';
import type { Transaction, TransactionType } from '../lib/types';
import {
  MONTHS,
  categoryLabel,
  currentMonth,
  currentYear,
  exportToCSV,
  formatCurrency,
  formatDate,
  todayISO,
} from '../lib/utils';

interface Filters {
  search: string;
  type: 'all' | TransactionType;
  recurring: 'all' | 'fixed' | 'oneoff';
  categoryId: string;
  month: number | 'all';
  year: number | 'all';
}

export function TransactionsPage() {
  const { transactions, categories, accounts, loading, reload } = useData();
  const toast = useToast();

  const [filters, setFilters] = useState<Filters>({
    search: '',
    type: 'all',
    recurring: 'all',
    categoryId: 'all',
    month: currentMonth(),
    year: currentYear(),
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [busy, setBusy] = useState(false);

  const years = useMemo(() => {
    const set = new Set<number>(transactions.map((t) => Number(t.date.slice(0, 4))));
    set.add(currentYear());
    return Array.from(set).sort((a, b) => b - a);
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filters.search && !t.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.recurring === 'fixed' && !t.is_recurring) return false;
      if (filters.recurring === 'oneoff' && t.is_recurring) return false;
      if (filters.categoryId !== 'all' && t.category_id !== filters.categoryId) return false;
      const [y, m] = t.date.split('-').map(Number);
      if (filters.month !== 'all' && m !== filters.month) return false;
      if (filters.year !== 'all' && y !== filters.year) return false;
      return true;
    });
  }, [transactions, filters]);

  const income = filtered.filter((t) => t.type === 'income').reduce((a, t) => a + Number(t.amount), 0);
  const expense = filtered.filter((t) => t.type === 'expense').reduce((a, t) => a + Number(t.amount), 0);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (t: Transaction) => {
    setEditing(t);
    setModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const ids = deleting.recurring_group_id
      ? transactions
          .filter((t) => t.recurring_group_id === deleting.recurring_group_id)
          .map((t) => t.id)
      : [deleting.id];
    const { error } = await supabase.from('transactions').delete().in('id', ids);
    setBusy(false);
    if (error) {
      toast.error('Erro ao excluir transação.');
    } else {
      toast.success('Transação excluída.');
      await reload();
    }
    setDeleting(null);
  };

  const exportCSV = () => {
    const rows: (string | number)[][] = [['Título', 'Tipo', 'Categoria', 'Conta', 'Valor', 'Data', 'Fixa']];
    filtered.forEach((t) =>
      rows.push([
        t.title,
        t.type === 'income' ? 'Receita' : 'Despesa',
        categoryLabel(categories, t.category_id),
        accounts.find((a) => a.id === t.account_id)?.name ?? '—',
        Number(t.amount),
        formatDate(t.date),
        t.is_recurring ? 'Sim' : 'Não',
      ])
    );
    exportToCSV('transacoes.csv', rows);
    toast.success('CSV exportado.');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">Transações</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{filtered.length} transações encontradas</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-ghost">
            <Download className="h-4 w-4" /> Exportar CSV
          </button>
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Nova transação
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Receitas</p>
          <p className="mt-1 text-lg font-extrabold text-primary-600 dark:text-primary-400">{formatCurrency(income)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Despesas</p>
          <p className="mt-1 text-lg font-extrabold text-error-500">{formatCurrency(expense)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Saldo</p>
          <p className="mt-1 text-lg font-extrabold text-gray-900 dark:text-gray-100">{formatCurrency(income - expense)}</p>
        </div>
      </div>

      <div className="card space-y-3 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Buscar por título..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="input w-auto min-w-36"
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value as Filters['type'] })}
          >
            <option value="all">Tipo: todos</option>
            <option value="income">Receitas</option>
            <option value="expense">Despesas</option>
          </select>
          <select
            className="input w-auto min-w-36"
            value={filters.recurring}
            onChange={(e) => setFilters({ ...filters, recurring: e.target.value as Filters['recurring'] })}
          >
            <option value="all">Recorrência: todas</option>
            <option value="fixed">Fixas</option>
            <option value="oneoff">Avulsas</option>
          </select>
          <select
            className="input w-auto min-w-40"
            value={filters.categoryId}
            onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
          >
            <option value="all">Categoria: todas</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="input w-auto min-w-32"
            value={String(filters.month)}
            onChange={(e) => setFilters({ ...filters, month: e.target.value === 'all' ? 'all' : Number(e.target.value) })}
          >
            <option value="all">Mês: todos</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select
            className="input w-auto min-w-28"
            value={String(filters.year)}
            onChange={(e) => setFilters({ ...filters, year: e.target.value === 'all' ? 'all' : Number(e.target.value) })}
          >
            <option value="all">Ano: todos</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
            Nenhuma transação encontrada com os filtros atuais.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.map((t) => (
              <li key={t.id} className="group flex items-center gap-3 px-4 py-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${
                    t.type === 'income' ? 'bg-primary-500' : 'bg-error-500'
                  }`}
                >
                  <DynamicIcon
                    name={categories.find((c) => c.id === t.category_id)?.icon ?? 'Circle'}
                    className="h-4 w-4"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {t.title}
                    {t.is_recurring && (
                      <span className="rounded-full bg-secondary-100 px-2 py-0.5 text-[10px] font-bold uppercase text-secondary-700 dark:bg-secondary-900/40 dark:text-secondary-300">
                        Fixa
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                    {categoryLabel(categories, t.category_id)} · {formatDate(t.date)}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-sm font-bold ${t.type === 'income' ? 'text-primary-600 dark:text-primary-400' : 'text-error-500'}`}
                >
                  {t.type === 'income' ? '+' : '-'}
                  {formatCurrency(Number(t.amount))}
                </span>
                <div className="flex shrink-0 gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                  <button
                    onClick={() => openEdit(t)}
                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-secondary-600 dark:hover:bg-gray-800"
                    aria-label="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleting(t)}
                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-error-50 hover:text-error-500 dark:hover:bg-gray-800"
                    aria-label="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        onSaved={async () => {
          setModalOpen(false);
          await reload();
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Excluir transação"
        message={
          deleting?.recurring_group_id
            ? 'Esta é uma transação fixa. Excluir remove todas as réplicas dos próximos 12 meses. Deseja continuar?'
            : 'Esta ação não pode ser desfeita. Deseja continuar?'
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
      {busy && null}
    </div>
  );
}

function TransactionModal({
  open,
  onClose,
  editing,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  editing: Transaction | null;
  onSaved: () => void;
}) {
  const { categories, accounts } = useData();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(editing?.title ?? '');
    setAmount(editing ? String(editing.amount) : '');
    setType(editing?.type ?? 'expense');
    setCategoryId(editing?.category_id ?? '');
    setAccountId(editing?.account_id ?? accounts[0]?.id ?? '');
    setDate(editing?.date ?? todayISO());
    setNotes(editing?.notes ?? '');
    setIsRecurring(editing?.is_recurring ?? false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing?.id]);

  const visibleCategories = categories.filter((c) => c.type === 'both' || c.type === type);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(',', '.'));
    if (!title.trim()) {
      toast.error('Informe um título.');
      return;
    }
    if (!(value > 0)) {
      toast.error('O valor deve ser maior que zero.');
      return;
    }

    setBusy(true);
    const payload = {
      title: title.trim(),
      amount: value,
      type,
      category_id: categoryId || null,
      account_id: accountId || null,
      date,
      notes: notes.trim() || null,
      is_recurring: isRecurring,
    };

    if (editing) {
      const { error } = await supabase.from('transactions').update(payload).eq('id', editing.id);
      setBusy(false);
      if (error) {
        toast.error('Erro ao salvar transação.');
        return;
      }
      toast.success('Transação atualizada.');
      onSaved();
      return;
    }

    if (isRecurring) {
      const groupId = crypto.randomUUID();
      const rows = Array.from({ length: 12 }, (_, i) => {
        const d = new Date(`${date}T12:00:00`);
        d.setMonth(d.getMonth() + i);
        const iso = `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`;
        return { ...payload, recurring_group_id: groupId, date: iso };
      });
      const { error } = await supabase.from('transactions').insert(rows);
      setBusy(false);
      if (error) {
        toast.error('Erro ao criar transação fixa.');
        return;
      }
      toast.success('Transação fixa criada para os próximos 12 meses.');
      onSaved();
      return;
    }

    const { error } = await supabase.from('transactions').insert(payload);
    setBusy(false);
    if (error) {
      toast.error('Erro ao criar transação.');
      return;
    }
    toast.success('Transação criada.');
    onSaved();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar transação' : 'Nova transação'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {(['expense', 'income'] as const).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setType(t)}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                type === t
                  ? t === 'income'
                    ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                    : 'border-error-500 bg-error-50 text-error-600 dark:bg-error-900/30 dark:text-error-400'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400'
              }`}
            >
              {t === 'income' ? 'Receita' : 'Despesa'}
            </button>
          ))}
        </div>
        <div>
          <label className="label">Título</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Mercado" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Valor (R$)</label>
            <input className="input" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00" />
          </div>
          <div>
            <label className="label">Data</label>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Categoria</label>
            <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Sem categoria</option>
              {visibleCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Conta</label>
            <select className="input" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              <option value="">Sem conta</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Observações</label>
          <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          <input type="checkbox" className="h-4 w-4 accent-primary-500" checked={isRecurring} onChange={(e) => setIsRecurring(e.target.checked)} disabled={!!editing} />
          Fixa (mensal) — replica por 12 meses
        </label>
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
