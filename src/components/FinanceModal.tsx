import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Check, X } from 'lucide-react';
import {
  FinancialTransaction,
  Patient,
  PaymentMethod,
  TransactionStatus,
  TransactionType,
} from '../types/patient';
import { getTodayISO } from '../utils/dateAndSchedule';

interface FinanceModalProps {
  isOpen: boolean;
  defaultType: TransactionType;
  editingTransaction: FinancialTransaction | null;
  patients: Patient[];
  onClose: () => void;
  onSave: (
    data: Omit<FinancialTransaction, 'id' | 'createdAt'>,
    repeatMonths: number
  ) => void;
}

const RECEITA_CATEGORIES = [
  'Plano / Pacote',
  'Consulta Avulsa',
  'Retorno',
  'Bioimpedância / Exame',
  'Outros Recebimentos',
];

const DESPESA_CATEGORIES = [
  'Aluguel / Sala',
  'Sistema / Softwares',
  'Marketing',
  'Equipamentos / Materiais',
  'Impostos / CRN',
  'Despesas Operacionais',
];

const PAYMENT_METHODS: PaymentMethod[] = [
  'Pix',
  'Cartão de Crédito',
  'Cartão de Débito',
  'Dinheiro',
  'Transferência',
  'Boleto',
];

function parseAmountInput(raw: string): number {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return NaN;
  // Support both "1.250,50" (pt-BR) and "1250.50"
  if (cleaned.includes(',')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    return Number(normalized);
  }
  return Number(cleaned);
}

export function FinanceModal({
  isOpen,
  defaultType,
  editingTransaction,
  patients,
  onClose,
  onSave,
}: FinanceModalProps) {
  const todayISO = getTodayISO();

  const [type, setType] = useState<TransactionType>(defaultType);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(RECEITA_CATEGORIES[0]);
  const [amountInput, setAmountInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pix');
  const [dueDate, setDueDate] = useState(todayISO);
  const [status, setStatus] = useState<TransactionStatus>('pago');
  const [paidDate, setPaidDate] = useState(todayISO);
  const [patientId, setPatientId] = useState('');
  const [notes, setNotes] = useState('');
  const [repeatMonths, setRepeatMonths] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    if (editingTransaction) {
      setType(editingTransaction.type);
      setDescription(editingTransaction.description);
      setCategory(editingTransaction.category);
      setAmountInput(editingTransaction.amount.toFixed(2).replace('.', ','));
      setPaymentMethod(editingTransaction.paymentMethod || 'Pix');
      setDueDate(editingTransaction.dueDate);
      setStatus(editingTransaction.status);
      setPaidDate(editingTransaction.paidDate || todayISO);
      setPatientId(editingTransaction.patientId || '');
      setNotes(editingTransaction.notes || '');
      setRepeatMonths(1);
    } else {
      setType(defaultType);
      setDescription('');
      setCategory(
        defaultType === 'receita' ? RECEITA_CATEGORIES[0] : DESPESA_CATEGORIES[0]
      );
      setAmountInput('');
      setPaymentMethod('Pix');
      setDueDate(todayISO);
      setStatus('pago');
      setPaidDate(todayISO);
      setPatientId('');
      setNotes('');
      setRepeatMonths(1);
    }
  }, [isOpen, defaultType, editingTransaction, todayISO]);

  if (!isOpen) return null;

  const categories = type === 'receita' ? RECEITA_CATEGORIES : DESPESA_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const nextCats =
      nextType === 'receita' ? RECEITA_CATEGORIES : DESPESA_CATEGORIES;
    if (!nextCats.includes(category)) {
      setCategory(nextCats[0]);
    }
    if (nextType === 'despesa') {
      setPatientId('');
    }
  };

  const sortedPatients = [...patients].sort((a, b) =>
    a.name.localeCompare(b.name, 'pt-BR')
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseAmountInput(amountInput);
    if (!description.trim()) {
      setErrorMsg('Informe uma descrição para o lançamento.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Informe um valor válido maior que zero.');
      return;
    }
    if (!dueDate) {
      setErrorMsg('Informe a data de vencimento.');
      return;
    }

    onSave(
      {
        type,
        description: description.trim(),
        category,
        amount: Math.round(parsedAmount * 100) / 100,
        dueDate,
        status,
        paidDate: status === 'pago' ? paidDate || todayISO : undefined,
        paymentMethod,
        patientId: type === 'receita' && patientId ? patientId : undefined,
        notes: notes.trim() || undefined,
      },
      editingTransaction ? 1 : repeatMonths
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="finance-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="finance-modal-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {editingTransaction ? 'Editar Lançamento' : 'Novo Lançamento Financeiro'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          {/* Type Switch */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Tipo de movimentação
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleTypeSwitch('receita')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  type === 'receita'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft className="h-3.5 w-3.5" />
                <span>Receita (Entrada)</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('despesa')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  type === 'despesa'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
                <span>Despesa (Saída)</span>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Descrição *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                type === 'receita'
                  ? 'Ex.: Plano 6 meses, Consulta avulsa...'
                  : 'Ex.: Aluguel da sala, Software nutricional...'
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Valor (R$) *
              </label>
              <input
                type="text"
                inputMode="decimal"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="380,00"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Categoria *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {type === 'receita' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Paciente vinculado (opcional)
              </label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="">Sem paciente vinculado</option>
                {sortedPatients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Forma de pagamento
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Data de vencimento *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Situação do pagamento
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TransactionStatus)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="pago">
                  {type === 'receita' ? 'Recebido (Pago)' : 'Pago'}
                </option>
                <option value="pendente">Pendente</option>
              </select>
            </div>

            {status === 'pago' ? (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Data do pagamento
                </label>
                <input
                  type="date"
                  value={paidDate}
                  onChange={(e) => setPaidDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            ) : !editingTransaction ? (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Repetir mensalmente
                </label>
                <select
                  value={repeatMonths}
                  onChange={(e) => setRepeatMonths(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  <option value={1}>Somente este mês (1x)</option>
                  <option value={2}>2 meses (2x)</option>
                  <option value={3}>3 meses (3x)</option>
                  <option value={6}>6 meses (6x)</option>
                  <option value={12}>12 meses (12x)</option>
                </select>
              </div>
            ) : (
              <div />
            )}
          </div>

          {!editingTransaction && status === 'pago' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Repetir mensalmente (parcelas futuras como pendentes)
              </label>
              <select
                value={repeatMonths}
                onChange={(e) => setRepeatMonths(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value={1}>Lançamento único (1x)</option>
                <option value={2}>2 meses (2x)</option>
                <option value={3}>3 meses (3x)</option>
                <option value={6}>6 meses (6x)</option>
                <option value={12}>12 meses (12x)</option>
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Observações (opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Comprovante enviado no WhatsApp, nota fiscal emitida..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white whitespace-nowrap ${
                type === 'receita'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              <Check className="h-4 w-4" />
              <span>
                {editingTransaction ? 'Salvar Alterações' : 'Salvar Lançamento'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
