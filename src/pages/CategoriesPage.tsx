import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog, Modal } from '../components/Modal';
import { DynamicIcon, ICON_NAMES } from '../components/DynamicIcon';
import { supabase } from '../lib/supabase';
import type { Category, CategoryType } from '../lib/types';

const COLOR_PALETTE = [
  '#10b981', '#0ea5e9', '#f97316', '#8b5cf6', '#ef4444', '#14b8a6',
  '#ec4899', '#eab308', '#3b82f6', '#22c55e', '#f43f5e', '#6b7280',
];

const TYPE_LABELS: Record<CategoryType, string> = {
  income: 'Receita',
  expense: 'Despesa',
  both: 'Ambos',
};

export function CategoriesPage() {
  const { categories, loading, reload } = useData();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const handleDelete = async () => {
    if (!deleting) return;
    const { error } = await supabase.from('categories').delete().eq('id', deleting.id);
    if (error) {
      toast.error('Erro ao excluir categoria.');
    } else {
      toast.success('Categoria excluída.');
      await reload();
    }
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">Categorias</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Organize suas receitas e despesas</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Nova categoria
        </button>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <div key={c.id} className="card group p-4 transition hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: c.color }}
                >
                  <DynamicIcon name={c.icon} className="h-5 w-5" />
                </div>
                {c.is_custom ? (
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditing(c);
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-secondary-600 dark:hover:bg-gray-800"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleting(c)}
                      className="rounded-lg p-1.5 text-gray-400 transition hover:bg-error-50 hover:text-error-500 dark:hover:bg-gray-800"
                      aria-label="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <Lock className="h-4 w-4 shrink-0 text-gray-300 dark:text-gray-600" aria-label="Predefinida" />
                )}
              </div>
              <p className="mt-3 truncate text-sm font-bold text-gray-900 dark:text-gray-100">{c.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{TYPE_LABELS[c.type]}</p>
            </div>
          ))}
        </div>
      )}

      <CategoryModal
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
        title="Excluir categoria"
        message="As transações desta categoria ficarão sem categoria. Deseja continuar?"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

function CategoryModal({
  open,
  onClose,
  editing,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  editing: Category | null;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLOR_PALETTE[0]);
  const [icon, setIcon] = useState('Circle');
  const [type, setType] = useState<CategoryType>('expense');

  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setColor(editing?.color ?? COLOR_PALETTE[0]);
    setIcon(editing?.icon ?? 'Circle');
    setType(editing?.type ?? 'expense');
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Informe um nome.');
      return;
    }
    setBusy(true);
    const payload = { name: name.trim(), color, icon, type, is_custom: true };
    const { error } = editing
      ? await supabase.from('categories').update(payload).eq('id', editing.id)
      : await supabase.from('categories').insert(payload);
    setBusy(false);
    if (error) {
      toast.error('Erro ao salvar categoria.');
      return;
    }
    toast.success(editing ? 'Categoria atualizada.' : 'Categoria criada.');
    onSaved();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Editar categoria' : 'Nova categoria'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Nome</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Assinaturas" />
        </div>
        <div>
          <label className="label">Tipo</label>
          <div className="grid grid-cols-3 gap-2">
            {(['income', 'expense', 'both'] as const).map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setType(t)}
                className={`rounded-xl border px-2 py-2 text-sm font-semibold transition ${
                  type === t
                    ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400'
                }`}
              >
                {TYPE_LABELS[t]}
              </button>
            ))}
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
        <div>
          <label className="label">Ícone</label>
          <div className="grid max-h-40 grid-cols-6 gap-2 overflow-y-auto rounded-xl border border-gray-200 p-2 dark:border-gray-700 sm:grid-cols-8">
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
