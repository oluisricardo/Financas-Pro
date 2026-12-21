/*
# Finanças Pro — full schema

1. New Tables
- `categories`: transaction categories. Shared predefined rows have `user_id NULL`;
  custom rows belong to a user. Columns: id, user_id (nullable), name, color, icon,
  type ('income'|'expense'|'both'), is_custom, created_at.
- `accounts`: bank accounts/wallets/credit/savings/investment. Columns: id, user_id,
  name, type, balance (numeric), color, created_at.
- `transactions`: income/expense records. Columns: id, user_id, title, amount, type,
  category_id (FK categories, ON DELETE SET NULL), account_id (FK accounts, ON DELETE
  SET NULL), date, notes, is_recurring, recurring_group_id (groups the 12 monthly
  replicas of a fixed transaction), created_at.
- `budgets`: monthly limit per category. Columns: id, user_id, category_id, amount,
  month, year, created_at.
- `goals`: savings goals. Columns: id, user_id, name, target_amount, current_amount,
  target_date, icon, color, completed, created_at.
- `transfers`: money moved between two accounts. Columns: id, user_id, from_account_id,
  to_account_id, amount, date, notes, created_at.

2. Security
- RLS enabled on all six tables.
- Owner-scoped CRUD policies for `authenticated` using auth.uid() = user_id.
  Categories SELECT also allows shared predefined rows (user_id IS NULL).
- Grants to `authenticated` only (app requires sign-in): full CRUD on all tables.
  Category inserts are column-restricted so users cannot create shared rows
  (user_id must be the caller's own id via the policy check anyway).
- No anon policies: unauthenticated visitors can read or write nothing.

3. Indexes
- user_id, date and category_id indexes for the frequent queries of each table.

4. Seed
- 9 predefined shared categories (user_id NULL): Salário, Investimentos, Outros,
  Alimentação, Transporte, Moradia, Saúde, Educação, Lazer. Idempotent via
  NOT EXISTS on name.
*/

-- ---------- CATEGORIAS ----------
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text NOT NULL DEFAULT '#10b981',
  icon text NOT NULL DEFAULT 'Circle',
  type text NOT NULL DEFAULT 'both' CHECK (type IN ('income', 'expense', 'both')),
  is_custom boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- ---------- CONTAS ----------
CREATE TABLE IF NOT EXISTS accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL DEFAULT 'bank' CHECK (type IN ('bank', 'wallet', 'credit', 'savings', 'investment')),
  balance numeric NOT NULL DEFAULT 0,
  color text NOT NULL DEFAULT '#3b82f6',
  created_at timestamptz DEFAULT now()
);

-- ---------- TRANSAÇÕES ----------
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  amount numeric NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  account_id uuid REFERENCES accounts(id) ON DELETE SET NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  notes text,
  is_recurring boolean NOT NULL DEFAULT false,
  recurring_group_id uuid,
  created_at timestamptz DEFAULT now()
);

-- ---------- ORÇAMENTOS ----------
CREATE TABLE IF NOT EXISTS budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  year integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- ---------- METAS ----------
CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  target_amount numeric NOT NULL,
  current_amount numeric NOT NULL DEFAULT 0,
  target_date date,
  icon text NOT NULL DEFAULT 'Target',
  color text NOT NULL DEFAULT '#10b981',
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- ---------- TRANSFERÊNCIAS ----------
CREATE TABLE IF NOT EXISTS transfers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  from_account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  to_account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- =============================================================
-- RLS
-- =============================================================
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;

-- ---------- POLICIES: CATEGORIES ----------
DROP POLICY IF EXISTS "select_own_categories" ON categories;
CREATE POLICY "select_own_categories" ON categories FOR SELECT
TO authenticated USING (user_id = auth.uid() OR user_id IS NULL);

DROP POLICY IF EXISTS "insert_own_categories" ON categories;
CREATE POLICY "insert_own_categories" ON categories FOR INSERT
TO authenticated WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "update_own_categories" ON categories;
CREATE POLICY "update_own_categories" ON categories FOR UPDATE
TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_categories" ON categories;
CREATE POLICY "delete_own_categories" ON categories FOR DELETE
TO authenticated USING (user_id = auth.uid());

