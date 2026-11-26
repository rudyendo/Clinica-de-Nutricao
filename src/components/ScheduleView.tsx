import {
  AlertTriangle,
  Calendar,
  Clock,
  MessageSquare,
} from 'lucide-react';
import { AppSettings, Patient } from '../types/patient';
import {
  evaluatePatientReminders,
  formatDateBR,
  FREQUENCY_LABELS,
} from '../utils/dateAndSchedule';
import { AppointmentModalMode } from './AppointmentModal';
import { MessagePurpose } from './MessageComposerModal';

interface ScheduleViewProps {
  patients: Patient[];
  settings: AppSettings;
  referenceDateISO: string;
  onSelectPatient: (patient: Patient) => void;
  onOpenComposer: (patient: Patient, purpose: MessagePurpose) => void;
  onOpenAppointmentModal: (patient: Patient, mode: AppointmentModalMode) => void;
}

export function ScheduleView({
  patients,
  settings,
  referenceDateISO,
  onSelectPatient,
  onOpenComposer,
  onOpenAppointmentModal,
}: ScheduleViewProps) {
  const activePatients = patients.filter((p) => p.status === 'ativo');

  const cycleMatrix = activePatients
    .map((patient) => ({
      patient,
      evalData: evaluatePatientReminders(patient, referenceDateISO, settings),
    }))
    .sort((a, b) => {
      const rank = (state: string) => {
        if (state === 'atrasado_agendar') return 0;
        if (state === 'sem_historico_agendar') return 1;
        if (state === 'periodo_agendar') return 2;
        if (state === 'consulta_hoje') return 3;
        if (state === 'agendada') return 4;
        return 5;
      };
      const diffRank =
        rank(a.evalData.appointmentState) - rank(b.evalData.appointmentState);
      if (diffRank !== 0) return diffRank;
      return (a.evalData.daysUntilDue ?? 999) - (b.evalData.daysUntilDue ?? 999);
    });

  const needsBookingCount = cycleMatrix.filter(({ evalData }) =>
    ['atrasado_agendar', 'sem_historico_agendar', 'periodo_agendar'].includes(
      evalData.appointmentState
    )
  ).length;

  const scheduledCount = cycleMatrix.filter(({ evalData }) =>
    ['consulta_hoje', 'agendada'].includes(evalData.appointmentState)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Retornos Mensais & Ciclos
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Acompanhamento completo do intervalo de consultas de todos os pacientes ativos, ordenado por prioridade de agendamento.
          </p>
        </div>
        <div className="text-xs text-slate-500 tabular-nums shrink-0">
          <span>{needsBookingCount} para agendar</span>
          <span aria-hidden="true"> · </span>
          <span>{scheduledCount} agendados</span>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white">
        {cycleMatrix.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">
            Nenhum paciente ativo cadastrado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Paciente</th>
                  <th className="px-5 py-3">Vigência</th>
                  <th className="px-5 py-3">Frequência</th>
                  <th className="px-5 py-3">Última consulta</th>
                  <th className="px-5 py-3">Previsão / Situação</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cycleMatrix.map(({ patient, evalData }) => {
                  const state = evalData.appointmentState;
                  return (
                    <tr key={patient.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        <button
                          type="button"
                          onClick={() => onSelectPatient(patient)}
                          className="text-left hover:text-blue-700"
                        >
                          {patient.name}
                        </button>
                        <p className="text-xs font-normal text-slate-500">
                          {patient.goal}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs tabular-nums">
                        {evalData.contract.hasContract ? (
                          <div>
                            <p className="font-medium text-slate-800">
                              {patient.contractDurationMonths
                                ? `${patient.contractDurationMonths} meses`
                                : 'Contrato'}
                            </p>
                            <p
                              className={
                                evalData.contract.state === 'encerrado'
                                  ? 'text-red-700 font-medium'
                                  : evalData.contract.state === 'encerrando'
                                  ? 'text-amber-700 font-medium'
                                  : 'text-slate-500'
                              }
                            >
                              {evalData.contract.state === 'encerrado'
                                ? `Encerrado ${formatDateBR(patient.contractEndDate)}`
                                : `Até ${formatDateBR(patient.contractEndDate)}`}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">Sem prazo</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 tabular-nums">
                        {FREQUENCY_LABELS[patient.appointmentFrequency]}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 tabular-nums">
                        {patient.lastAppointmentDate
                          ? `${formatDateBR(patient.lastAppointmentDate)} (${
                              evalData.daysSinceLastAppointment
                            }d)`
                          : 'Não registrada'}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums">
                        {state === 'contrato_encerrado' && (
                          <span className="text-xs text-slate-400">
                            Contrato encerrado — lembretes pausados
                          </span>
                        )}
                        {state === 'atrasado_agendar' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              Venceu há {Math.abs(evalData.daysUntilDue ?? 0)} dias — Agendar
                            </span>
                          </span>
                        )}
                        {state === 'periodo_agendar' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              No período ({evalData.daysUntilDue}d para completar ciclo)
                            </span>
                          </span>
                        )}
                        {state === 'sem_historico_agendar' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            <span>Aguardando primeira consulta</span>
                          </span>
                        )}
                        {state === 'consulta_hoje' && (
                          <span className="text-xs font-semibold text-blue-700">
                            Consulta marcada para hoje
                            {patient.nextAppointmentTime
                              ? ` às ${patient.nextAppointmentTime}`
                              : ''}
                          </span>
                        )}
                        {state === 'agendada' && (
                          <span className="text-xs font-medium text-emerald-700">
                            Agendada para {formatDateBR(patient.nextAppointmentDate)}
                            {patient.nextAppointmentTime
                              ? ` às ${patient.nextAppointmentTime}`
                              : ''}
                          </span>
                        )}
                        {state === 'em_dia' && (
                          <span className="text-xs text-slate-500">
                            {evalData.contract.endDate &&
                            evalData.cycleDueDate &&
                            evalData.cycleDueDate > evalData.contract.endDate
                              ? 'Último ciclo dentro do contrato concluído'
                              : `Prevista para ${formatDateBR(
                                  evalData.cycleDueDate ?? undefined
                                )} (em ${evalData.daysUntilDue}d)`}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenComposer(patient, 'appointment')}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-slate-500" />
                            <span>Convidar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenAppointmentModal(patient, 'schedule')}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                          >
                            <Calendar className="h-3.5 w-3.5 text-slate-500" />
                            <span>
                              {patient.nextAppointmentDate ? 'Remarcar' : 'Agendar'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenAppointmentModal(patient, 'complete')}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                          >
                            Concluir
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
      </section>
    </div>
  );
}
