import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Pencil, Plus, RotateCcw, Trash2, Trophy } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog, Modal } from '../components/Modal';
import { DynamicIcon, ICON_NAMES } from '../components/DynamicIcon';
import { supabase } from '../lib/supabase';
import type { Goal } from '../lib/types';
import { formatCurrency, formatDate } from '../lib/utils';

const COLOR_PALETTE = ['#10b981', '#0ea5e9', '#f97316', '#8b5cf6', '#ef4444', '#ec4899', '#eab308', '#14b8a6'];

export function GoalsPage() {
  const { goals, loading, reload } = useData();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);
  const [addingTo, setAddingTo] = useState<Goal | null>(null);

  const inProgress = goals.filter((g) => !g.completed);
  const completed = goals.filter((g) => g.completed);

  const toggleComplete = async (g: Goal) => {
    const { error } = await supabase
      .from('goals')
      .update({ completed: !g.completed, current_amount: !g.completed ? g.target_amount : g.current_amount })
      .eq('id', g.id);
    if (error) {
      toast.error('Erro ao atualizar meta.');
      return;
    }
    toast.success(!g.completed ? 'Meta concluída! Parabéns.' : 'Meta reaberta.');
    await reload();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const { error } = await supabase.from('goals').delete().eq('id', deleting.id);
    if (error) {
      toast.error('Erro ao excluir meta.');
    } else {
      toast.success('Meta excluída.');
      await reload();
    }
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">Metas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Objetivos financeiros</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Nova meta
        </button>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
        </div>
      ) : (
        <>
          <section>
            <h2 className="mb-3 text-base font-bold text-gray-900 dark:text-gray-100">Em andamento</h2>
            {inProgress.length === 0 ? (
              <div className="card p-8 text-center text-sm text-gray-500 dark:text-gray-400">
                Nenhuma meta em andamento.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {inProgress.map((g) => (
                  <GoalCard key={g.id} goal={g} onEdit={() => { setEditing(g); setModalOpen(true); }} onDelete={() => setDeleting(g)} onToggle={() => toggleComplete(g)} onAdd={() => setAddingTo(g)} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 text-base font-bold text-gray-900 dark:text-gray-100">Concluídas</h2>
            {completed.length === 0 ? (
              <div className="card p-8 text-center text-sm text-gray-500 dark:text-gray-400">
                Nenhuma meta concluída ainda.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {completed.map((g) => (
                  <GoalCard key={g.id} goal={g} onEdit={() => { setEditing(g); setModalOpen(true); }} onDelete={() => setDeleting(g)} onToggle={() => toggleComplete(g)} onAdd={() => setAddingTo(g)} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <GoalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        onSaved={async () => {
          setModalOpen(false);
          await reload();
        }}
      />

      <AddValueModal
        goal={addingTo}
        onClose={() => setAddingTo(null)}
        onSaved={async () => {
          setAddingTo(null);
          await reload();
        }}
      />

      <ConfirmDialog
        open={!!deleting}
        title="Excluir meta"
        message="Esta ação não pode ser desfeita. Deseja continuar?"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

function GoalCard({
  goal,
  onEdit,
  onDelete,
  onToggle,
  onAdd,
}: {
  goal: Goal;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
  onAdd: () => void;
}) {
  const pct = Math.min((Number(goal.current_amount) / Number(goal.target_amount)) * 100, 100);
  return (
    <div className="card group p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: goal.color }}
          >
            <DynamicIcon name={goal.icon} className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{goal.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatCurrency(Number(goal.current_amount))} de {formatCurrency(Number(goal.target_amount))}
              {goal.target_date ? ` · até ${formatDate(goal.target_date)}` : ''}
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          {goal.completed ? (
            <button
              onClick={onToggle}
              className="rounded-lg p-1.5 text-warning-600 transition hover:bg-warning-50 dark:hover:bg-gray-800"
              aria-label="Reabrir meta"
              title="Reabrir"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={onToggle}
              className="rounded-lg p-1.5 text-gray-400 transition hover:bg-warning-50 hover:text-warning-600 dark:hover:bg-gray-800"
              aria-label="Concluir meta"
              title="Concluir"
            >
              <Trophy className="h-4 w-4" />
            </button>
          )}
          <button onClick={onEdit} className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-secondary-600 dark:hover:bg-gray-800" aria-label="Editar">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={onDelete} className="rounded-lg p-1.5 text-gray-400 transition hover:bg-error-50 hover:text-error-500 dark:hover:bg-gray-800" aria-label="Excluir">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: goal.color }} />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs font-bold text-gray-900 dark:text-gray-100">{Math.round(pct)}%</span>
        {!goal.completed && (
          <button onClick={onAdd} className="btn-ghost px-3 py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Adicionar valor
          </button>
        )}
      </div>
    </div>
  );
}

function GoalModal({
  open,
  onClose,
  editing,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  editing: Goal | null;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [color, setColor] = useState(COLOR_PALETTE[0]);
  const [icon, setIcon] = useState('Target');

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setTarget(editing ? String(editing.target_amount) : '');
    setCurrent(editing ? String(editing.current_amount) : '0');
    setTargetDate(editing?.target_date ?? '');
    setColor(editing?.color ?? COLOR_PALETTE[0]);
    setIcon(editing?.icon ?? 'Target');
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const targetValue = Number(target.replace(',', '.'));
    if (!name.trim()) {
      toast.error('Informe um nome.');
      return;
    }
    if (!(targetValue > 0)) {
      toast.error('O valor alvo deve ser maior que zero.');
      return;
    }
    setBusy(true);
    const payload = {
      name: name.trim(),
      target_amount: targetValue,
      current_amount: Number(current.replace(',', '.')) || 0,
      target_date: targetDate || null,
      color,
      icon,
    };
    const { error } = editing
      ? await supabase.from('goals').update(payload).eq('id', editing.id)
      : await supabase.from('goals').insert(payload);
    setBusy(false);
    if (error) {
      toast.error('Erro ao salvar meta.');
      return;
    }
    toast.success(editing ? 'Meta atualizada.' : 'Meta criada.');
    onSaved();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar meta' : 'Nova meta'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Nome</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Viagem de férias" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Valor alvo (R$)</label>
            <input className="input" type="number" min="0" step="0.01" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="0,00" />
          </div>
          <div>
            <label className="label">Valor atual (R$)</label>
            <input className="input" type="number" min="0" step="0.01" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Data limite (opcional)</label>
          <input className="input" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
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
        <div>
          <label className="label">Ícone</label>
          <div className="grid max-h-36 grid-cols-6 gap-2 overflow-y-auto rounded-xl border border-gray-200 p-2 dark:border-gray-700 sm:grid-cols-8">
            {ICON_NAMES.map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => setIcon(n)}
                aria-label={n}
                className={`flex h-9 items-center justify-center rounded-lg transition ${
                  icon === n ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <DynamicIcon name={n} className="h-4 w-4" />
              </button>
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

function AddValueModal({
  goal,
  onClose,
  onSaved,
}: {
  goal: Goal | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setValue('');
  }, [goal]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!goal) return;
    const v = Number(value.replace(',', '.'));
    if (!(v > 0)) {
      toast.error('Informe um valor maior que zero.');
      return;
    }
    setBusy(true);
    const newAmount = Number(goal.current_amount) + v;
    const completed = newAmount >= Number(goal.target_amount);
    const { error } = await supabase
      .from('goals')
      .update({ current_amount: newAmount, completed })
      .eq('id', goal.id);
    setBusy(false);
    if (error) {
      toast.error('Erro ao adicionar valor.');
      return;
    }
    toast.success(completed ? 'Meta concluída! Parabéns.' : 'Valor adicionado.');
    onSaved();
  };

  return (
    <Modal open={!!goal} onClose={onClose} title={`Adicionar valor — ${goal?.name ?? ''}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Valor a adicionar (R$)</label>
          <input className="input" type="number" min="0" step="0.01" value={value} onChange={(e) => setValue(e.target.value)} placeholder="0,00" />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancelar
          </button>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Adicionar
          </button>
        </div>
      </form>
    </Modal>
  );
}