-- ---------- POLICIES: ACCOUNTS ----------
DROP POLICY IF EXISTS "select_own_accounts" ON accounts;
CREATE POLICY "select_own_accounts" ON accounts FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_accounts" ON accounts;
CREATE POLICY "insert_own_accounts" ON accounts FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_accounts" ON accounts;
CREATE POLICY "update_own_accounts" ON accounts FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_accounts" ON accounts;
CREATE POLICY "delete_own_accounts" ON accounts FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- ---------- POLICIES: TRANSACTIONS ----------
DROP POLICY IF EXISTS "select_own_transactions" ON transactions;
CREATE POLICY "select_own_transactions" ON transactions FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_transactions" ON transactions;
CREATE POLICY "insert_own_transactions" ON transactions FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_transactions" ON transactions;
CREATE POLICY "update_own_transactions" ON transactions FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_transactions" ON transactions;
CREATE POLICY "delete_own_transactions" ON transactions FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- ---------- POLICIES: BUDGETS ----------
DROP POLICY IF EXISTS "select_own_budgets" ON budgets;
CREATE POLICY "select_own_budgets" ON budgets FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_budgets" ON budgets;
CREATE POLICY "insert_own_budgets" ON budgets FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_budgets" ON budgets;
CREATE POLICY "update_own_budgets" ON budgets FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_budgets" ON budgets;
CREATE POLICY "delete_own_budgets" ON budgets FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- ---------- POLICIES: GOALS ----------
DROP POLICY IF EXISTS "select_own_goals" ON goals;
CREATE POLICY "select_own_goals" ON goals FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_goals" ON goals;
CREATE POLICY "insert_own_goals" ON goals FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_goals" ON goals;
CREATE POLICY "update_own_goals" ON goals FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_goals" ON goals;
CREATE POLICY "delete_own_goals" ON goals FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- ---------- POLICIES: TRANSFERS ----------
DROP POLICY IF EXISTS "select_own_transfers" ON transfers;
CREATE POLICY "select_own_transfers" ON transfers FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_transfers" ON transfers;
CREATE POLICY "insert_own_transfers" ON transfers FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_transfers" ON transfers;
CREATE POLICY "delete_own_transfers" ON transfers FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- ---------- GRANTS ----------
GRANT SELECT, INSERT, UPDATE, DELETE ON categories TO authenticated;
GRANT SELECT (id, name, color, icon, type, is_custom, user_id, created_at) ON categories TO authenticated;
GRANT INSERT (name, color, icon, type, is_custom) ON categories TO authenticated;
GRANT UPDATE (name, color, icon, type) ON categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON accounts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON budgets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON goals TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON transfers TO authenticated;

-- ---------- ÍNDICES ----------
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);
CREATE INDEX IF NOT EXISTS idx_budgets_user_id ON budgets(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_transfers_user_id ON transfers(user_id);

-- ---------- CATEGORIAS PREDEFINIDAS ----------
INSERT INTO categories (user_id, name, color, icon, type, is_custom)
SELECT NULL, v.name, v.color, v.icon, v.type, false
FROM (VALUES
  ('Salário', '#10b981', 'Briefcase', 'income'),
  ('Investimentos', '#22c55e', 'TrendingUp', 'income'),
  ('Outros', '#6b7280', 'Circle', 'both'),
  ('Alimentação', '#f97316', 'Utensils', 'expense'),
  ('Transporte', '#8b5cf6', 'Car', 'expense'),
  ('Moradia', '#3b82f6', 'Home', 'expense'),
  ('Saúde', '#ef4444', 'HeartPulse', 'expense'),
  ('Educação', '#14b8a6', 'GraduationCap', 'expense'),
  ('Lazer', '#ec4899', 'Gamepad2', 'expense')
) AS v(name, color, icon, type)
WHERE NOT EXISTS (
  SELECT 1 FROM categories c WHERE c.user_id IS NULL AND c.name = v.name
);