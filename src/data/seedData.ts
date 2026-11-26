import { AppSettings, DailyTask, FinancialTransaction, Patient } from '../types/patient';
import {
  addDaysISO,
  addMonthsISO,
  getMondayOfWeekISO,
  getTodayISO,
} from '../utils/dateAndSchedule';

export const DEFAULT_SETTINGS: AppSettings = {
  nutritionistName: 'Dra. Camila',
  defaultReminderLeadDays: 6,
  includeOverdueWeeklyInToday: true,
  browserNotificationsEnabled: false,
  dailyReminderTime: '09:00',
  weeklyMessageTemplate:
    'Olá, {primeiro_nome}! Tudo bem por aí? Passando para o nosso acompanhamento semanal de {objetivo}. Como foi sua rotina alimentar, hidratação e energia nesta semana? Teve alguma dificuldade que possamos ajustar?',
  appointmentMessageTemplate:
    'Oi, {primeiro_nome}! Já completamos {dias_ultima_consulta} dias desde a nossa última consulta e entramos no período ideal para o seu retorno mensal. Qual dia e horário ficam melhores para agendarmos sua próxima consulta de acompanhamento?',
};

export function createSeedPatients(referenceDateISO: string = getTodayISO()): Patient[] {
  const mondayISO = getMondayOfWeekISO(referenceDateISO);

  const marianaStart = addDaysISO(referenceDateISO, -90);
  const lucasStart = addDaysISO(referenceDateISO, -120);
  const fernandaStart = addDaysISO(referenceDateISO, -170);
  const rafaelStart = addDaysISO(referenceDateISO, -60);
  const beatrizStart = addDaysISO(referenceDateISO, -110);
  const julianaStart = addDaysISO(referenceDateISO, -45);
  const thiagoStart = addDaysISO(referenceDateISO, -75);

  return [
    {
      id: 'pac-mariana-costa',
      name: 'Mariana Costa Oliveira',
      phone: '(11) 99412-3847',
      email: 'mariana.costa@email.com',
      birthDate: '1992-04-18',
      goal: 'Emagrecimento',
      status: 'ativo',
      heightCm: 165,
      initialWeightKg: 78.4,
      currentWeightKg: 73.1,
      targetWeightKg: 66.0,
      clinicalNotes:
        'Prefere mensagens no período da manhã. Evitar lactose no jantar; boa adesão ao cardápio de café da manhã proteico.',
      planName: 'Plano Acompanhamento 12 meses',
      contractStartDate: marianaStart,
      contractDurationMonths: 12,
      contractEndDate: addMonthsISO(marianaStart, 12),
      weeklyCheckInEnabled: true,
      weeklyCheckInDay: 4, // Quinta-feira
      lastWeeklyCheckInDate: addDaysISO(mondayISO, -4),
      appointmentFrequency: 'mensal',
      appointmentCycleDays: 30,
      reminderLeadDays: 6,
      lastAppointmentDate: addDaysISO(referenceDateISO, -27),
      createdAt: marianaStart,
      logs: [
        {
          id: 'log-1',
          type: 'chat_semanal',
          date: addDaysISO(mondayISO, -4),
          createdAt: `${addDaysISO(mondayISO, -4)}T10:15:00`,
          summary:
            'Check-in semanal enviado. Relatou melhora na saciedade à tarde com o lanche de iogurte sem lactose.',
        },
        {
          id: 'log-2',
          type: 'consulta_realizada',
          date: addDaysISO(referenceDateISO, -27),
          createdAt: `${addDaysISO(referenceDateISO, -27)}T14:30:00`,
          summary: 'Retorno mensal realizado. Redução de 1,8 kg mantendo massa magra.',
          weightKg: 73.1,
        },
      ],
    },
    {
      id: 'pac-lucas-ferreira',
      name: 'Lucas Ferreira Mendes',
      phone: '(11) 98765-2210',
      email: 'lucas.mendes@email.com',
      birthDate: '1989-09-03',
      goal: 'Hipertrofia',
      status: 'ativo',
      heightCm: 179,
      initialWeightKg: 72.0,
      currentWeightKg: 76.5,
      targetWeightKg: 80.0,
      clinicalNotes:
        'Treina às 19h. Ajustar carboidrato pós-treino se estiver com cansaço. Consumo alvo de 3,2 L de água/dia.',
      planName: 'Plano Acompanhamento 12 meses',
      contractStartDate: lucasStart,
      contractDurationMonths: 12,
      contractEndDate: addMonthsISO(lucasStart, 12),
      weeklyCheckInEnabled: true,
      weeklyCheckInDay: 4, // Quinta-feira
      lastWeeklyCheckInDate: addDaysISO(mondayISO, -4),
      appointmentFrequency: 'mensal',
      appointmentCycleDays: 30,
      reminderLeadDays: 6,
      lastAppointmentDate: addDaysISO(referenceDateISO, -14),
      nextAppointmentDate: addDaysISO(mondayISO, 4), // Sexta-feira desta semana
      nextAppointmentTime: '15:30',
      createdAt: lucasStart,
      logs: [
        {
          id: 'log-3',
          type: 'chat_semanal',
          date: addDaysISO(mondayISO, -4),
          createdAt: `${addDaysISO(mondayISO, -4)}T11:20:00`,
          summary: 'Acompanhamento semanal: bateu meta calórica 6 de 7 dias.',
        },
        {
          id: 'log-4',
          type: 'consulta_realizada',
          date: addDaysISO(referenceDateISO, -14),
          createdAt: `${addDaysISO(referenceDateISO, -14)}T17:30:00`,
          summary: 'Consulta presencial. Ganho de 1,1 kg e aumento de carga nos treinos.',
          weightKg: 76.5,
        },
      ],
    },
    {
      id: 'pac-fernanda-lima',
      name: 'Fernanda Lima Ribeiro',
      phone: '(21) 99104-8871',
      email: 'fernanda.ribeiro@email.com',
      birthDate: '1985-11-29',
      goal: 'Saúde Clínica',
      status: 'ativo',
      heightCm: 162,
      initialWeightKg: 69.0,
      currentWeightKg: 66.8,
      targetWeightKg: 63.0,
      clinicalNotes:
        'Resistência à insulina em controle. Priorizar fibras no almoço e verificar glicemia em jejum na próxima consulta.',
      planName: 'Plano Acompanhamento 6 meses',
      contractStartDate: fernandaStart,
      contractDurationMonths: 6,
      contractEndDate: addMonthsISO(fernandaStart, 6),
      weeklyCheckInEnabled: true,
      weeklyCheckInDay: 2, // Terça-feira
      lastWeeklyCheckInDate: addDaysISO(mondayISO, 1),
      appointmentFrequency: 'mensal',
      appointmentCycleDays: 30,
      reminderLeadDays: 7,
      lastAppointmentDate: addDaysISO(referenceDateISO, -33),
      createdAt: fernandaStart,
      logs: [
        {
          id: 'log-5',
          type: 'consulta_realizada',
          date: addDaysISO(referenceDateISO, -33),
          createdAt: `${addDaysISO(referenceDateISO, -33)}T09:30:00`,
          summary: 'Avaliação de exames laboratoriais e ajuste de fracionamento das refeições.',
          weightKg: 66.8,
        },
      ],
    },
    {
      id: 'pac-rafael-santos',
      name: 'Rafael Almeida Santos',
      phone: '(11) 97230-1945',
      email: 'rafael.almeida@email.com',
      birthDate: '1995-02-11',
      goal: 'Nutrição Esportiva',
      status: 'ativo',
      heightCm: 183,
      initialWeightKg: 84.0,
      currentWeightKg: 81.2,
      targetWeightKg: 79.0,
      clinicalNotes:
        'Preparação para meia maratona. Monitorar desconforto gástrico nos treinos longos de domingo.',
      planName: 'Plano Acompanhamento 3 meses',
      contractStartDate: rafaelStart,
      contractDurationMonths: 3,
      contractEndDate: addMonthsISO(rafaelStart, 3),
      weeklyCheckInEnabled: true,
      weeklyCheckInDay: 1, // Segunda-feira
      lastWeeklyCheckInDate: mondayISO,
      appointmentFrequency: 'mensal',
      appointmentCycleDays: 30,
      reminderLeadDays: 6,
      lastAppointmentDate: addDaysISO(referenceDateISO, -25),
      createdAt: rafaelStart,
      logs: [
        {
          id: 'log-6',
          type: 'chat_semanal',
          date: mondayISO,
          createdAt: `${mondayISO}T16:10:00`,
          summary: 'Teste de gel de carboidrato aos 45 min funcionou bem sem desconforto.',
        },
      ],
    },
    {
      id: 'pac-camila-nogueira',
      name: 'Beatriz Nogueira Duarte',
      phone: '(31) 99651-4402',
      email: 'beatriz.duarte@email.com',
      birthDate: '1991-07-22',
      goal: 'Reeducação Alimentar',
      status: 'ativo',
      heightCm: 168,
      initialWeightKg: 71.5,
      currentWeightKg: 68.0,
      targetWeightKg: 65.0,
      clinicalNotes:
        'Rotina de plantões hospitalares. Cardápio prático com marmitas congeladas para 5 dias.',
      planName: 'Plano Acompanhamento 12 meses',
      contractStartDate: beatrizStart,
      contractDurationMonths: 12,
      contractEndDate: addMonthsISO(beatrizStart, 12),
      weeklyCheckInEnabled: true,
      weeklyCheckInDay: 3, // Quarta-feira
      lastWeeklyCheckInDate: addDaysISO(mondayISO, -5),
      appointmentFrequency: 'mensal',
      appointmentCycleDays: 30,
      reminderLeadDays: 5,
      lastAppointmentDate: addDaysISO(referenceDateISO, -26),
      nextAppointmentDate: addDaysISO(mondayISO, 3), // Quinta-feira (hoje)
      nextAppointmentTime: '10:00',
      createdAt: beatrizStart,
      logs: [
        {
          id: 'log-7',
          type: 'agendamento',
          date: mondayISO,
          createdAt: `${mondayISO}T15:00:00`,
          summary: `Retorno mensal agendado para ${addDaysISO(mondayISO, 3)} às 10:00.`,
        },
      ],
    },
    {
      id: 'pac-juliana-barros',
      name: 'Juliana Barros Teixeira',
      phone: '(11) 99311-7720',
      email: 'juliana.teixeira@email.com',
      birthDate: '1994-12-08',
      goal: 'Materno-Infantil',
      status: 'ativo',
      heightCm: 160,
      initialWeightKg: 61.0,
      currentWeightKg: 64.2,
      targetWeightKg: 68.0,
      clinicalNotes:
        'Gestante 2º trimestre. Acompanhar suplementação de ferro e ácido fólico; náuseas matinais reduzidas.',
      planName: 'Plano Gestação 6 meses',
      contractStartDate: julianaStart,
      contractDurationMonths: 6,
      contractEndDate: addMonthsISO(julianaStart, 6),
      weeklyCheckInEnabled: true,
      weeklyCheckInDay: 5, // Sexta-feira
      lastWeeklyCheckInDate: addDaysISO(mondayISO, -3),
      appointmentFrequency: 'quinzenal',
      appointmentCycleDays: 15,
      reminderLeadDays: 4,
      lastAppointmentDate: addDaysISO(referenceDateISO, -13),
      createdAt: julianaStart,
      logs: [
        {
          id: 'log-8',
          type: 'consulta_realizada',
          date: addDaysISO(referenceDateISO, -13),
          createdAt: `${addDaysISO(referenceDateISO, -13)}T11:00:00`,
          summary: 'Acompanhamento gestacional quinzenal. Ganho ponderal dentro do esperado.',
          weightKg: 64.2,
        },
      ],
    },
    {
      id: 'pac-thiago-rocha',
      name: 'Thiago Rocha Carvalho',
      phone: '(11) 98123-6509',
      email: 'thiago.rocha@email.com',
      birthDate: '1987-06-14',
      goal: 'Emagrecimento',
      status: 'ativo',
      heightCm: 175,
      initialWeightKg: 94.0,
      currentWeightKg: 89.3,
      targetWeightKg: 82.0,
      clinicalNotes:
        'Viagens frequentes a trabalho. Foco em escolhas equilibradas em restaurantes e cafés da manhã de hotel.',
      planName: 'Plano Acompanhamento 6 meses',
      contractStartDate: thiagoStart,
      contractDurationMonths: 6,
      contractEndDate: addMonthsISO(thiagoStart, 6),
      weeklyCheckInEnabled: true,
      weeklyCheckInDay: 1, // Segunda-feira
      lastWeeklyCheckInDate: mondayISO,
      appointmentFrequency: 'mensal',
      appointmentCycleDays: 30,
      reminderLeadDays: 6,
      lastAppointmentDate: addDaysISO(referenceDateISO, -10),
      nextAppointmentDate: addDaysISO(mondayISO, 1), // Terça-feira desta semana
      nextAppointmentTime: '14:00',
      createdAt: thiagoStart,
      logs: [
        {
          id: 'log-9',
          type: 'chat_semanal',
          date: mondayISO,
          createdAt: `${mondayISO}T08:45:00`,
          summary: 'Mensagem semanal enviada. Paciente manteve o plano durante a viagem.',
        },
      ],
    },
  ];
}

