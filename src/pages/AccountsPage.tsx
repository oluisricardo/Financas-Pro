import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeftRight, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog, Modal } from '../components/Modal';
import { supabase } from '../lib/supabase';
import type { Account, AccountType, Transfer } from '../lib/types';
import { formatCurrency, formatDate, todayISO, totalBalance } from '../lib/utils';

const COLOR_PALETTE = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ef4444', '#0ea5e9', '#ec4899', '#14b8a6'];

const TYPE_LABELS: Record<AccountType, string> = {
  bank: 'Banco',
  wallet: 'Carteira',
  credit: 'Crédito',
  savings: 'Poupança',
  investment: 'Investimento',
};

export function AccountsPage() {
  const { accounts, transfers, loading, reload } = useData();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [deleting, setDeleting] = useState<Account | null>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [deletingTransfer, setDeletingTransfer] = useState<Transfer | null>(null);

  const handleDelete = async () => {
    if (!deleting) return;
    const { error } = await supabase.from('accounts').delete().eq('id', deleting.id);
    if (error) {
      toast.error('Erro ao excluir conta.');
    } else {
      toast.success('Conta excluída.');
      await reload();
    }
    setDeleting(null);
  };

  const handleDeleteTransfer = async () => {
    if (!deletingTransfer) return;
    const { error } = await supabase.from('transfers').delete().eq('id', deletingTransfer.id);
    if (error) {
      toast.error('Erro ao excluir transferência.');
    } else {
      toast.success('Transferência excluída. Os saldos não foram alterados.');
      await reload();
    }
    setDeletingTransfer(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">Contas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Saldo total: <span className="font-bold text-primary-600 dark:text-primary-400">{formatCurrency(totalBalance(accounts))}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setTransferOpen(true)} className="btn-secondary" disabled={accounts.length < 2}>
            <ArrowLeftRight className="h-4 w-4" /> Transferir
          </button>
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> Nova conta
          </button>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
        </div>
      ) : accounts.length === 0 ? (
        <div className="card p-10 text-center text-sm text-gray-500 dark:text-gray-400">
          Nenhuma conta cadastrada ainda.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((a) => (
            <div key={a.id} className="card group relative overflow-hidden p-5 transition hover:shadow-md">
              <div className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: a.color }} />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{a.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{TYPE_LABELS[a.type]}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditing(a);
                      setModalOpen(true);
                    }}
                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-secondary-600 dark:hover:bg-gray-800"
                    aria-label="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleting(a)}
                    className="rounded-lg p-1.5 text-gray-400 transition hover:bg-error-50 hover:text-error-500 dark:hover:bg-gray-800"
                    aria-label="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
                {formatCurrency(Number(a.balance))}
              </p>
            </div>
          ))}
        </div>
      )}

      <section className="card p-5">
        <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">Últimas transferências</h2>
        {transfers.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">Nenhuma transferência realizada.</p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {transfers.slice(0, 8).map((t) => {
              const from = accounts.find((a) => a.id === t.from_account_id)?.name ?? '—';
              const to = accounts.find((a) => a.id === t.to_account_id)?.name ?? '—';
              return (
                <li key={t.id} className="group flex items-center gap-3 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary-100 text-secondary-600 dark:bg-secondary-900/40 dark:text-secondary-300">
                    <ArrowLeftRight className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {from} → {to}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(t.date)}</p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-secondary-600 dark:text-secondary-400">
                    {formatCurrency(Number(t.amount))}
                  </span>
                  <button
                    onClick={() => setDeletingTransfer(t)}
                    className="shrink-0 rounded-lg p-1.5 text-gray-400 transition hover:bg-error-50 hover:text-error-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 dark:hover:bg-gray-800"
                    aria-label="Excluir transferência"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <AccountModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        onSaved={async () => {
          setModalOpen(false);
          await reload();
        }}
      />

      <TransferModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        onSaved={async () => {
          setTransferOpen(false);
          await reload();
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Excluir conta"
        message="As transações vinculadas ficarão sem conta. Deseja continuar?"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />

      <ConfirmDialog
        open={!!deletingTransfer}
        title="Excluir registro"
        message="O histórico da transferência será removido, mas os saldos das contas não serão revertidos. Deseja continuar?"
        onConfirm={handleDeleteTransfer}
        onCancel={() => setDeletingTransfer(null)}
      />
    </div>
  );
}

function AccountModal({
  open,
  onClose,
  editing,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  editing: Account | null;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('bank');
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState(COLOR_PALETTE[0]);

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setType(editing?.type ?? 'bank');
    setBalance(editing ? String(editing.balance) : '');
    setColor(editing?.color ?? COLOR_PALETTE[0]);
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Informe um nome.');
      return;
    }
    const value = Number(balance.replace(',', '.'));
    if (Number.isNaN(value)) {
      toast.error('Saldo inicial inválido.');
      return;
    }
    setBusy(true);
    const payload = { name: name.trim(), type, balance: value, color };
    const { error } = editing
      ? await supabase.from('accounts').update(payload).eq('id', editing.id)
      : await supabase.from('accounts').insert(payload);
    setBusy(false);
    if (error) {
      toast.error('Erro ao salvar conta.');
      return;
    }
    toast.success(editing ? 'Conta atualizada.' : 'Conta criada.');
    onSaved();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar conta' : 'Nova conta'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Nome</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Banco Principal" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Tipo</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value as AccountType)}>
              {(Object.keys(TYPE_LABELS) as AccountType[]).map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Saldo {editing ? 'atual' : 'inicial'} (R$)</label>
            <input className="input" type="number" step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)} placeholder="0,00" />
          </div>
        </div>
        <div>
          <label className="label">Cor</label>
          <div className="flex flex-wrap gap-2">
            {COLOR_PALETTE.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setColor(c)}
                aria-label={`Cor ${c}`}
                className={`h-8 w-8 rounded-full transition ${color === c ? 'ring-2 ring-gray-900 ring-offset-2 dark:ring-white dark:ring-offset-gray-900' : ''}`}
                style={{ backgroundColor: c }}
              />
            ))}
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

