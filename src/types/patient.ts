export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type PatientGoal =
  | 'Emagrecimento'
  | 'Hipertrofia'
  | 'Reeducação Alimentar'
  | 'Saúde Clínica'
  | 'Nutrição Esportiva'
  | 'Materno-Infantil'
  | 'Oncologia';

export type PatientStatus = 'ativo' | 'pausado' | 'alta';

export type AppointmentFrequency =
  | 'mensal'
  | 'quinzenal'
  | 'bimestral'
  | 'personalizado';

export type InteractionType =
  | 'chat_semanal'
  | 'consulta_realizada'
  | 'agendamento'
  | 'anotacao';

export interface InteractionLog {
  id: string;
  type: InteractionType;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  summary: string;
  weightKg?: number;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  email?: string;
  birthDate?: string; // YYYY-MM-DD
  goal: PatientGoal;
  status: PatientStatus;
  heightCm?: number;
  initialWeightKg?: number;
  currentWeightKg?: number;
  targetWeightKg?: number;
  clinicalNotes?: string;

  // Contract / Plan validity
  planName?: string;
  contractStartDate?: string; // YYYY-MM-DD
  contractDurationMonths?: number;
  contractEndDate?: string; // YYYY-MM-DD

  // Weekly online chat support
  weeklyCheckInEnabled: boolean;
  weeklyCheckInDay: Weekday;
  lastWeeklyCheckInDate?: string; // YYYY-MM-DD

  // Monthly / periodic consultation follow-up
  appointmentFrequency: AppointmentFrequency;
  appointmentCycleDays: number;
  reminderLeadDays: number;
  lastAppointmentDate?: string; // YYYY-MM-DD
  nextAppointmentDate?: string; // YYYY-MM-DD
  nextAppointmentTime?: string; // HH:mm

  createdAt: string;
  logs: InteractionLog[];
}

export interface DailyTask {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  patientId?: string;
  notes?: string;
  completed: boolean;
  createdAt: string;
}

export type TransactionType = 'receita' | 'despesa';

export type TransactionStatus = 'pago' | 'pendente';

export type PaymentMethod =
  | 'Pix'
  | 'Cartão de Crédito'
  | 'Cartão de Débito'
  | 'Dinheiro'
  | 'Transferência'
  | 'Boleto';

export interface FinancialTransaction {
  id: string;
  type: TransactionType;
  description: string;
  category: string;
  amount: number; // BRL value
  dueDate: string; // YYYY-MM-DD
  paidDate?: string; // YYYY-MM-DD
  status: TransactionStatus;
  paymentMethod?: PaymentMethod;
  patientId?: string;
  notes?: string;
  createdAt: string;
}

export interface AppSettings {
  nutritionistName: string;
  defaultReminderLeadDays: number;
  includeOverdueWeeklyInToday: boolean;
  browserNotificationsEnabled: boolean;
  dailyReminderTime: string; // HH:mm
  lastNotifiedDate?: string; // YYYY-MM-DD
  weeklyMessageTemplate: string;
  appointmentMessageTemplate: string;
}