export function createSeedTasks(referenceDateISO: string = getTodayISO()): DailyTask[] {
  const mondayISO = getMondayOfWeekISO(referenceDateISO);

  return [
    {
      id: 'task-seed-1',
      title: 'Revisar exames de glicemia e insulina',
      date: addDaysISO(mondayISO, 2), // Quarta
      time: '16:00',
      patientId: 'pac-fernanda-lima',
      completed: true,
      createdAt: `${mondayISO}T09:00:00`,
    },
    {
      id: 'task-seed-2',
      title: 'Atualizar cardápio de marmitas semanais',
      date: addDaysISO(mondayISO, 3), // Quinta
      time: '14:30',
      patientId: 'pac-camila-nogueira',
      completed: false,
      createdAt: `${mondayISO}T09:00:00`,
    },
    {
      id: 'task-seed-3',
      title: 'Enviar lista de suplementação gestacional',
      date: addDaysISO(mondayISO, 4), // Sexta
      time: '11:00',
      patientId: 'pac-juliana-barros',
      completed: false,
      createdAt: `${mondayISO}T09:00:00`,
    },
  ];
}

export function createSeedTransactions(
  referenceDateISO: string = getTodayISO()
): FinancialTransaction[] {
  const ym = referenceDateISO.slice(0, 7);
  const yesterday = addDaysISO(referenceDateISO, -1);

  return [
    {
      id: 'fin-seed-1',
      type: 'receita',
      description: 'Plano Acompanhamento 12 meses — Parcela 3/12',
      category: 'Plano / Pacote',
      amount: 380,
      dueDate: `${ym}-05`,
      paidDate: `${ym}-05`,
      status: 'pago',
      paymentMethod: 'Pix',
      patientId: 'pac-mariana-costa',
      createdAt: `${ym}-05T09:00:00`,
    },
    {
      id: 'fin-seed-2',
      type: 'receita',
      description: 'Plano Acompanhamento 12 meses — Parcela 4/12',
      category: 'Plano / Pacote',
      amount: 380,
      dueDate: `${ym}-10`,
      paidDate: `${ym}-10`,
      status: 'pago',
      paymentMethod: 'Cartão de Crédito',
      patientId: 'pac-lucas-ferreira',
      createdAt: `${ym}-10T10:30:00`,
    },
    {
      id: 'fin-seed-3',
      type: 'receita',
      description: 'Consulta + Bioimpedância',
      category: 'Consulta Avulsa',
      amount: 320,
      dueDate: `${ym}-12`,
      paidDate: `${ym}-12`,
      status: 'pago',
      paymentMethod: 'Pix',
      patientId: 'pac-thiago-rocha',
      createdAt: `${ym}-12T14:00:00`,
    },
    {
      id: 'fin-seed-4',
      type: 'receita',
      description: 'Plano Gestação 6 meses — Parcela 2/6',
      category: 'Plano / Pacote',
      amount: 420,
      dueDate: yesterday,
      status: 'pendente',
      paymentMethod: 'Pix',
      patientId: 'pac-juliana-barros',
      notes: 'Aguardando comprovante do Pix',
      createdAt: `${ym}-01T09:00:00`,
    },
    {
      id: 'fin-seed-5',
      type: 'receita',
      description: 'Retorno + Ajuste de Cardápio',
      category: 'Retorno',
      amount: 290,
      dueDate: addDaysISO(referenceDateISO, 2),
      status: 'pendente',
      paymentMethod: 'Cartão de Crédito',
      patientId: 'pac-camila-nogueira',
      createdAt: `${referenceDateISO}T08:00:00`,
    },
    {
      id: 'fin-seed-6',
      type: 'despesa',
      description: 'Aluguel da Sala e Condomínio',
      category: 'Aluguel / Sala',
      amount: 1450,
      dueDate: `${ym}-08`,
      paidDate: `${ym}-08`,
      status: 'pago',
      paymentMethod: 'Transferência',
      createdAt: `${ym}-08T11:00:00`,
    },
    {
      id: 'fin-seed-7',
      type: 'despesa',
      description: 'Software de Cálculo Nutricional',
      category: 'Sistema / Softwares',
      amount: 119.9,
      dueDate: `${ym}-15`,
      paidDate: `${ym}-15`,
      status: 'pago',
      paymentMethod: 'Cartão de Crédito',
      createdAt: `${ym}-15T09:00:00`,
    },
    {
      id: 'fin-seed-8',
      type: 'despesa',
      description: 'Anuidade CRN / Impostos Mensais',
      category: 'Impostos / CRN',
      amount: 240,
      dueDate: addDaysISO(referenceDateISO, 3),
      status: 'pendente',
      paymentMethod: 'Boleto',
      createdAt: `${ym}-01T09:00:00`,
    },
  ];
}
