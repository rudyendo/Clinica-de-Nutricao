import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Edit3,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { AppSettings, InteractionType, Patient } from '../types/patient';
import {
  calculateAge,
  calculateBMI,
  evaluatePatientReminders,
  formatDateBR,
  FREQUENCY_LABELS,
  getInitials,
  WEEKDAY_NAMES,
} from '../utils/dateAndSchedule';
import { AppointmentModalMode } from './AppointmentModal';
import { MessagePurpose } from './MessageComposerModal';

interface PatientDetailDrawerProps {
  patient: Patient | null;
  referenceDateISO: string;
  settings: AppSettings;
  onClose: () => void;
  onEdit: (patient: Patient) => void;
  onDelete: (patientId: string) => void;
  onOpenComposer: (patient: Patient, purpose: MessagePurpose) => void;
  onOpenAppointmentModal: (patient: Patient, mode: AppointmentModalMode) => void;
  onAddNote: (patientId: string, note: string) => void;
}

const LOG_TYPE_LABEL: Record<InteractionType, string> = {
  chat_semanal: 'Chat semanal',
  consulta_realizada: 'Consulta realizada',
  agendamento: 'Agendamento',
  anotacao: 'Anotação clínica',
};

export function PatientDetailDrawer({
  patient,
  referenceDateISO,
  settings,
  onClose,
  onEdit,
  onDelete,
  onOpenComposer,
  onOpenAppointmentModal,
  onAddNote,
}: PatientDetailDrawerProps) {
  const [noteInput, setNoteInput] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!patient) return null;

  const evalData = evaluatePatientReminders(patient, referenceDateISO, settings);
  const age = calculateAge(patient.birthDate);
  const bmi = calculateBMI(patient.currentWeightKg, patient.heightCm);

  const weightDelta =
    patient.initialWeightKg !== undefined && patient.currentWeightKg !== undefined
      ? patient.currentWeightKg - patient.initialWeightKg
      : null;

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote(patient.id, noteInput);
    setNoteInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-patient-name"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-50 font-display text-sm font-semibold text-teal-800 border border-teal-200/70">
              {getInitials(patient.name)}
            </div>
            <div className="min-w-0">
              <h2
                id="drawer-patient-name"
                className="truncate font-display text-lg font-semibold text-slate-900"
              >
                {patient.name}
              </h2>
              <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
                {patient.goal}
                {age !== null ? ` · ${age} anos` : ''}
                {` · ${patient.phone}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(patient)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Editar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Fechar ficha"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Quick Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenComposer(patient, 'weekly')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Mensagem Semanal</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAppointmentModal(patient, 'schedule')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              <span>Agendar Consulta</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAppointmentModal(patient, 'complete')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Registrar Consulta</span>
            </button>
          </div>

          {/* Anthropometric Summary */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <h3 className="text-xs font-semibold text-slate-700">
              Evolução Antropométrica
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500">Peso inicial</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {patient.initialWeightKg !== undefined
                    ? `${patient.initialWeightKg.toFixed(1).replace('.', ',')} kg`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Peso atual</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {patient.currentWeightKg !== undefined
                    ? `${patient.currentWeightKg.toFixed(1).replace('.', ',')} kg`
                    : '—'}
                </p>
                {weightDelta !== null && (
                  <p
                    className={`text-xs tabular-nums ${
                      weightDelta === 0 ? 'text-slate-500' : 'text-teal-700 font-medium'
                    }`}
                  >
                    {weightDelta > 0 ? '+' : ''}
                    {weightDelta.toFixed(1).replace('.', ',')} kg
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-slate-500">Peso meta</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {patient.targetWeightKg !== undefined
                    ? `${patient.targetWeightKg.toFixed(1).replace('.', ',')} kg`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">IMC atual</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {bmi ? `${bmi} kg/m²` : '—'}
                </p>
                {patient.heightCm && (
                  <p className="text-xs text-slate-500 tabular-nums">
                    Altura {patient.heightCm} cm
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Contract Validity */}
          <section className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-800">
                Vigência do Contrato / Plano
              </p>
              {evalData.contract.hasContract ? (
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    evalData.contract.state === 'encerrado'
                      ? 'text-red-700'
                      : evalData.contract.state === 'encerrando'
                      ? 'text-amber-700'
                      : evalData.contract.state === 'nao_iniciado'
                      ? 'text-slate-500'
                      : 'text-emerald-700'
                  }`}
                >
                  {evalData.contract.state === 'encerrado'
                    ? 'Contrato encerrado'
                    : evalData.contract.state === 'encerrando'
                    ? `Encerra em ${evalData.contract.daysRemaining} dias`
                    : evalData.contract.state === 'nao_iniciado'
                    ? 'Início futuro'
                    : `Vigente · ${evalData.contract.daysRemaining ?? '—'} dias restantes`}
                </span>
              ) : (
                <span className="text-xs text-slate-500">Sem prazo fixo</span>
              )}
            </div>
            <p className="mt-1.5 text-sm font-medium text-slate-900">
              {patient.planName ||
                (patient.contractDurationMonths
                  ? `Plano de ${patient.contractDurationMonths} meses`
                  : 'Acompanhamento contínuo')}
            </p>
            {evalData.contract.hasContract && (
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Período: {formatDateBR(patient.contractStartDate)} até{' '}
                {formatDateBR(patient.contractEndDate)}
                {patient.contractDurationMonths
                  ? ` (${patient.contractDurationMonths} meses)`
                  : ''}
              </p>
            )}
          </section>

          {/* Cadence Details */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-800">
                Chat Online Semanal
              </p>
              <p className="mt-1.5 text-sm text-slate-900">
                {!patient.weeklyCheckInEnabled
                  ? 'Acompanhamento semanal desativado'
                  : !evalData.contract.isWithinValidity
                  ? 'Pausado (fora da vigência do contrato)'
                  : `Toda ${WEEKDAY_NAMES[patient.weeklyCheckInDay]}`}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Último envio: {formatDateBR(patient.lastWeeklyCheckInDate)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-800">
                Ciclo de Consultas
              </p>
              <p className="mt-1.5 text-sm text-slate-900">
                {FREQUENCY_LABELS[patient.appointmentFrequency]}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Última: {formatDateBR(patient.lastAppointmentDate)}
                {evalData.cycleDueDate
                  ? ` · Prevista: ${formatDateBR(evalData.cycleDueDate)}`
                  : ''}
              </p>
              {patient.nextAppointmentDate && (
                <p className="mt-1 text-xs font-medium text-blue-700 tabular-nums">
                  Próxima agendada: {formatDateBR(patient.nextAppointmentDate)}
                  {patient.nextAppointmentTime ? ` às ${patient.nextAppointmentTime}` : ''}
                </p>
              )}
            </div>
          </section>

          {/* Clinical Notes */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-700">
              Observações e Preferências Clínicas
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              {patient.clinicalNotes || 'Nenhuma observação clínica registrada.'}
            </p>
          </section>

          {/* Add Note Form */}
          <section className="border-t border-slate-200 pt-5 space-y-3">
            <h3 className="text-xs font-semibold text-slate-700">
              Histórico de Acompanhamento
            </h3>

            <form onSubmit={handleNoteSubmit} className="flex gap-2">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Adicionar anotação rápida ao histórico..."
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Registrar</span>
              </button>
            </form>

            {patient.logs.length === 0 ? (
              <p className="py-4 text-sm text-slate-500">
                Ainda não há registros de mensagens ou consultas para este paciente.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {patient.logs.map((log) => (
                  <li key={log.id} className="py-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                      <span className="font-medium text-slate-700">
                        {LOG_TYPE_LABEL[log.type]}
                      </span>
                      <span>
                        {formatDateBR(log.date)}
                        {log.weightKg !== undefined
                          ? ` · ${log.weightKg.toFixed(1).replace('.', ',')} kg`
                          : ''}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{log.summary}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Danger Zone */}
          <section className="border-t border-slate-200 pt-5">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Excluir cadastro do paciente</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-xs text-red-800">
                  Tem certeza? Todos os dados e histórico de {patient.name} serão removidos.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(patient.id);
                      onClose();
                    }}
                    className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                  >
                    Confirmar Exclusão
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
