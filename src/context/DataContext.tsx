import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Account, Budget, Category, Goal, Transfer, Transaction } from '../lib/types';

interface DataContextValue {
  categories: Category[];
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  transfers: Transfer[];
  loading: boolean;
  reload: () => Promise<void>;
}

const DataContext = createContext<DataContextValue>({
  categories: [],
  accounts: [],
  transactions: [],
  budgets: [],
  goals: [],
  transfers: [],
  loading: true,
  reload: async () => {},
});

export function DataProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [cat, acc, tra, bud, goa, trf] = await Promise.all([
      supabase.from('categories').select('*'),
      supabase.from('accounts').select('*'),
      supabase.from('transactions').select('*'),
      supabase.from('budgets').select('*'),
      supabase.from('goals').select('*'),
      supabase.from('transfers').select('*'),
    ]);
    if (cat.data) setCategories(sortCategories(cat.data));
    if (acc.data) setAccounts(sortAccounts(acc.data));
    if (tra.data) setTransactions(sortByDate(tra.data));
    if (bud.data) setBudgets(bud.data);
    if (goa.data) setGoals(sortByCreated(goa.data));
    if (trf.data) setTransfers(sortByDateDesc(trf.data));
  }, []);

  useEffect(() => {
    if (!session) {
      setCategories([]);
      setAccounts([]);
      setTransactions([]);
      setBudgets([]);
      setGoals([]);
      setTransfers([]);
      return;
    }
    setLoading(true);
    reload().finally(() => setLoading(false));
  }, [session, reload]);

  return (
    <DataContext.Provider
      value={{ categories, accounts, transactions, budgets, goals, transfers, loading, reload }}
    >
      {children}
    </DataContext.Provider>
  );
}

function sortByDate<T extends { date: string; created_at: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) =>
    a.date === b.date ? b.created_at.localeCompare(a.created_at) : b.date.localeCompare(a.date)
  );
}

function sortByDateDesc<T extends { created_at: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

function sortByCreated<T extends { created_at: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at));
}

function sortCategories(rows: Category[]): Category[] {
  return [...rows].sort(
    (a, b) => Number(a.is_custom) - Number(b.is_custom) || a.name.localeCompare(b.name, 'pt-BR')
  );
}

function sortAccounts(rows: Account[]): Account[] {
  return [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export const useData = () => useContext(DataContext);
