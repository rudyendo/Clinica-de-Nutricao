import {
  AppSettings,
  AppointmentFrequency,
  DailyTask,
  Patient,
  Weekday,
} from '../types/patient';

export const WEEKDAY_NAMES: Record<Weekday, string> = {
  0: 'Domingo',
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
};

export const WEEKDAY_SHORT: Record<Weekday, string> = {
  0: 'Dom',
  1: 'Seg',
  2: 'Ter',
  3: 'Qua',
  4: 'Qui',
  5: 'Sex',
  6: 'Sáb',
};

export const MON_TO_FRI_DAYS: Weekday[] = [1, 2, 3, 4, 5];
export const MON_TO_SUN_DAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

export const FREQUENCY_LABELS: Record<AppointmentFrequency, string> = {
  mensal: 'Mensal (30 dias)',
  quinzenal: 'Quinzenal (15 dias)',
  bimestral: 'Bimestral (60 dias)',
  personalizado: 'Personalizado',
};

export const FREQUENCY_DEFAULT_DAYS: Record<AppointmentFrequency, number> = {
  mensal: 30,
  quinzenal: 15,
  bimestral: 60,
  personalizado: 45,
};

export function toLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return toLocalDateISO(new Date());
}

export function parseLocalDate(dateISO: string): Date {
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysISO(dateISO: string, days: number): string {
  const d = parseLocalDate(dateISO);
  d.setDate(d.getDate() + days);
  return toLocalDateISO(d);
}

export function addMonthsISO(dateISO: string, months: number): string {
  const d = parseLocalDate(dateISO);
  const targetDay = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDayOfTargetMonth = new Date(
    d.getFullYear(),
    d.getMonth() + 1,
    0
  ).getDate();
  d.setDate(Math.min(targetDay, lastDayOfTargetMonth));
  return toLocalDateISO(d);
}

export function diffDays(fromISO: string, toISO: string): number {
  const from = parseLocalDate(fromISO);
  const to = parseLocalDate(toISO);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

export function getWeekday(dateISO: string): Weekday {
  return parseLocalDate(dateISO).getDay() as Weekday;
}

export function getMondayOfWeekISO(dateISO: string): string {
  const day = getWeekday(dateISO);
  const offsetToMonday = day === 0 ? -6 : 1 - day;
  return addDaysISO(dateISO, offsetToMonday);
}

export function getWeekMonToFriISOs(mondayISO: string): string[] {
  return [0, 1, 2, 3, 4].map((offset) => addDaysISO(mondayISO, offset));
}

export function formatDateBR(dateISO?: string): string {
  if (!dateISO) return '—';
  const [y, m, d] = dateISO.split('-');
  if (!y || !m || !d) return dateISO;
  return `${d}/${m}/${y}`;
}

export function formatShortDateBR(dateISO?: string): string {
  if (!dateISO) return '—';
  const [, m, d] = dateISO.split('-');
  if (!m || !d) return dateISO;
  return `${d}/${m}`;
}

export function formatWeekRangeBR(mondayISO: string): string {
  const fridayISO = addDaysISO(mondayISO, 4);
  const mon = parseLocalDate(mondayISO);
  const fri = parseLocalDate(fridayISO);
  const monthFmt = new Intl.DateTimeFormat('pt-BR', { month: 'long' });

  if (mon.getMonth() === fri.getMonth()) {
    return `${mon.getDate()} a ${fri.getDate()} de ${monthFmt.format(fri)} de ${fri.getFullYear()}`;
  }
  const shortMonthFmt = new Intl.DateTimeFormat('pt-BR', { month: 'short' });
  return `${mon.getDate()} ${shortMonthFmt.format(mon)} – ${fri.getDate()} ${shortMonthFmt.format(fri)} ${fri.getFullYear()}`;
}

export function formatFullDateHeaderBR(dateISO: string): string {
  const date = parseLocalDate(dateISO);
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function calculateAge(birthDateISO?: string): number | null {
  if (!birthDateISO) return null;
  const birth = parseLocalDate(birthDateISO);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 && age < 130 ? age : null;
}

export function calculateBMI(weightKg?: number, heightCm?: number): string | null {
  if (!weightKg || !heightCm || heightCm <= 0) return null;
  const meters = heightCm / 100;
  const bmi = weightKg / (meters * meters);
  return bmi.toFixed(1).replace('.', ',');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export type ContractValidityState =
  | 'sem_contrato'
  | 'nao_iniciado'
  | 'vigente'
  | 'encerrando'
  | 'encerrado';

export interface ContractStatusInfo {
  hasContract: boolean;
  startDate?: string;
  endDate?: string;
  isWithinValidity: boolean;
  state: ContractValidityState;
  daysRemaining: number | null;
}

export function getContractStatus(
  patient: Patient,
  referenceDateISO: string
): ContractStatusInfo {
  const start = patient.contractStartDate;
  const end = patient.contractEndDate;

  if (!start && !end) {
    return {
      hasContract: false,
      isWithinValidity: true,
      state: 'sem_contrato',
      daysRemaining: null,
    };
  }

  if (start && referenceDateISO < start) {
    return {
      hasContract: true,
      startDate: start,
      endDate: end,
      isWithinValidity: false,
      state: 'nao_iniciado',
      daysRemaining: end ? diffDays(start, end) : null,
    };
  }

  if (end && referenceDateISO > end) {
    return {
      hasContract: true,
      startDate: start,
      endDate: end,
      isWithinValidity: false,
      state: 'encerrado',
      daysRemaining: diffDays(referenceDateISO, end),
    };
  }

  const daysRemaining = end ? diffDays(referenceDateISO, end) : null;
  const state: ContractValidityState =
    daysRemaining !== null && daysRemaining <= 15 ? 'encerrando' : 'vigente';

  return {
    hasContract: true,
    startDate: start,
    endDate: end,
    isWithinValidity: true,
    state,
    daysRemaining,
  };
}

export type WeeklyCheckInState =
  | 'desativado'
  | 'enviado_hoje'
  | 'pendente_hoje'
  | 'atrasado_semana'
  | 'enviado_semana'
  | 'agendado_semana';

export type AppointmentBookingState =
  | 'inativo'
  | 'contrato_encerrado'
  | 'consulta_hoje'
  | 'agendada'
  | 'atrasado_agendar'
  | 'periodo_agendar'
  | 'sem_historico_agendar'
  | 'em_dia';

export interface PatientEvaluation {
  contract: ContractStatusInfo;
  weeklyState: WeeklyCheckInState;
  weeklyDaysOverdue: number;
  daysSinceLastCheckIn: number | null;
  scheduledDateThisWeek: string;

  appointmentState: AppointmentBookingState;
  daysSinceLastAppointment: number | null;
  cycleDueDate: string | null;
  daysUntilDue: number | null;
  daysUntilNextAppointment: number | null;
}

export function evaluatePatientReminders(
  patient: Patient,
  referenceDateISO: string,
  settings: AppSettings
): PatientEvaluation {
  const contract = getContractStatus(patient, referenceDateISO);

  const mondayISO = getMondayOfWeekISO(referenceDateISO);
  const sundayISO = addDaysISO(mondayISO, 6);
  const monOffset = patient.weeklyCheckInDay === 0 ? 6 : patient.weeklyCheckInDay - 1;
  const scheduledDateThisWeek = addDaysISO(mondayISO, monOffset);

  const daysSinceLastCheckIn = patient.lastWeeklyCheckInDate
    ? diffDays(patient.lastWeeklyCheckInDate, referenceDateISO)
    : null;

  let weeklyState: WeeklyCheckInState = 'desativado';
  let weeklyDaysOverdue = 0;

  if (
    patient.status === 'ativo' &&
    patient.weeklyCheckInEnabled &&
    contract.isWithinValidity
  ) {
    const sentOnRef = patient.lastWeeklyCheckInDate === referenceDateISO;
    const sentInCurrentWeek =
      Boolean(patient.lastWeeklyCheckInDate) &&
      patient.lastWeeklyCheckInDate! >= mondayISO &&
      patient.lastWeeklyCheckInDate! <= sundayISO &&
      patient.lastWeeklyCheckInDate! <= referenceDateISO;

    if (sentOnRef) {
      weeklyState = 'enviado_hoje';
    } else if (sentInCurrentWeek) {
      weeklyState = 'enviado_semana';
    } else if (scheduledDateThisWeek === referenceDateISO) {
      weeklyState = 'pendente_hoje';
    } else if (scheduledDateThisWeek < referenceDateISO) {
      weeklyState = 'atrasado_semana';
      weeklyDaysOverdue = diffDays(scheduledDateThisWeek, referenceDateISO);
    } else {
      weeklyState = 'agendado_semana';
    }
  }

  let appointmentState: AppointmentBookingState = 'inativo';
  const daysSinceLastAppointment = patient.lastAppointmentDate
    ? diffDays(patient.lastAppointmentDate, referenceDateISO)
    : null;

  const cycleDays = patient.appointmentCycleDays || 30;
  const leadDays = patient.reminderLeadDays ?? settings.defaultReminderLeadDays;
  const cycleDueDate = patient.lastAppointmentDate
    ? addDaysISO(patient.lastAppointmentDate, cycleDays)
    : null;
  const daysUntilDue = cycleDueDate ? diffDays(referenceDateISO, cycleDueDate) : null;

  let daysUntilNextAppointment: number | null = null;

  if (patient.status === 'ativo') {
    if (patient.nextAppointmentDate && patient.nextAppointmentDate >= referenceDateISO) {
      daysUntilNextAppointment = diffDays(referenceDateISO, patient.nextAppointmentDate);
      appointmentState =
        patient.nextAppointmentDate === referenceDateISO ? 'consulta_hoje' : 'agendada';
    } else if (!contract.isWithinValidity) {
      appointmentState =
        contract.state === 'encerrado' ? 'contrato_encerrado' : 'inativo';
    } else if (!patient.lastAppointmentDate) {
      appointmentState = 'sem_historico_agendar';
    } else if (
      contract.endDate &&
      cycleDueDate &&
      cycleDueDate > contract.endDate
    ) {
      // Next periodic cycle falls after contract expiration
      appointmentState = 'em_dia';
    } else if (daysUntilDue !== null && daysUntilDue < 0) {
      appointmentState = 'atrasado_agendar';
    } else if (daysUntilDue !== null && daysUntilDue <= leadDays) {
      appointmentState = 'periodo_agendar';
    } else {
      appointmentState = 'em_dia';
    }
  }

  return {
    contract,
    weeklyState,
    weeklyDaysOverdue,
    daysSinceLastCheckIn,
    scheduledDateThisWeek,
    appointmentState,
    daysSinceLastAppointment,
    cycleDueDate,
    daysUntilDue,
    daysUntilNextAppointment,
  };
}

export type CalendarItemKind =
  | 'consulta'
  | 'checkin_semanal'
  | 'agendar_retorno'
  | 'tarefa';

export interface UnifiedCalendarItem {
  id: string;
  kind: CalendarItemKind;
  dateISO: string;
  time?: string;
  title: string;
  subtitle: string;
  completed: boolean;
  overdue: boolean;
  patient?: Patient;
  task?: DailyTask;
}

export function buildUnifiedWorkweekItems(
  patients: Patient[],
  tasks: DailyTask[],
  mondayISO: string,
  todayISO: string,
  settings: AppSettings
): {
  byDay: Record<string, UnifiedCalendarItem[]>;
  weekendCount: number;
} {
  const workweekDates = getWeekMonToFriISOs(mondayISO);
  const fridayISO = workweekDates[4];
  const sundayISO = addDaysISO(mondayISO, 6);
  const currentWeekMonday = getMondayOfWeekISO(todayISO);
  const isCurrentWeek = mondayISO === currentWeekMonday;

  const byDay: Record<string, UnifiedCalendarItem[]> = {};
  for (const d of workweekDates) {
    byDay[d] = [];
  }

  let weekendCount = 0;

  const activePatients = patients.filter((p) => p.status === 'ativo');

  for (const patient of activePatients) {
    // 1. Scheduled consultations falling inside this week
    if (
      patient.nextAppointmentDate &&
      patient.nextAppointmentDate >= mondayISO &&
      patient.nextAppointmentDate <= sundayISO
    ) {
      const apptItem: UnifiedCalendarItem = {
        id: `appt-${patient.id}-${patient.nextAppointmentDate}`,
        kind: 'consulta',
        dateISO: patient.nextAppointmentDate,
        time: patient.nextAppointmentTime,
        title: patient.name,
        subtitle: `Consulta · ${patient.goal}`,
        completed: false,
        overdue: patient.nextAppointmentDate < todayISO,
        patient,
      };
      if (byDay[patient.nextAppointmentDate]) {
        byDay[patient.nextAppointmentDate].push(apptItem);
      } else {
        weekendCount++;
      }
    }

    // 2. Weekly online chat check-ins (strictly within contract validity on that target day)
    if (patient.weeklyCheckInEnabled) {
      if (patient.weeklyCheckInDay === 0 || patient.weeklyCheckInDay === 6) {
        const satOrSunOffset = patient.weeklyCheckInDay === 6 ? 5 : 6;
        const weekendDateISO = addDaysISO(mondayISO, satOrSunOffset);
        if (getContractStatus(patient, weekendDateISO).isWithinValidity) {
          weekendCount++;
        }
      } else {
        const dayOffset = patient.weeklyCheckInDay - 1;
        const targetDateISO = workweekDates[dayOffset];
        const validOnTargetDay = getContractStatus(patient, targetDateISO).isWithinValidity;

        if (validOnTargetDay) {
          const sentThisWeek =
            Boolean(patient.lastWeeklyCheckInDate) &&
            patient.lastWeeklyCheckInDate! >= mondayISO &&
            patient.lastWeeklyCheckInDate! <= sundayISO;

          const isOverdue = !sentThisWeek && targetDateISO < todayISO;

          byDay[targetDateISO].push({
            id: `checkin-${patient.id}-${targetDateISO}`,
            kind: 'checkin_semanal',
            dateISO: targetDateISO,
            title: patient.name,
            subtitle: sentThisWeek
              ? `Check-in enviado em ${formatShortDateBR(patient.lastWeeklyCheckInDate)}`
              : isOverdue
              ? `Check-in pendente (${patient.goal})`
              : `Check-in semanal · ${patient.goal}`,
            completed: sentThisWeek,
            overdue: isOverdue,
            patient,
          });
        }
      }
    }

    // 3. Monthly / periodic appointment booking outreach task (respecting contract validity)
    const hasFutureAppointment =
      Boolean(patient.nextAppointmentDate) && patient.nextAppointmentDate! >= todayISO;

    if (!hasFutureAppointment) {
      const cycleDays = patient.appointmentCycleDays || 30;
      const leadDays = patient.reminderLeadDays ?? settings.defaultReminderLeadDays;

      if (patient.lastAppointmentDate) {
        const dueDateISO = addDaysISO(patient.lastAppointmentDate, cycleDays);
        const reminderStartISO = addDaysISO(dueDateISO, -leadDays);

        let outreachDateISO: string | null = null;

        if (reminderStartISO >= mondayISO && reminderStartISO <= sundayISO) {
          outreachDateISO =
            reminderStartISO > fridayISO ? fridayISO : reminderStartISO;
          if (isCurrentWeek && outreachDateISO < todayISO) {
            outreachDateISO = todayISO > fridayISO ? fridayISO : todayISO;
          }
        } else if (isCurrentWeek && reminderStartISO < mondayISO) {
          outreachDateISO =
            todayISO > fridayISO
              ? fridayISO
              : todayISO < mondayISO
              ? mondayISO
              : todayISO;
        }

        if (outreachDateISO && byDay[outreachDateISO]) {
          const contractAtOutreach = getContractStatus(patient, outreachDateISO);
          const cycleFitsContract =
            !contractAtOutreach.endDate || dueDateISO <= contractAtOutreach.endDate;

          if (contractAtOutreach.isWithinValidity && cycleFitsContract) {
            const daysUntilDue = diffDays(outreachDateISO, dueDateISO);
            const subtitle =
              daysUntilDue < 0
                ? `Retorno vencido há ${Math.abs(daysUntilDue)}d · Agendar consulta`
                : daysUntilDue === 0
                ? `Completa ciclo (${cycleDays}d) · Agendar retorno`
                : `Faltam ${daysUntilDue}d p/ ciclo (${cycleDays}d) · Contatar`;

            byDay[outreachDateISO].push({
              id: `outreach-${patient.id}-${outreachDateISO}`,
              kind: 'agendar_retorno',
              dateISO: outreachDateISO,
              title: patient.name,
              subtitle,
              completed: false,
              overdue: dueDateISO < todayISO,
              patient,
            });
          }
        }
      } else if (isCurrentWeek) {
        const anchorDate =
          todayISO > fridayISO
            ? fridayISO
            : todayISO < mondayISO
            ? mondayISO
            : todayISO;
        if (
          byDay[anchorDate] &&
          getContractStatus(patient, anchorDate).isWithinValidity
        ) {
          byDay[anchorDate].push({
            id: `outreach-new-${patient.id}-${anchorDate}`,
            kind: 'agendar_retorno',
            dateISO: anchorDate,
            title: patient.name,
            subtitle: 'Sem consulta registrada · Agendar retorno',
            completed: false,
            overdue: false,
            patient,
          });
        }
      }
    }
  }

  // 4. Custom daily tasks inside Mon–Fri
  const patientMap = new Map(patients.map((p) => [p.id, p]));
  for (const task of tasks) {
    if (task.date >= mondayISO && task.date <= sundayISO) {
      if (byDay[task.date]) {
        const linkedPatient = task.patientId ? patientMap.get(task.patientId) : undefined;
        byDay[task.date].push({
          id: `task-${task.id}`,
          kind: 'tarefa',
          dateISO: task.date,
          time: task.time,
          title: task.title,
          subtitle: linkedPatient ? `Paciente: ${linkedPatient.name}` : task.notes || 'Tarefa diária',
          completed: task.completed,
          overdue: !task.completed && task.date < todayISO,
          patient: linkedPatient,
          task,
        });
      } else {
        weekendCount++;
      }
    }
  }

  const kindOrder: Record<CalendarItemKind, number> = {
    consulta: 0,
    agendar_retorno: 1,
    checkin_semanal: 2,
    tarefa: 3,
  };

  for (const dateKey of workweekDates) {
    byDay[dateKey].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (a.time && b.time) return a.time.localeCompare(b.time);
      if (a.time && !b.time) return -1;
      if (!a.time && b.time) return 1;
      if (kindOrder[a.kind] !== kindOrder[b.kind]) {
        return kindOrder[a.kind] - kindOrder[b.kind];
      }
      return a.title.localeCompare(b.title, 'pt-BR');
    });
  }

  return { byDay, weekendCount };
}

export function normalizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) {
    return digits;
  }
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = normalizePhoneForWhatsApp(phone);
  const encodedText = encodeURIComponent(message);
  if (!cleanPhone) {
    return `https://wa.me/?text=${encodedText}`;
  }
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}

export function interpolateMessage(
  template: string,
  patient: Patient,
  settings: AppSettings,
  referenceDateISO: string
): string {
  const firstName = patient.name.trim().split(/\s+/)[0] || patient.name;
  const daysSince = patient.lastAppointmentDate
    ? String(Math.max(0, diffDays(patient.lastAppointmentDate, referenceDateISO)))
    : 'alguns';

  return template
    .replace(/\{primeiro_nome\}/g, firstName)
    .replace(/\{nome\}/g, patient.name)
    .replace(/\{objetivo\}/g, patient.goal.toLowerCase())
    .replace(/\{nutricionista\}/g, settings.nutritionistName || 'sua nutricionista')
    .replace(/\{dias_ultima_consulta\}/g, daysSince);
}
