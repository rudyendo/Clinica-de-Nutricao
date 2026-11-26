import { useMemo, useState } from 'react';
import {
  Calendar,
  Edit3,
  MessageSquare,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { AppSettings, Patient, PatientStatus } from '../types/patient';
import {
  evaluatePatientReminders,
  formatDateBR,
  FREQUENCY_LABELS,
  getInitials,
  WEEKDAY_SHORT,
} from '../utils/dateAndSchedule';
import { AppointmentModalMode } from './AppointmentModal';
import { MessagePurpose } from './MessageComposerModal';

interface PatientsViewProps {
  patients: Patient[];
  settings: AppSettings;
  referenceDateISO: string;
  onSelectPatient: (patient: Patient) => void;
  onEditPatient: (patient: Patient) => void;
  onDeletePatient: (patientId: string) => void;
  onNewPatient: () => void;
  onOpenComposer: (patient: Patient, purpose: MessagePurpose) => void;
  onOpenAppointmentModal: (patient: Patient, mode: AppointmentModalMode) => void;
}

const STATUS_LABELS: Record<PatientStatus, string> = {
  ativo: 'Em acompanhamento',
  pausado: 'Pausado',
  alta: 'Alta clínica',
};

export function PatientsView({
  patients,
  settings,
  referenceDateISO,
  onSelectPatient,
  onEditPatient,
  onDeletePatient,
  onNewPatient,
  onOpenComposer,
  onOpenAppointmentModal,
}: PatientsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | PatientStatus>('ativo');
  const [patientPendingDelete, setPatientPendingDelete] = useState<Patient | null>(null);

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return patients
      .filter((p) => (statusFilter === 'todos' ? true : p.status === statusFilter))
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q) ||
          p.goal.toLowerCase().includes(q) ||
          (p.email && p.email.toLowerCase().includes(q)) ||
          (p.clinicalNotes && p.clinicalNotes.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [patients, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    return {
      todos: patients.length,
      ativo: patients.filter((p) => p.status === 'ativo').length,
      pausado: patients.filter((p) => p.status === 'pausado').length,
      alta: patients.filter((p) => p.status === 'alta').length,
    };
  }, [patients]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Cadastro de Pacientes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Gerencie fichas clínicas, dia da mensagem semanal e periodicidade das consultas.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewPatient}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <UserPlus className="h-4 w-4" />
          <span>Novo Paciente</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {(['ativo', 'pausado', 'alta', 'todos'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'todos' ? 'Todos' : STATUS_LABELS[tab]} ({counts[tab]})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nome, telefone ou objetivo..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {patients.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-900">
              Você ainda não possui pacientes cadastrados
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Adicione seu primeiro paciente para começar a controlar o suporte semanal e retornos mensais.
            </p>
            <button
              type="button"
              onClick={onNewPatient}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Cadastrar Primeiro Paciente</span>
            </button>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              Nenhum paciente encontrado com os filtros atuais
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tente limpar a busca ou selecionar outra aba de status.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="px-5 py-3">Paciente</th>
                  <th className="px-5 py-3">Objetivo & Peso</th>
                  <th className="px-5 py-3">Vigência do Plano</th>
                  <th className="px-5 py-3">Chat Semanal</th>
                  <th className="px-5 py-3">Retorno / Consulta</th>
                  <th className="px-5 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((patient) => {
                  const evalData = evaluatePatientReminders(
                    patient,
                    referenceDateISO,
                    settings
                  );
                  return (
                    <tr
                      key={patient.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onSelectPatient(patient)}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-display text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
                          >
                            {getInitials(patient.name)}
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onSelectPatient(patient)}
                              className="block truncate text-left font-semibold text-slate-900 hover:text-blue-700"
                            >
                              {patient.name}
                            </button>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {patient.phone} · {STATUS_LABELS[patient.status]}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 tabular-nums">
                        <p className="font-medium text-slate-800">{patient.goal}</p>
                        <p className="text-xs text-slate-500">
                          {patient.currentWeightKg !== undefined
                            ? `${patient.currentWeightKg.toFixed(1).replace('.', ',')} kg`
                            : 'Peso não inf.'}
                          {patient.targetWeightKg !== undefined
                            ? ` → Meta ${patient.targetWeightKg
                                .toFixed(1)
                                .replace('.', ',')} kg`
                            : ''}
                        </p>
                      </td>

                      <td className="px-5 py-3.5 tabular-nums">
                        {evalData.contract.hasContract ? (
                          <>
                            <p className="font-medium text-slate-800">
                              {patient.contractDurationMonths
                                ? `${patient.contractDurationMonths} meses`
                                : 'Prazo definido'}
                            </p>
                            <p
                              className={`text-xs ${
                                evalData.contract.state === 'encerrado'
                                  ? 'font-medium text-red-700'
                                  : evalData.contract.state === 'encerrando'
                                  ? 'font-medium text-amber-700'
                                  : 'text-slate-500'
                              }`}
                            >
                              {evalData.contract.state === 'encerrado'
                                ? `Encerrado em ${formatDateBR(patient.contractEndDate)}`
                                : `Até ${formatDateBR(patient.contractEndDate)}`}
                            </p>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">Sem prazo fixo</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 tabular-nums">
                        {!patient.weeklyCheckInEnabled ? (
                          <span className="text-xs text-slate-400">Desativado</span>
                        ) : !evalData.contract.isWithinValidity ? (
                          <span className="text-xs text-slate-400">
                            Fora da vigência
                          </span>
                        ) : (
                          <>
                            <p className="font-medium text-slate-800">
                              Toda {WEEKDAY_SHORT[patient.weeklyCheckInDay]}
                            </p>
                            <p className="text-xs text-slate-500">
                              Última: {formatDateBR(patient.lastWeeklyCheckInDate)}
                            </p>
                          </>
                        )}
                      </td>

                      <td className="px-5 py-3.5 tabular-nums">
                        <p className="font-medium text-slate-800">
                          {FREQUENCY_LABELS[patient.appointmentFrequency]}
                        </p>
                        {patient.nextAppointmentDate &&
                        patient.nextAppointmentDate >= referenceDateISO ? (
                          <p className="text-xs font-medium text-blue-700">
                            Agendada: {formatDateBR(patient.nextAppointmentDate)}
                            {patient.nextAppointmentTime
                              ? ` às ${patient.nextAppointmentTime}`
                              : ''}
                          </p>
                        ) : evalData.appointmentState === 'contrato_encerrado' ? (
                          <p className="text-xs text-slate-400">
                            Lembretes encerrados (fim do contrato)
                          </p>
                        ) : evalData.appointmentState === 'atrasado_agendar' ? (
                          <p className="text-xs font-medium text-red-700">
                            Ciclo vencido · Última {formatDateBR(patient.lastAppointmentDate)}
                          </p>
                        ) : evalData.appointmentState === 'periodo_agendar' ? (
                          <p className="text-xs font-medium text-amber-700">
                            Período de agendar · Última{' '}
                            {formatDateBR(patient.lastAppointmentDate)}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Última: {formatDateBR(patient.lastAppointmentDate)}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenComposer(patient, 'weekly')}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-blue-700"
                            title="Enviar mensagem no chat"
                            aria-label={`Enviar mensagem para ${patient.name}`}
                          >
                            <MessageSquare className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenAppointmentModal(patient, 'schedule')}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-blue-700"
                            title="Agendar consulta"
                            aria-label={`Agendar consulta para ${patient.name}`}
                          >
                            <Calendar className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditPatient(patient)}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                            title="Editar cadastro"
                            aria-label={`Editar ${patient.name}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPatientPendingDelete(patient)}
                            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                            title="Excluir paciente"
                            aria-label={`Excluir ${patient.name}`}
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
      {patientPendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-patient-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="delete-patient-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Excluir paciente
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Tem certeza que deseja excluir{' '}
              <span className="font-semibold text-slate-900">
                {patientPendingDelete.name}
              </span>
              ? O cadastro, histórico de check-ins, consultas e tarefas vinculadas serão removidos permanentemente.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPatientPendingDelete(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePatient(patientPendingDelete.id);
                  setPatientPendingDelete(null);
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
