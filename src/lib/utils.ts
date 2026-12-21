import type { Account, Category, Transaction } from './types';

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const formatDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

export const todayISO = () => {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

export const currentMonth = () => new Date().getMonth() + 1;
export const currentYear = () => new Date().getFullYear();

export const monthName = (m: number) => MONTHS[m - 1] ?? '';

export const monthShort = (m: number) => {
  const short = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return short[m - 1] ?? '';
};

export const isSameMonth = (date: string, month: number, year: number) => {
  const [y, m] = date.split('-').map(Number);
  return y === year && m === month;
};

export const sumTransactions = (transactions: Transaction[], type: 'income' | 'expense') =>
  transactions.filter((t) => t.type === type).reduce((acc, t) => acc + Number(t.amount), 0);

export const totalBalance = (accounts: Account[]) =>
  accounts.reduce((acc, a) => acc + Number(a.balance), 0);

export const categoryLabel = (categories: Category[], id: string | null) =>
  categories.find((c) => c.id === id)?.name ?? 'Sem categoria';

export const categoryColor = (categories: Category[], id: string | null) =>
  categories.find((c) => c.id === id)?.color ?? '#9ca3af';

export const accountName = (accounts: Account[], id: string | null) =>
  accounts.find((a) => a.id === id)?.name ?? '—';

export function exportToCSV(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? '');
          return s.includes(';') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(';')
    )
    .join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadFile(filename: string, content: string) {
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
