import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  FinancialTransaction,
  Patient,
  TransactionType,
} from '../types/patient';
import { formatDateBR } from '../utils/dateAndSchedule';

interface FinanceViewProps {
  transactions: FinancialTransaction[];
  patients: Patient[];
  referenceDateISO: string;
  onNewTransaction: (defaultType: TransactionType) => void;
  onEditTransaction: (tx: FinancialTransaction) => void;
  onTogglePaid: (txId: string) => void;
  onDeleteTransaction: (txId: string) => void;
  onSelectPatient: (patient: Patient) => void;
}

type FinanceFilterTab =
  | 'todos'
  | 'receitas'
  | 'despesas'
  | 'pendentes'
  | 'atrasados';

const CURRENCY_FORMATTER = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function formatBRL(value: number): string {
  return CURRENCY_FORMATTER.format(value);
}

function shiftMonthYM(ym: string, deltaMonths: number): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + deltaMonths, 1);
  const nextY = d.getFullYear();
  const nextM = String(d.getMonth() + 1).padStart(2, '0');
  return `${nextY}-${nextM}`;
}

function formatMonthLabelBR(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  const formatted = d.toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function FinanceView({
  transactions,
  patients,
  referenceDateISO,
  onNewTransaction,
  onEditTransaction,
  onTogglePaid,
  onDeleteTransaction,
  onSelectPatient,
}: FinanceViewProps) {
  const currentMonthYM = referenceDateISO.slice(0, 7);
  const [selectedMonthYM, setSelectedMonthYM] = useState<string>(currentMonthYM);
  const [showAllMonths, setShowAllMonths] = useState(false);
  const [filterTab, setFilterTab] = useState<FinanceFilterTab>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [txPendingDelete, setTxPendingDelete] =
    useState<FinancialTransaction | null>(null);

  const patientMap = useMemo(() => {
    const map = new Map<string, Patient>();
    for (const p of patients) {
      map.set(p.id, p);
    }
    return map;
  }, [patients]);

  // Transactions within selected month (or all months)
  const periodTransactions = useMemo(() => {
    if (showAllMonths) return transactions;
    return transactions.filter((tx) => tx.dueDate.startsWith(selectedMonthYM));
  }, [transactions, selectedMonthYM, showAllMonths]);

  // KPI calculations for the active period
  const metrics = useMemo(() => {
    let receivedRevenue = 0;
    let paidExpenses = 0;
    let pendingReceivables = 0;
    let pendingPayables = 0;
    let overdueReceivablesCount = 0;
    let overdueReceivablesAmount = 0;

    for (const tx of periodTransactions) {
      if (tx.type === 'receita') {
        if (tx.status === 'pago') {
          receivedRevenue += tx.amount;
        } else {
          pendingReceivables += tx.amount;
          if (tx.dueDate < referenceDateISO) {
            overdueReceivablesCount++;
            overdueReceivablesAmount += tx.amount;
          }
        }
      } else {
        if (tx.status === 'pago') {
          paidExpenses += tx.amount;
        } else {
          pendingPayables += tx.amount;
        }
      }
    }

    const netBalance = receivedRevenue - paidExpenses;
    const totalVolume = receivedRevenue + paidExpenses;
    const revenueSharePct =
      totalVolume > 0 ? Math.round((receivedRevenue / totalVolume) * 100) : 0;

    return {
      receivedRevenue,
      paidExpenses,
      netBalance,
      pendingReceivables,
      pendingPayables,
      overdueReceivablesCount,
      overdueReceivablesAmount,
      revenueSharePct,
    };
  }, [periodTransactions, referenceDateISO]);

  // Tab counts within active period
  const tabCounts = useMemo(() => {
    return {
      todos: periodTransactions.length,
      receitas: periodTransactions.filter((t) => t.type === 'receita').length,
      despesas: periodTransactions.filter((t) => t.type === 'despesa').length,
      pendentes: periodTransactions.filter((t) => t.status === 'pendente').length,
      atrasados: periodTransactions.filter(
        (t) => t.status === 'pendente' && t.dueDate < referenceDateISO
      ).length,
    };
  }, [periodTransactions, referenceDateISO]);

  // Filtered and sorted rows
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return periodTransactions
      .filter((tx) => {
        if (filterTab === 'receitas') return tx.type === 'receita';
        if (filterTab === 'despesas') return tx.type === 'despesa';
        if (filterTab === 'pendentes') return tx.status === 'pendente';
        if (filterTab === 'atrasados') {
          return tx.status === 'pendente' && tx.dueDate < referenceDateISO;
        }
        return true;
      })
      .filter((tx) => {
        if (!q) return true;
        const linkedPatient = tx.patientId ? patientMap.get(tx.patientId) : null;
        return (
          tx.description.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          (tx.paymentMethod && tx.paymentMethod.toLowerCase().includes(q)) ||
          (linkedPatient && linkedPatient.name.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        // Pending/overdue first, then newest dueDate
        if (a.status !== b.status) {
          return a.status === 'pendente' ? -1 : 1;
        }
        return b.dueDate.localeCompare(a.dueDate);
      });
  }, [periodTransactions, filterTab, searchQuery, patientMap, referenceDateISO]);

  // Top categories summary for the period
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, { type: TransactionType; total: number }>();
    for (const tx of periodTransactions) {
      const key = `${tx.type}::${tx.category}`;
      const existing = map.get(key);
      if (existing) {
        existing.total += tx.amount;
      } else {
        map.set(key, { type: tx.type, total: tx.amount });
      }
    }
    return Array.from(map.entries())
      .map(([key, val]) => ({
        category: key.split('::')[1],
        type: val.type,
        total: val.total,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);
  }, [periodTransactions]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Controle Financeiro
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhe recebimentos de consultas, mensalidades de planos e despesas do consultório.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNewTransaction('receita')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Nova Receita</span>
          </button>
          <button
            type="button"
            onClick={() => onNewTransaction('despesa')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Nova Despesa</span>
          </button>
        </div>
      </div>

      {/* Month Navigator */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => {
                setShowAllMonths(false);
                setSelectedMonthYM((prev) => shiftMonthYM(prev, -1));
              }}
              className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
              aria-label="Mês anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAllMonths(false);
                setSelectedMonthYM(currentMonthYM);
              }}
              className="px-3 py-1 text-xs font-semibold text-slate-800 hover:text-blue-700 whitespace-nowrap"
            >
              {showAllMonths
                ? 'Todos os meses'
                : formatMonthLabelBR(selectedMonthYM)}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAllMonths(false);
                setSelectedMonthYM((prev) => shiftMonthYM(prev, 1));
              }}
              className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-slate-900"
              aria-label="Próximo mês"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {(!showAllMonths && selectedMonthYM !== currentMonthYM) || showAllMonths ? (
            <button
              type="button"
              onClick={() => {
                setShowAllMonths(false);
                setSelectedMonthYM(currentMonthYM);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Mês atual
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setShowAllMonths((v) => !v)}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap self-start sm:self-auto ${
            showAllMonths
              ? 'border-blue-600 bg-blue-50 text-blue-700'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {showAllMonths ? 'Exibindo histórico completo' : 'Ver todos os meses'}
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Receitas Recebidas</p>
            <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {formatBRL(metrics.receivedRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            + {formatBRL(metrics.pendingReceivables)} a receber no período
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Despesas Pagas</p>
            <ArrowUpRight className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {formatBRL(metrics.paidExpenses)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            + {formatBRL(metrics.pendingPayables)} em contas a pagar
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Saldo Líquido (Caixa)</p>
            <Wallet className="h-4 w-4 text-blue-600" />
          </div>
          <p
            className={`mt-2 font-display text-2xl font-bold tabular-nums ${
              metrics.netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {formatBRL(metrics.netBalance)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Receitas pagas menos despesas pagas
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">A Receber / Em Atraso</p>
            <AlertCircle
              className={`h-4 w-4 ${
                metrics.overdueReceivablesCount > 0
                  ? 'text-red-600'
                  : 'text-amber-600'
              }`}
            />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {formatBRL(metrics.pendingReceivables)}
          </p>
          <p
            className={`mt-1 text-xs font-medium tabular-nums ${
              metrics.overdueReceivablesCount > 0
                ? 'text-red-700'
                : 'text-slate-500'
            }`}
          >
            {metrics.overdueReceivablesCount > 0
              ? `${metrics.overdueReceivablesCount} vencido(s) (${formatBRL(
                  metrics.overdueReceivablesAmount
                )})`
              : 'Nenhum recebimento vencido'}
          </p>
        </div>
      </div>

      {/* Cashflow Proportional Bar & Category Summary */}
      {periodTransactions.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Relação Receita x Despesa (Pago)
              </p>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                {metrics.revenueSharePct}% entradas
              </span>
            </div>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
              {metrics.receivedRevenue + metrics.paidExpenses > 0 ? (
                <>
                  <div
                    className="bg-emerald-500 transition-all"
                    style={{ width: `${metrics.revenueSharePct}%` }}
                    title={`Receitas: ${formatBRL(metrics.receivedRevenue)}`}
                  />
                  <div
                    className="bg-rose-500 transition-all"
                    style={{ width: `${100 - metrics.revenueSharePct}%` }}
                    title={`Despesas: ${formatBRL(metrics.paidExpenses)}`}
                  />
                </>
              ) : (
                <div className="w-full bg-slate-200" />
              )}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-600 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Entradas: {formatBRL(metrics.receivedRevenue)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Saídas: {formatBRL(metrics.paidExpenses)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Principais Categorias do Período
            </p>
            <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {categoryBreakdown.map((item) => (
                <div
                  key={`${item.type}-${item.category}`}
                  className="flex items-center justify-between border-b border-slate-100 pb-1.5 text-sm"
                >
                  <span className="truncate font-medium text-slate-700">
                    {item.category}
                  </span>
                  <span
                    className={`font-semibold tabular-nums whitespace-nowrap ml-2 ${
                      item.type === 'receita' ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {item.type === 'receita' ? '+' : '-'}{' '}
                    {formatBRL(item.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'receitas', label: 'Receitas' },
              { id: 'despesas', label: 'Despesas' },
              { id: 'pendentes', label: 'Pendentes' },
              { id: 'atrasados', label: 'Atrasados' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                filterTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label} ({tabCounts[tab.id]})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar descrição, paciente ou categoria..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {periodTransactions.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-900">
              Nenhum lançamento financeiro registrado neste período
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Cadastre mensalidades de pacientes, consultas avulsas ou despesas do consultório.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onNewTransaction('receita')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Lançar Receita</span>
              </button>
              <button
                type="button"
                onClick={() => onNewTransaction('despesa')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Lançar Despesa</span>
              </button>
            </div>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              Nenhum lançamento encontrado para os filtros selecionados
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tente alterar a aba de filtro ou limpar o campo de busca.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Vencimento</th>
                  <th className="px-5 py-3">Descrição & Paciente</th>
                  <th className="px-5 py-3">Categoria</th>
                  <th className="px-5 py-3">Pagamento</th>
                  <th className="px-5 py-3">Situação</th>
                  <th className="px-5 py-3 text-right">Valor</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((tx) => {
                  const linkedPatient = tx.patientId
                    ? patientMap.get(tx.patientId)
                    : undefined;
                  const isOverdue =
                    tx.status === 'pendente' && tx.dueDate < referenceDateISO;

                  return (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5 whitespace-nowrap tabular-nums">
                        <p className="font-medium text-slate-800">
                          {formatDateBR(tx.dueDate)}
                        </p>
                        {tx.status === 'pago' && tx.paidDate && (
                          <p className="text-xs text-slate-500">
                            Pago em {formatDateBR(tx.paidDate)}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                              tx.type === 'receita'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                            aria-hidden="true"
                          >
                            {tx.type === 'receita' ? (
                              <ArrowDownLeft className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900">
                              {tx.description}
                            </p>
                            {linkedPatient && (
                              <button
                                type="button"
                                onClick={() => onSelectPatient(linkedPatient)}
                                className="text-xs font-medium text-blue-700 hover:underline"
                              >
                                {linkedPatient.name}
                              </button>
                            )}
                            {tx.notes && (
                              <p className="text-xs text-slate-500 truncate max-w-xs">
                                {tx.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-slate-700 whitespace-nowrap">
                        {tx.category}
                      </td>

                      <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                        {tx.paymentMethod || '—'}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {tx.status === 'pago' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {tx.type === 'receita' ? 'Recebido' : 'Pago'}
                            </span>
                          </span>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>Atrasado</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            <span>Pendente</span>
                          </span>
                        )}
                      </td>

                      <td
                        className={`px-5 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap ${
                          tx.type === 'receita'
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {tx.type === 'receita' ? '+' : '-'}{' '}
                        {formatBRL(tx.amount)}
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onTogglePaid(tx.id)}
                            className={`rounded-md border p-1.5 transition-colors ${
                              tx.status === 'pago'
                                ? 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-amber-700'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                            title={
                              tx.status === 'pago'
                                ? 'Reabrir como pendente'
                                : tx.type === 'receita'
                                ? 'Marcar como recebido'
                                : 'Marcar como pago'
                            }
                            aria-label={
                              tx.status === 'pago'
                                ? `Reabrir ${tx.description}`
                                : `Confirmar pagamento de ${tx.description}`
                            }
                          >
                            {tx.status === 'pago' ? (
                              <RotateCcw className="h-4 w-4" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditTransaction(tx)}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            title="Editar lançamento"
                            aria-label={`Editar ${tx.description}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setTxPendingDelete(tx)}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                            title="Excluir lançamento"
                            aria-label={`Excluir ${tx.description}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {txPendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-tx-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="delete-tx-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Excluir lançamento financeiro
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Tem certeza que deseja excluir{' '}
              <span className="font-semibold text-slate-900">
                {txPendingDelete.description}
              </span>{' '}
              ({formatBRL(txPendingDelete.amount)})? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setTxPendingDelete(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteTransaction(txPendingDelete.id);
                  setTxPendingDelete(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 whitespace-nowrap"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
