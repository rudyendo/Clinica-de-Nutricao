import {
  Bell,
  CalendarDays,
  Repeat,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { getInitials } from '../utils/dateAndSchedule';

export type ActiveTab =
  | 'dashboard'
  | 'patients'
  | 'schedule'
  | 'finance'
  | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  todayPendingCount: number;
  pendingBookingsCount: number;
  totalActivePatients: number;
  overdueFinanceCount: number;
  nutritionistName: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  todayPendingCount,
  pendingBookingsCount,
  totalActivePatients,
  overdueFinanceCount,
  nutritionistName,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: {
    id: ActiveTab;
    label: string;
    icon: typeof CalendarDays;
    count?: number;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: CalendarDays,
      count: todayPendingCount,
    },
    {
      id: 'patients',
      label: 'Pacientes',
      icon: Users,
      count: totalActivePatients,
    },
    {
      id: 'schedule',
      label: 'Retornos Mensais',
      icon: Repeat,
      count: pendingBookingsCount,
    },
    {
      id: 'finance',
      label: 'Financeiro',
      icon: Wallet,
      count: overdueFinanceCount,
    },
    {
      id: 'settings',
      label: 'Lembretes & Modelos',
      icon: Bell,
    },
  ];

  const handleNavClick = (tab: ActiveTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-[#090E1A] text-slate-300 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="relative flex flex-col items-center justify-center border-b border-slate-800/70 px-3 py-2.5">
          <button
            type="button"
            onClick={onCloseMobile}
            className="absolute right-2.5 top-2.5 rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex w-full items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Ir para o Dashboard"
          >
            <img
              src="/assets/aistudio/logo_amanda_branco_d74205be.png"
              alt="Amanda Munay — Nutricionista"
              referrerPolicy="no-referrer"
              className="h-auto w-full max-w-[232px] object-contain mix-blend-screen"
            />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3.5 py-6" aria-label="Navegação principal">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'bg-blue-600 font-semibold text-white shadow-sm shadow-blue-950/50'
                    : 'font-medium text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-blue-100 font-semibold' : 'text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Workspace & Profile Card */}
        <div className="space-y-3 p-3.5">
          <div className="rounded-xl border border-slate-800/90 bg-[#111827] px-3.5 py-3">
            <p className="text-[10px] font-semibold tracking-wider text-slate-500">
              RESUMO DE HOJE
            </p>
            <p className="mt-1 text-xs font-medium text-slate-200 tabular-nums">
              {todayPendingCount} pendências · {pendingBookingsCount} retornos
            </p>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600/20 font-display text-xs font-bold text-blue-300 border border-blue-500/30">
                {getInitials(nutritionistName || 'Nutri')}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {nutritionistName || 'Nutricionista'}
                </p>
                <p className="truncate text-xs text-slate-400">
                  Consultório Ativo
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
