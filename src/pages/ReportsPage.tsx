import { useMemo, useState, type FormEvent } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { BarChart, DonutChart, LineChart } from '../components/charts';
import {
  MONTHS,
  categoryColor,
  categoryLabel,
  currentMonth,
  currentYear,
  exportToCSV,
  monthShort,
} from '../lib/utils';

interface Period {
  fromMonth: number;
  fromYear: number;
  toMonth: number;
  toYear: number;
}

export function ReportsPage() {
  const { transactions, categories, loading } = useData();
  const toast = useToast();
  const [period, setPeriod] = useState<Period>({
    fromMonth: 1,
    fromYear: currentYear(),
    toMonth: currentMonth(),
    toYear: currentYear(),
  });

  const inPeriod = useMemo(() => {
    const fromKey = period.fromYear * 12 + (period.fromMonth - 1);
    const toKey = period.toYear * 12 + (period.toMonth - 1);
    return transactions.filter((t) => {
      const [y, m] = t.date.split('-').map(Number);
      const key = y * 12 + (m - 1);
      return key >= fromKey && key <= toKey;
    });
  }, [transactions, period]);

  const income = inPeriod.filter((t) => t.type === 'income').reduce((a, t) => a + Number(t.amount), 0);
  const expense = inPeriod.filter((t) => t.type === 'expense').reduce((a, t) => a + Number(t.amount), 0);

  const monthly = useMemo(() => {
    const map = new Map<string, { income: number; expense: number; sortKey: number }>();
    inPeriod.forEach((t) => {
      const [y, m] = t.date.split('-').map(Number);
      const key = `${y}-${m}`;
      const entry = map.get(key) ?? { income: 0, expense: 0, sortKey: y * 12 + (m - 1) };
      if (t.type === 'income') entry.income += Number(t.amount);
      else entry.expense += Number(t.amount);
      map.set(key, entry);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[1].sortKey - b[1].sortKey)
      .map(([key, v]) => {
        const [, m] = key.split('-').map(Number);
        return { label: `${monthShort(m)}/${key.slice(0, 4).slice(2)}`, income: v.income, expense: v.expense };
      });
  }, [inPeriod]);

  const balanceEvolution = useMemo(() => {
    let running = 0;
    return monthly.map((m) => {
      running += m.income - m.expense;
      return { label: m.label, value: running };
    });
  }, [monthly]);

  const byCategory = useMemo(() => {
    const map = new Map<string, { value: number; color: string }>();
    inPeriod
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const name = categoryLabel(categories, t.category_id);
        const color = categoryColor(categories, t.category_id);
        const entry = map.get(name) ?? { value: 0, color };
        entry.value += Number(t.amount);
        map.set(name, entry);
      });
    return Array.from(map.entries())
      .map(([label, v]) => ({ label, value: v.value, color: v.color }))
      .sort((a, b) => b.value - a.value);
  }, [inPeriod, categories]);

  const categoryTable = useMemo(() => {
    const rows = new Map<string, { income: number; expense: number; color: string }>();
    inPeriod.forEach((t) => {
      const name = categoryLabel(categories, t.category_id);
      const color = categoryColor(categories, t.category_id);
      const entry = rows.get(name) ?? { income: 0, expense: 0, color };
      if (t.type === 'income') entry.income += Number(t.amount);
      else entry.expense += Number(t.amount);
      rows.set(name, entry);
    });
    return Array.from(rows.entries())
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.income + b.expense - (a.income + a.expense));
  }, [inPeriod, categories]);

  const exportCSV = () => {
    const rows: (string | number)[][] = [['Categoria', 'Receitas', 'Despesas', 'Total']];
    categoryTable.forEach((c) =>
      rows.push([c.name, c.income.toFixed(2), c.expense.toFixed(2), (c.income - c.expense).toFixed(2)])
    );
    rows.push(['TOTAL', income.toFixed(2), expense.toFixed(2), (income - expense).toFixed(2)]);
    exportToCSV('relatorio-categorias.csv', rows);
    toast.success('CSV exportado.');
  };

  const years = useMemo(() => {
    const set = new Set<number>(transactions.map((t) => Number(t.date.slice(0, 4))));
    set.add(currentYear());
    return Array.from(set).sort((a, b) => b - a);
  }, [transactions]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">Relatórios</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Análise por período personalizado</p>
        </div>
        <button onClick={exportCSV} className="btn-ghost">
          <Download className="h-4 w-4" /> Exportar CSV
        </button>
      </header>

      <div className="card p-4">
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e: FormEvent) => e.preventDefault()}
        >
          <div>
            <label className="label">Mês início</label>
            <select
              className="input w-auto"
              value={period.fromMonth}
              onChange={(e) => setPeriod({ ...period, fromMonth: Number(e.target.value) })}
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Ano início</label>
            <select
              className="input w-auto"
              value={period.fromYear}
              onChange={(e) => setPeriod({ ...period, fromYear: Number(e.target.value) })}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Mês fim</label>
            <select
              className="input w-auto"
              value={period.toMonth}
              onChange={(e) => setPeriod({ ...period, toMonth: Number(e.target.value) })}
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Ano fim</label>
            <select
              className="input w-auto"
              value={period.toYear}
              onChange={(e) => setPeriod({ ...period, toYear: Number(e.target.value) })}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="card p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Receitas</p>
              <p className="mt-1 text-lg font-extrabold text-primary-600 dark:text-primary-400">{formatCurrencySafe(income)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Despesas</p>
              <p className="mt-1 text-lg font-extrabold text-error-500">{formatCurrencySafe(expense)}</p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Saldo</p>
              <p className="mt-1 text-lg font-extrabold text-gray-900 dark:text-gray-100">{formatCurrencySafe(income - expense)}</p>
            </div>
          </div>

          <section className="card p-5">
            <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">Receitas x Despesas por mês</h2>
            <BarChart data={monthly} />
          </section>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <section className="card p-5">
              <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">Evolução do saldo</h2>
              <LineChart data={balanceEvolution} color="#0ea5e9" />
            </section>
            <section className="card p-5">
              <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">Despesas por categoria</h2>
              <DonutChart data={byCategory} />
            </section>
          </div>

          <section className="card overflow-hidden">
            <div className="border-b border-gray-100 p-5 dark:border-gray-800">
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">Detalhamento por categoria</h2>
            </div>
            {categoryTable.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                Nenhuma transação no período selecionado.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
                      <th className="px-5 py-3 font-semibold">Categoria</th>
                      <th className="px-5 py-3 text-right font-semibold">Receitas</th>
                      <th className="px-5 py-3 text-right font-semibold">Despesas</th>
                      <th className="px-5 py-3 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {categoryTable.map((c) => (
                      <tr key={c.name} className="transition hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="px-5 py-3">
                          <span className="flex items-center gap-2 font-medium text-gray-900 dark:text-gray-100">
                            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
                            {c.name}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right text-primary-600 dark:text-primary-400">{formatCurrencySafe(c.income)}</td>
                        <td className="px-5 py-3 text-right text-error-500">{formatCurrencySafe(c.expense)}</td>
                        <td className="px-5 py-3 text-right font-bold text-gray-900 dark:text-gray-100">{formatCurrencySafe(c.income - c.expense)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function formatCurrencySafe(v: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
}
