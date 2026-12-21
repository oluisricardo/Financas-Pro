import { useMemo } from 'react';
import { ArrowDownCircle, ArrowUpCircle, PiggyBank, Wallet } from 'lucide-react';
import { useData } from '../context/DataContext';
import { DonutChart, LineChart } from '../components/charts';
import { DynamicIcon } from '../components/DynamicIcon';
import {
  categoryColor,
  categoryLabel,
  currentMonth,
  currentYear,
  formatCurrency,
  formatDate,
  isSameMonth,
  monthName,
  monthShort,
  totalBalance,
} from '../lib/utils';
import type { Transaction } from '../lib/types';

export function DashboardPage() {
  const { accounts, transactions, categories, loading } = useData();
  const month = currentMonth();
  const year = currentYear();

  const monthTransactions = useMemo(
    () => transactions.filter((t) => isSameMonth(t.date, month, year)),
    [transactions, month, year]
  );

  const income = monthTransactions.filter((t) => t.type === 'income').reduce((a, t) => a + Number(t.amount), 0);
  const expense = monthTransactions.filter((t) => t.type === 'expense').reduce((a, t) => a + Number(t.amount), 0);
  const savings = income - expense;
  const balance = totalBalance(accounts);

  const evolution = useMemo(() => {
    const labels: string[] = [];
    const values: number[] = [];
    let start = balance - sumRange(transactions, month, year, 5);
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      start += sumMonth(transactions, m, y);
      labels.push(monthShort(m));
      values.push(start);
    }
    return labels.map((label, i) => ({ label, value: values[i] }));
  }, [transactions, balance, month, year]);

  const expensesByCategory = useMemo(() => {
    const map = new Map<string, number>();
    monthTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const label = categoryLabel(categories, t.category_id);
        map.set(label, (map.get(label) ?? 0) + Number(t.amount));
      });
    return Array.from(map.entries())
      .map(([label, value]) => {
        const tx = transactions.find((t) => categoryLabel(categories, t.category_id) === label && t.type === 'expense');
        const color = categoryColor(categories, tx?.category_id ?? null);
        return { label, value, color: color === '#9ca3af' ? PALETTE[0] : color };
      })
      .sort((a, b) => b.value - a.value);
  }, [monthTransactions, categories, transactions]);

  const last5 = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
            Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {monthName(month)} de {year}
          </p>
        </div>
        <MonthYearFilters month={month} year={year} />
      </header>

      {loading ? (
        <LoadingGrid />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              icon={<Wallet className="h-5 w-5" />}
              label="Saldo Atual"
              value={formatCurrency(balance)}
              color="bg-secondary-500"
            />
            <SummaryCard
              icon={<ArrowUpCircle className="h-5 w-5" />}
              label="Receitas do Mês"
              value={formatCurrency(income)}
              color="bg-primary-500"
            />
            <SummaryCard
              icon={<ArrowDownCircle className="h-5 w-5" />}
              label="Despesas do Mês"
              value={formatCurrency(expense)}
              color="bg-error-500"
            />
            <SummaryCard
              icon={<PiggyBank className="h-5 w-5" />}
              label="Economia do Mês"
              value={formatCurrency(savings)}
              color="bg-accent-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <section className="card p-5">
              <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">
                Evolução do saldo (últimos 6 meses)
              </h2>
              <LineChart data={evolution} />
            </section>

            <section className="card p-5">
              <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">
                Despesas por categoria
              </h2>
              <DonutChart data={expensesByCategory} />
            </section>
          </div>

          <section className="card p-5">
            <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">
              Últimas transações
            </h2>
            {last5.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                Nenhuma transação registrada ainda.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {last5.map((t) => (
                  <TransactionRow key={t.id} t={t} />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

const PALETTE = ['#10b981', '#0ea5e9', '#f97316', '#8b5cf6', '#ef4444', '#14b8a6', '#ec4899', '#eab308'];

function sumMonth(transactions: Transaction[], m: number, y: number): number {
  return transactions
    .filter((t) => isSameMonth(t.date, m, y))
    .reduce((acc, t) => acc + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);
}

function sumRange(transactions: Transaction[], m: number, y: number, monthsBack: number): number {
  let total = 0;
  const now = new Date(y, m - 1, 1);
  for (let i = 1; i <= monthsBack; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    total += sumMonth(transactions, d.getMonth() + 1, d.getFullYear());
  }
  return total;
}

export function MonthYearFilters({ month, year }: { month: number; year: number }) {
  return (
    <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
      {monthName(month)} / {year}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="card p-5 transition hover:shadow-md">
      <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl text-white ${color}`}>
        {icon}
      </div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-0.5 truncate text-xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
        {value}
      </p>
    </div>
  );
}

function TransactionRow({ t }: { t: Transaction }) {
  const { categories } = useData();
  const cat = categories.find((c) => c.id === t.category_id);
  return (
    <li className="flex items-center gap-3 py-3">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
        style={{ backgroundColor: cat?.color ?? '#9ca3af' }}
      >
        {cat ? <DynamicIcon name={cat.icon} className="h-4 w-4" /> : <PiggyBank className="h-4 w-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{t.title}</p>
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
    </li>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card h-32 animate-pulse bg-gray-100 dark:bg-gray-800" />
      ))}
    </div>
  );
}
