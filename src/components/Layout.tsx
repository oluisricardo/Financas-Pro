import { useEffect, useState, type ReactNode } from 'react';
import {
  BarChart3,
  Coins,
  Layers,
  LayoutDashboard,
  ListOrdered,
  Menu,
  Moon,
  PiggyBank,
  Sun,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transações', icon: ListOrdered },
  { id: 'categories', label: 'Categorias', icon: Layers },
  { id: 'budgets', label: 'Orçamentos', icon: Coins },
  { id: 'goals', label: 'Metas', icon: Target },
  { id: 'accounts', label: 'Contas', icon: Wallet },
  { id: 'reports', label: 'Relatórios', icon: BarChart3 },
];

const mobileNavItems = navItems.slice(0, 5);

interface LayoutProps {
  page: string;
  onNavigate: (page: string) => void;
  children: ReactNode;
}

export function Layout({ page, onNavigate, children }: LayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { signOut } = useAuth();
  const { dark, toggle } = useTheme();

  useEffect(() => {
    setDrawerOpen(false);
  }, [page]);

  const nav = (
    <nav className="flex flex-col gap-1">
      {navItems.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onNavigate(id)}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
            page === id
              ? 'bg-primary-500 text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
          }`}
        >
          <Icon className="h-5 w-5 shrink-0" />
          {label}
        </button>
      ))}
    </nav>
  );

  const drawer = drawerOpen && (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/50 animate-fade-in" onClick={() => setDrawerOpen(false)} />
      <div className="absolute left-0 top-0 flex h-full w-72 flex-col bg-white p-4 shadow-xl animate-slide-up dark:bg-gray-900 dark:border-r dark:border-gray-800">
        <div className="mb-6 flex items-center justify-between">
          <Brand />
          <button
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {nav}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-gray-200 bg-white p-4 lg:flex dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-8 px-2 pt-2">
          <Brand />
        </div>
        {nav}
        <div className="mt-auto space-y-2">
          <button
            onClick={toggle}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            {dark ? 'Modo claro' : 'Modo escuro'}
          </button>
          <button
            onClick={() => signOut()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <PiggyBank className="h-5 w-5" />
            Sair
          </button>
        </div>
      </aside>

      {drawer}

      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden dark:border-gray-800 dark:bg-gray-900/95">
        <button
          onClick={() => setDrawerOpen(true)}
          className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          aria-label="Abrir menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <Brand />
        <button
          onClick={toggle}
          className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          aria-label="Alternar tema"
        >
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </header>

      {/* Main */}
      <main className="px-4 pb-24 pt-4 sm:px-6 lg:pb-8 lg:pl-72 lg:pr-8 lg:pt-8">{children}</main>

      {/* Mobile bottom nav */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-gray-200 bg-white/95 pt-1 backdrop-blur lg:hidden dark:border-gray-800 dark:bg-gray-900/95"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        {mobileNavItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[10px] font-medium transition ${
              page === id ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-500 text-white shadow-sm">
        <PiggyBank className="h-5 w-5" />
      </div>
      <span className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
        Finanças Pro
      </span>
    </div>
  );
}
