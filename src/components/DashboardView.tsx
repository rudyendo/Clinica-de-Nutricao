import { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { AppSettings, DailyTask, Patient } from '../types/patient';
import {
  addDaysISO,
  buildUnifiedWorkweekItems,
  CalendarItemKind,
  formatWeekRangeBR,
  getMondayOfWeekISO,
  getTodayISO,
  getWeekday,
  getWeekMonToFriISOs,
  parseLocalDate,
  UnifiedCalendarItem,
  WEEKDAY_NAMES,
  WEEKDAY_SHORT,
} from '../utils/dateAndSchedule';
import { AppointmentModalMode } from './AppointmentModal';
import { MessagePurpose } from './MessageComposerModal';

interface DashboardViewProps {
  patients: Patient[];
  tasks: DailyTask[];
  settings: AppSettings;
  weekMondayISO: string;
  onChangeWeekMonday: (mondayISO: string) => void;
  onSelectPatient: (patient: Patient) => void;
  onNewPatient: () => void;
  onMarkWeeklySent: (patientId: string, dateISO: string) => void;
  onUndoWeeklySent: (patientId: string, dateISO: string) => void;
  onOpenComposer: (patient: Patient, purpose: MessagePurpose) => void;
  onOpenAppointmentModal: (patient: Patient, mode: AppointmentModalMode) => void;
  onOpenTaskModal: (dateISO?: string) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onEnableNotifications: () => void;
}

type CalendarFilter = 'todos' | CalendarItemKind;

export function DashboardView({
  patients,
  tasks,
  settings,
  weekMondayISO,
  onChangeWeekMonday,
  onSelectPatient,
  onNewPatient,
  onMarkWeeklySent,
  onUndoWeeklySent,
  onOpenComposer,
  onOpenAppointmentModal,
  onOpenTaskModal,
  onToggleTask,
  onDeleteTask,
  onEnableNotifications,
}: DashboardViewProps) {
  const [filterKind, setFilterKind] = useState<CalendarFilter>('todos');

  const todayISO = getTodayISO();
  const currentWeekMonday = getMondayOfWeekISO(todayISO);
  const isCurrentWeek = weekMondayISO === currentWeekMonday;
  const workweekDates = useMemo(
    () => getWeekMonToFriISOs(weekMondayISO),
    [weekMondayISO]
  );

  const { byDay, weekendCount } = useMemo(
    () =>
      buildUnifiedWorkweekItems(
        patients,
        tasks,
        weekMondayISO,
        todayISO,
        settings
      ),
    [patients, tasks, weekMondayISO, todayISO, settings]
  );

  const allWeekItems = useMemo(
    () => workweekDates.flatMap((d) => byDay[d] || []),
    [workweekDates, byDay]
  );

  const counts = useMemo(() => {
    const todayPending = (byDay[todayISO] || []).filter((i) => !i.completed).length;
    return {
      todos: allWeekItems.length,
      consulta: allWeekItems.filter((i) => i.kind === 'consulta').length,
      checkin_semanal: allWeekItems.filter((i) => i.kind === 'checkin_semanal').length,
      agendar_retorno: allWeekItems.filter((i) => i.kind === 'agendar_retorno').length,
      tarefa: allWeekItems.filter((i) => i.kind === 'tarefa').length,
      todayPending,
    };
  }, [allWeekItems, byDay, todayISO]);

  const notificationSupported = typeof window !== 'undefined' && 'Notification' in window;
  const showNotificationOptIn =
    notificationSupported && !settings.browserNotificationsEnabled;

  const filterItem = (item: UnifiedCalendarItem) => {
    if (filterKind !== 'todos' && item.kind !== filterKind) return false;
    return true;
  };

  return (
    <div className="space-y-6">
      {/* Top Page Header matching reference layout */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-xs font-medium tracking-wide text-slate-500">
            {settings.nutritionistName} · Acompanhamento Clínico e Retornos
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNewPatient}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4" />
            <span>Novo Paciente</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenTaskModal(isCurrentWeek ? todayISO : weekMondayISO)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Nova Tarefa</span>
          </button>
        </div>
      </div>

      {/* Optional Today's Reminder Notice */}
      {isCurrentWeek && counts.todayPending > 0 && showNotificationOptIn && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-xs text-slate-800 tabular-nums">
            <Bell className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong className="font-semibold">Lembrete de hoje:</strong>{' '}
              {counts.todayPending}{' '}
              {counts.todayPending === 1
                ? 'atividade pendente na agenda'
                : 'atividades pendentes na agenda'}{' '}
              ({WEEKDAY_NAMES[getWeekday(todayISO)]}).
            </span>
          </div>
          <button
            type="button"
            onClick={onEnableNotifications}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100/60 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Ativar alertas no navegador
          </button>
        </div>
      )}

      {/* Main White Container Card: Cronograma Integrado */}
      <section
        aria-label="Cronograma Integrado da Semana"
        className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm"
      >
        {/* Subtle top gradient bar like reference */}
        <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500" />

        <div className="p-5 sm:p-6 space-y-5">
          {/* Card Header */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">
                  Cronograma Integrado
                </h2>
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  {formatWeekRangeBR(weekMondayISO)}
                </p>
              </div>
            </div>

            {/* Week Controls + Filter Pills */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { id: 'todos', label: `Tudo (${counts.todos})` },
                    { id: 'consulta', label: `Consultas (${counts.consulta})` },
                    { id: 'checkin_semanal', label: `Check-in (${counts.checkin_semanal})` },
                    { id: 'agendar_retorno', label: `Retornos (${counts.agendar_retorno})` },
                    { id: 'tarefa', label: `Tarefas (${counts.tarefa})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterKind(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      filterKind === tab.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => onChangeWeekMonday(addDaysISO(weekMondayISO, -7))}
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  aria-label="Semana anterior"
                  title="Semana anterior"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeWeekMonday(currentWeekMonday)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isCurrentWeek
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  Hoje
                </button>
                <button
                  type="button"
                  onClick={() => onChangeWeekMonday(addDaysISO(weekMondayISO, 7))}
                  className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  aria-label="Próxima semana"
                  title="Próxima semana"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 5-Column Monday to Friday Calendar */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-5">
            {workweekDates.map((dateISO) => {
              const weekday = getWeekday(dateISO);
              const dayNumber = parseLocalDate(dateISO).getDate();
              const isTodayCol = dateISO === todayISO;
              const rawItems = byDay[dateISO] || [];
              const visibleItems = rawItems.filter(filterItem);

              return (
                <div
                  key={dateISO}
                  className={`flex min-h-[420px] flex-col rounded-2xl border p-3 transition-colors ${
                    isTodayCol
                      ? 'border-blue-400 bg-blue-50/15 ring-1 ring-blue-500/20'
                      : 'border-slate-200/80 bg-slate-50/50'
                  }`}
                >
                  {/* Centered Day Column Header matching reference */}
                  <div className="relative mb-3 flex flex-col items-center border-b border-slate-200/70 pb-3 pt-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {WEEKDAY_SHORT[weekday]}.
                    </span>
                    <span
                      className={`mt-0.5 font-display text-xl font-bold tabular-nums ${
                        isTodayCol ? 'text-blue-600' : 'text-slate-900'
                      }`}
                    >
                      {dayNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenTaskModal(dateISO)}
                      className="absolute right-0 top-0 rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-blue-600"
                      title={`Nova tarefa para ${WEEKDAY_NAMES[weekday]}`}
                      aria-label={`Adicionar tarefa em ${WEEKDAY_NAMES[weekday]}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Cards inside Day Column */}
                  <div className="flex-1 space-y-2.5">
                    {visibleItems.length === 0 ? (
                      <div className="flex h-40 flex-col items-center justify-center text-center">
                        <p className="text-xs text-slate-400">
                          Sem compromissos
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenTaskModal(dateISO)}
                          className="mt-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
                        >
                          + Adicionar
                        </button>
                      </div>
                    ) : (
                      visibleItems.map((item) => {
                        // Determine visual card theme by state & kind
                        // Green = completed; Blue = scheduled consultation; Amber = booking return / today pending; Red = overdue
                        let cardTheme =
                          'border-slate-200 bg-white hover:border-slate-300';
                        let tagBg = 'bg-slate-700 text-white';
                        let subBarBg = 'bg-slate-100 text-slate-700';
                        let footerAccent = 'text-slate-600';
                        let tagLabel = 'Tarefa';

                        if (item.completed) {
                          cardTheme =
                            'border-emerald-300 bg-emerald-50/75 hover:border-emerald-400';
                          tagBg = 'bg-emerald-600 text-white';
                          subBarBg = 'bg-emerald-100/80 text-emerald-800';
                          footerAccent = 'text-emerald-700';
                        } else if (item.overdue) {
                          cardTheme =
                            'border-red-300 bg-red-50/45 hover:border-red-400';
                          tagBg = 'bg-red-600 text-white';
                          subBarBg = 'bg-red-100/70 text-red-800';
                          footerAccent = 'text-red-700';
                        } else if (item.kind === 'consulta') {
                          cardTheme =
                            'border-blue-300 bg-blue-50/55 hover:border-blue-400';
                          tagBg = 'bg-blue-600 text-white';
                          subBarBg = 'bg-blue-100/70 text-blue-800';
                          footerAccent = 'text-blue-700';
                        } else if (item.kind === 'agendar_retorno') {
                          cardTheme =
                            'border-amber-300 bg-amber-50/75 hover:border-amber-400';
                          tagBg = 'bg-amber-600 text-white';
                          subBarBg = 'bg-amber-100/80 text-amber-900';
                          footerAccent = 'text-amber-800';
                        } else if (item.kind === 'checkin_semanal') {
                          cardTheme =
                            'border-emerald-200 bg-white hover:border-emerald-300';
                          tagBg = 'bg-teal-700 text-white';
                          subBarBg = 'bg-slate-100 text-slate-700';
                          footerAccent = 'text-slate-600';
                        }

                        if (item.kind === 'consulta') {
                          tagLabel = item.time
                            ? `Consulta · ${item.time}`
                            : 'Consulta';
                        } else if (item.kind === 'checkin_semanal') {
                          tagLabel = item.completed ? 'Check-in OK' : 'Check-in';
                        } else if (item.kind === 'agendar_retorno') {
                          tagLabel = item.overdue
                            ? 'Retorno vencido'
                            : 'Agendar retorno';
                        } else {
                          tagLabel = item.time
                            ? `Tarefa · ${item.time}`
                            : 'Tarefa';
                        }

                        // Top-right toggle action
                        const handleToggleCheck = () => {
                          if (item.kind === 'checkin_semanal' && item.patient) {
                            if (item.completed) {
                              onUndoWeeklySent(
                                item.patient.id,
                                item.patient.lastWeeklyCheckInDate || item.dateISO
                              );
                            } else {
                              onMarkWeeklySent(item.patient.id, item.dateISO);
                            }
                          } else if (item.kind === 'consulta' && item.patient) {
                            onOpenAppointmentModal(item.patient, 'complete');
                          } else if (item.kind === 'agendar_retorno' && item.patient) {
                            onOpenAppointmentModal(item.patient, 'schedule');
                          } else if (item.kind === 'tarefa' && item.task) {
                            onToggleTask(item.task.id);
                          }
                        };

                        return (
                          <div
                            key={item.id}
                            className={`group rounded-xl border p-3 transition-all ${cardTheme}`}
                          >
                            {/* Top Row: Category Badge + Checkmark Box */}
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase tabular-nums ${tagBg}`}
                              >
                                {tagLabel}
                              </span>

                              <div className="flex items-center gap-1">
                                {item.kind === 'tarefa' && item.task && (
                                  <button
                                    type="button"
                                    onClick={() => onDeleteTask(item.task!.id)}
                                    className="rounded p-1 text-slate-400 opacity-0 transition-opacity hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
                                    title="Excluir tarefa"
                                    aria-label={`Excluir ${item.title}`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={handleToggleCheck}
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                    item.completed
                                      ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                                      : 'border-slate-300 bg-white text-transparent hover:border-slate-400 hover:text-slate-400'
                                  }`}
                                  title={
                                    item.kind === 'consulta'
                                      ? 'Marcar consulta como realizada'
                                      : item.kind === 'agendar_retorno'
                                      ? 'Agendar consulta de retorno'
                                      : item.completed
                                      ? 'Desmarcar'
                                      : 'Concluir'
                                  }
                                  aria-label={`Alternar status de ${item.title}`}
                                >
                                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                </button>
                              </div>
                            </div>

                            {/* Primary Title */}
                            {item.patient ? (
                              <button
                                type="button"
                                onClick={() => onSelectPatient(item.patient!)}
                                className={`mt-2 block w-full truncate text-left text-xs font-bold uppercase tracking-wide text-slate-900 hover:text-blue-700 ${
                                  item.completed ? 'line-through decoration-slate-400' : ''
                                }`}
                              >
                                {item.title}
                              </button>
                            ) : (
                              <p
                                className={`mt-2 truncate text-xs font-bold uppercase tracking-wide text-slate-900 ${
                                  item.completed ? 'line-through decoration-slate-400' : ''
                                }`}
                              >
                                {item.title}
                              </p>
                            )}

                            {/* Info Sub-bar like reference */}
                            <div
                              className={`mt-2 truncate rounded-md px-2 py-1 text-[11px] font-medium tabular-nums ${subBarBg}`}
                            >
                              {item.patient
                                ? `${item.patient.goal} · ${item.patient.phone}`
                                : item.subtitle}
                            </div>

                            {/* Contextual Detail & Quick Actions */}
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span
                                className={`truncate text-[11px] font-semibold tabular-nums ${footerAccent}`}
                              >
                                {item.kind === 'consulta'
                                  ? 'Consulta agendada'
                                  : item.subtitle}
                              </span>

                              <div className="flex items-center gap-1 shrink-0">
                                {item.kind === 'checkin_semanal' &&
                                  item.patient &&
                                  !item.completed && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onOpenComposer(item.patient!, 'weekly')
                                      }
                                      className="inline-flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-white"
                                      title="Preparar mensagem no chat"
                                    >
                                      <MessageSquare className="h-3 w-3" />
                                      <span>Chat</span>
                                    </button>
                                  )}

                                {item.kind === 'agendar_retorno' && item.patient && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onOpenComposer(item.patient!, 'appointment')
                                      }
                                      className="inline-flex items-center gap-1 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-white"
                                      title="Enviar convite no chat"
                                    >
                                      <MessageSquare className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onOpenAppointmentModal(
                                          item.patient!,
                                          'schedule'
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-slate-800"
                                    >
                                      <Calendar className="h-3 w-3" />
                                      <span>Agendar</span>
                                    </button>
                                  </>
                                )}

                                {item.kind === 'consulta' && item.patient && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenAppointmentModal(
                                        item.patient!,
                                        'schedule'
                                      )
                                    }
                                    className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-white"
                                  >
                                    Remarcar
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {weekendCount > 0 && (
            <p className="text-xs text-slate-500 tabular-nums">
              Existem {weekendCount}{' '}
              {weekendCount === 1
                ? 'atividade programada para sábado ou domingo'
                : 'atividades programadas para sábado ou domingo'}
              . Você pode visualizá-las na aba Pacientes.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
