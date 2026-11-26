import { useCallback, useEffect, useState } from 'react';
import {
  createSeedPatients,
  createSeedTasks,
  createSeedTransactions,
  DEFAULT_SETTINGS,
} from '../data/seedData';
import {
  AppSettings,
  DailyTask,
  FinancialTransaction,
  InteractionLog,
  Patient,
} from '../types/patient';
import { addMonthsISO, formatDateBR, getTodayISO } from '../utils/dateAndSchedule';

const PATIENTS_STORAGE_KEY = 'nutriagenda_patients_v1';
const TASKS_STORAGE_KEY = 'nutriagenda_tasks_v1';
const SETTINGS_STORAGE_KEY = 'nutriagenda_settings_v1';
const FINANCE_STORAGE_KEY = 'nutriagenda_finance_v1';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadInitialPatients(): Patient[] {
  try {
    const raw = localStorage.getItem(PATIENTS_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedPatients(getTodayISO());
      localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback
  }
  return createSeedPatients(getTodayISO());
}

function loadInitialTasks(): DailyTask[] {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedTasks(getTodayISO());
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback
  }
  return createSeedTasks(getTodayISO());
}

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {
    // Fallback
  }
  return DEFAULT_SETTINGS;
}

function loadInitialTransactions(): FinancialTransaction[] {
  try {
    const raw = localStorage.getItem(FINANCE_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedTransactions(getTodayISO());
      localStorage.setItem(FINANCE_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback
  }
  return createSeedTransactions(getTodayISO());
}

export function useClinicStore() {
  const [patients, setPatients] = useState<Patient[]>(loadInitialPatients);
  const [tasks, setTasks] = useState<DailyTask[]>(loadInitialTasks);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(
    loadInitialTransactions
  );
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);

  useEffect(() => {
    try {
      localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(patients));
    } catch {
      // Ignore quota
    }
  }, [patients]);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore quota
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(FINANCE_STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore quota
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota
    }
  }, [settings]);

  const addPatient = useCallback(
    (data: Omit<Patient, 'id' | 'createdAt' | 'logs'>) => {
      const newPatient: Patient = {
        ...data,
        id: generateId('pac'),
        createdAt: getTodayISO(),
        logs: [],
      };
      setPatients((prev) => [newPatient, ...prev]);
      return newPatient;
    },
    []
  );

  const updatePatient = useCallback((id: string, updates: Partial<Patient>) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  }, []);

  const deletePatient = useCallback((id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
    setTasks((prev) => prev.filter((t) => t.patientId !== id));
    setTransactions((prev) =>
      prev.map((tx) => (tx.patientId === id ? { ...tx, patientId: undefined } : tx))
    );
  }, []);

  const logWeeklyCheckIn = useCallback(
    (patientId: string, dateISO: string, summary?: string) => {
      const logEntry: InteractionLog = {
        id: generateId('log'),
        type: 'chat_semanal',
        date: dateISO,
        createdAt: new Date().toISOString(),
        summary:
          summary?.trim() ||
          `Mensagem semanal de acompanhamento enviada em ${formatDateBR(dateISO)}.`,
      };

      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== patientId) return p;
          const updatedLastDate =
            !p.lastWeeklyCheckInDate || dateISO >= p.lastWeeklyCheckInDate
              ? dateISO
              : p.lastWeeklyCheckInDate;
          return {
            ...p,
            lastWeeklyCheckInDate: updatedLastDate,
            logs: [logEntry, ...p.logs],
          };
        })
      );
    },
    []
  );

  const undoWeeklyCheckIn = useCallback((patientId: string, dateISO: string) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== patientId) return p;
        const remainingLogs = p.logs.filter(
          (l, idx) => !(idx === 0 && l.type === 'chat_semanal' && l.date === dateISO)
        );
        const previousChat = remainingLogs.find((l) => l.type === 'chat_semanal');
        return {
          ...p,
          lastWeeklyCheckInDate: previousChat ? previousChat.date : undefined,
          logs: remainingLogs,
        };
      })
    );
  }, []);

  const scheduleNextAppointment = useCallback(
    (patientId: string, dateISO: string, timeStr?: string, note?: string) => {
      const timeLabel = timeStr ? ` às ${timeStr}` : '';
      const logEntry: InteractionLog = {
        id: generateId('log'),
        type: 'agendamento',
        date: getTodayISO(),
        createdAt: new Date().toISOString(),
        summary:
          note?.trim() ||
          `Consulta de acompanhamento agendada para ${formatDateBR(dateISO)}${timeLabel}.`,
      };

      setPatients((prev) =>
        prev.map((p) =>
          p.id === patientId
            ? {
                ...p,
                nextAppointmentDate: dateISO,
                nextAppointmentTime: timeStr || undefined,
                logs: [logEntry, ...p.logs],
              }
            : p
        )
      );
    },
    []
  );

  const completeAppointment = useCallback(
    (patientId: string, dateISO: string, weightKg?: number, summary?: string) => {
      const logEntry: InteractionLog = {
        id: generateId('log'),
        type: 'consulta_realizada',
        date: dateISO,
        createdAt: new Date().toISOString(),
        summary:
          summary?.trim() ||
          `Consulta de acompanhamento realizada em ${formatDateBR(dateISO)}.`,
        weightKg,
      };

      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== patientId) return p;
          return {
            ...p,
            lastAppointmentDate: dateISO,
            nextAppointmentDate: undefined,
            nextAppointmentTime: undefined,
            currentWeightKg: weightKg ?? p.currentWeightKg,
            logs: [logEntry, ...p.logs],
          };
        })
      );
    },
    []
  );

  const addPatientNote = useCallback((patientId: string, summary: string) => {
    if (!summary.trim()) return;
    const logEntry: InteractionLog = {
      id: generateId('log'),
      type: 'anotacao',
      date: getTodayISO(),
      createdAt: new Date().toISOString(),
      summary: summary.trim(),
    };
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId ? { ...p, logs: [logEntry, ...p.logs] } : p
      )
    );
  }, []);

  const addTask = useCallback(
    (data: Omit<DailyTask, 'id' | 'createdAt' | 'completed'>) => {
      const newTask: DailyTask = {
        ...data,
        id: generateId('task'),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
      return newTask;
    },
    []
  );

  const toggleTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }, []);

  const addTransaction = useCallback(
    (
      data: Omit<FinancialTransaction, 'id' | 'createdAt'>,
      repeatMonths: number = 1
    ) => {
      const count = Math.max(1, Math.min(24, Math.floor(repeatMonths || 1)));
      const nowISO = new Date().toISOString();
      const todayISO = getTodayISO();
      const created: FinancialTransaction[] = [];

      for (let i = 0; i < count; i++) {
        const isFirst = i === 0;
        const dueDate = i === 0 ? data.dueDate : addMonthsISO(data.dueDate, i);
        const description =
          count > 1 ? `${data.description} (${i + 1}/${count})` : data.description;
        const status = isFirst ? data.status : 'pendente';
        const paidDate =
          status === 'pago' ? data.paidDate || todayISO : undefined;

        created.push({
          ...data,
          id: generateId('fin'),
          description,
          dueDate,
          status,
          paidDate,
          createdAt: nowISO,
        });
      }

      setTransactions((prev) => [...created, ...prev]);
      return created;
    },
    []
  );

  const updateTransaction = useCallback(
    (id: string, updates: Partial<FinancialTransaction>) => {
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === id ? { ...tx, ...updates } : tx))
      );
    },
    []
  );

  const toggleTransactionPaid = useCallback(
    (id: string, paidDateISO?: string) => {
      const effectivePaidDate = paidDateISO || getTodayISO();
      setTransactions((prev) =>
        prev.map((tx) => {
          if (tx.id !== id) return tx;
          if (tx.status === 'pago') {
            return { ...tx, status: 'pendente', paidDate: undefined };
          }
          return { ...tx, status: 'pago', paidDate: effectivePaidDate };
        })
      );
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const exportBackupJSON = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 3,
      settings,
      patients,
      tasks,
      transactions,
    };
    return JSON.stringify(payload, null, 2);
  }, [patients, tasks, transactions, settings]);

  const importBackupJSON = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !Array.isArray(parsed.patients)) {
        return { ok: false, error: 'Arquivo inválido: lista de pacientes não encontrada.' };
      }
      setPatients(parsed.patients);
      if (Array.isArray(parsed.tasks)) {
        setTasks(parsed.tasks);
      }
      if (Array.isArray(parsed.transactions)) {
        setTransactions(parsed.transactions);
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Não foi possível ler o arquivo JSON selecionado.' };
    }
  }, []);

  const resetDemoData = useCallback(() => {
    const today = getTodayISO();
    setPatients(createSeedPatients(today));
    setTasks(createSeedTasks(today));
    setTransactions(createSeedTransactions(today));
  }, []);

  const clearAllPatients = useCallback(() => {
    setPatients([]);
    setTasks([]);
    setTransactions([]);
  }, []);

  return {
    patients,
    tasks,
    transactions,
    settings,
    addPatient,
    updatePatient,
    deletePatient,
    logWeeklyCheckIn,
    undoWeeklyCheckIn,
    scheduleNextAppointment,
    completeAppointment,
    addPatientNote,
    addTask,
    toggleTask,
    deleteTask,
    addTransaction,
    updateTransaction,
    toggleTransactionPaid,
    deleteTransaction,
    updateSettings,
    exportBackupJSON,
    importBackupJSON,
    resetDemoData,
    clearAllPatients,
  };
}