function TransferModal({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { accounts } = useData();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setFromId(accounts[0]?.id ?? '');
    setToId(accounts[1]?.id ?? '');
    setAmount('');
    setDate(todayISO());
    setNotes('');
  }, [open, accounts]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(',', '.'));
    if (!fromId || !toId) {
      toast.error('Escolha as duas contas.');
      return;
    }
    if (fromId === toId) {
      toast.error('Escolha contas diferentes.');
      return;
    }
    if (!(value > 0)) {
      toast.error('O valor deve ser maior que zero.');
      return;
    }

    setBusy(true);
    const from = accounts.find((a) => a.id === fromId);
    const to = accounts.find((a) => a.id === toId);
    if (!from || !to) {
      setBusy(false);
      toast.error('Contas não encontradas.');
      return;
    }

    const { error: transferError } = await supabase.from('transfers').insert({
      from_account_id: fromId,
      to_account_id: toId,
      amount: value,
      date,
      notes: notes.trim() || null,
    });
    if (transferError) {
      setBusy(false);
      toast.error('Erro ao registrar transferência.');
      return;
    }

    const [fromRes, toRes] = await Promise.all([
      supabase.from('accounts').update({ balance: Number(from.balance) - value }).eq('id', fromId),
      supabase.from('accounts').update({ balance: Number(to.balance) + value }).eq('id', toId),
    ]);
    setBusy(false);
    if (fromRes.error || toRes.error) {
      toast.error('Transferência registrada, mas houve erro ao atualizar os saldos.');
      await reloadSafe();
      return;
    }
    toast.success('Transferência realizada.');
    onSaved();
  };

  const reloadSafe = async () => {
    await onSaved();
  };

  return (
    <Modal open={open} onClose={onClose} title="Transferir entre contas">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">De</label>
            <select className="input" value={fromId} onChange={(e) => setFromId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Para</label>
            <select className="input" value={toId} onChange={(e) => setToId(e.target.value)}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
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
        <div>
          <label className="label">Observações</label>
          <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancelar
          </button>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Transferir
          </button>
        </div>
      </form>
    </Modal>
  );
}
