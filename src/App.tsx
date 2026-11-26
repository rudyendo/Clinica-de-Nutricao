import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, UserPlus } from 'lucide-react';
import { AppointmentModal, AppointmentModalMode } from './components/AppointmentModal';
import { DashboardView } from './components/DashboardView';
import { FinanceModal } from './components/FinanceModal';
import { FinanceView } from './components/FinanceView';
import { MessageComposerModal, MessagePurpose } from './components/MessageComposerModal';
import { PatientDetailDrawer } from './components/PatientDetailDrawer';
import { PatientFormModal } from './components/PatientFormModal';
import { PatientsView } from './components/PatientsView';
import { ScheduleView } from './components/ScheduleView';
import { SettingsView } from './components/SettingsView';
import { ActiveTab, Sidebar } from './components/Sidebar';
import { TaskModal } from './components/TaskModal';
import { useClinicStore } from './storage/useClinicStore';
import {
  DailyTask,
  FinancialTransaction,
  Patient,
  TransactionType,
} from './types/patient';
import {
  buildUnifiedWorkweekItems,
  evaluatePatientReminders,
  getMondayOfWeekISO,
  getTodayISO,
} from './utils/dateAndSchedule';

export default function App() {
  const {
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
  } = useClinicStore();

  const todayISO = getTodayISO();
  const currentWeekMonday = getMondayOfWeekISO(todayISO);

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [weekMondayISO, setWeekMondayISO] = useState<string>(currentWeekMonday);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals & Drawers
  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  const [taskModalDateISO, setTaskModalDateISO] = useState<string | null>(null);

  const [composerState, setComposerState] = useState<{
    patient: Patient | null;
    purpose: MessagePurpose;
  }>({ patient: null, purpose: 'weekly' });

  const [apptModalState, setApptModalState] = useState<{
    patient: Patient | null;
    mode: AppointmentModalMode;
  }>({ patient: null, mode: 'schedule' });

  const [financeModalState, setFinanceModalState] = useState<{
    isOpen: boolean;
    defaultType: TransactionType;
    editingTransaction: FinancialTransaction | null;
  }>({
    isOpen: false,
    defaultType: 'receita',
    editingTransaction: null,
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const overdueFinanceCount = useMemo(
    () =>
      transactions.filter(
        (tx) =>
          tx.type === 'receita' &&
          tx.status === 'pendente' &&
          tx.dueDate < todayISO
      ).length,
    [transactions, todayISO]
  );

  // Compute counters for sidebar and daily reminders
  const { todayPendingCount, pendingBookingsCount, activeCount } = useMemo(() => {
    const active = patients.filter((p) => p.status === 'ativo');
    let bookCount = 0;

    for (const p of active) {
      const ev = evaluatePatientReminders(p, todayISO, settings);
      if (
        ev.appointmentState === 'atrasado_agendar' ||
        ev.appointmentState === 'periodo_agendar' ||
        ev.appointmentState === 'sem_historico_agendar'
      ) {
        bookCount++;
      }
    }

    const { byDay } = buildUnifiedWorkweekItems(
      patients,
      tasks,
      currentWeekMonday,
      todayISO,
      settings
    );
    const todayItemsPending = (byDay[todayISO] || []).filter((i) => !i.completed).length;

    return {
      todayPendingCount: todayItemsPending,
      pendingBookingsCount: bookCount,
      activeCount: active.length,
    };
  }, [patients, tasks, currentWeekMonday, todayISO, settings]);

  const sendReminderNotification = useCallback((pendingToday: number, bookCount: number) => {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      Notification.permission !== 'granted'
    ) {
      return;
    }
    const body =
      pendingToday > 0 || bookCount > 0
        ? `Você tem ${pendingToday} item(ns) na agenda de hoje e ${bookCount} retorno(s) mensal(is) para agendar.`
        : 'Sua agenda de hoje está em dia.';

    try {
      new Notification('NutriAgenda — Lembrete do Dia', { body });
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (
      settings.browserNotificationsEnabled &&
      settings.lastNotifiedDate !== todayISO &&
      (todayPendingCount > 0 || pendingBookingsCount > 0)
    ) {
      sendReminderNotification(todayPendingCount, pendingBookingsCount);
      updateSettings({ lastNotifiedDate: todayISO });
    }
  }, [
    settings.browserNotificationsEnabled,
    settings.lastNotifiedDate,
    todayISO,
    todayPendingCount,
    pendingBookingsCount,
    sendReminderNotification,
    updateSettings,
  ]);

  const handleRequestBrowserNotifications = async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      updateSettings({
        browserNotificationsEnabled: true,
        lastNotifiedDate: todayISO,
      });
      sendReminderNotification(todayPendingCount, pendingBookingsCount);
      return true;
    }
    return false;
  };

  const handleOpenNewPatient = () => {
    setEditingPatient(null);
    setFormOpen(true);
  };

  const handleOpenEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setFormOpen(true);
  };

  const handleSavePatient = (data: Omit<Patient, 'id' | 'createdAt' | 'logs'>) => {
    if (editingPatient) {
      updatePatient(editingPatient.id, data);
      showToast(`Cadastro de ${data.name} atualizado.`);
    } else {
      addPatient(data);
      showToast(`${data.name} cadastrado com sucesso.`);
    }
  };

  const handleMarkWeeklySent = (patientId: string, dateISO?: string, note?: string) => {
    logWeeklyCheckIn(patientId, dateISO || todayISO, note);
    showToast('Check-in semanal registrado como enviado.');
  };

  const handleUndoWeeklySent = (patientId: string, dateISO: string) => {
    undoWeeklyCheckIn(patientId, dateISO);
    showToast('Check-in semanal desfeito.');
  };

  const handleScheduleAppointment = (
    patientId: string,
    dateISO: string,
    timeStr: string,
    note: string
  ) => {
    scheduleNextAppointment(patientId, dateISO, timeStr, note);
    showToast('Consulta de acompanhamento agendada.');
  };

  const handleCompleteAppointment = (
    patientId: string,
    dateISO: string,
    weightKg?: number,
    note?: string
  ) => {
    completeAppointment(patientId, dateISO, weightKg, note);
    showToast('Consulta registrada como realizada.');
  };

  const handleSaveTask = (data: Omit<DailyTask, 'id' | 'createdAt' | 'completed'>) => {
    addTask(data);
    showToast('Tarefa adicionada ao cronograma.');
  };

  const handleSaveTransaction = (
    data: Omit<FinancialTransaction, 'id' | 'createdAt'>,
    repeatMonths: number
  ) => {
    if (financeModalState.editingTransaction) {
      updateTransaction(financeModalState.editingTransaction.id, data);
      showToast('Lançamento financeiro atualizado.');
    } else {
      addTransaction(data, repeatMonths);
      showToast(
        repeatMonths > 1
          ? `${repeatMonths} lançamentos mensais adicionados.`
          : 'Lançamento financeiro registrado.'
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F4F6FA] text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        todayPendingCount={todayPendingCount}
        pendingBookingsCount={pendingBookingsCount}
        totalActivePatients={activeCount}
        overdueFinanceCount={overdueFinanceCount}
        nutritionistName={settings.nutritionistName}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Mobile Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-sm font-bold tracking-wider text-slate-900">
              AMANDA MUNAY
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenNewPatient}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Novo Paciente</span>
          </button>
        </header>

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-8 sm:py-7">
          {activeTab === 'dashboard' && (
            <DashboardView
              patients={patients}
              tasks={tasks}
              settings={settings}
              weekMondayISO={weekMondayISO}
              onChangeWeekMonday={setWeekMondayISO}
              onSelectPatient={(p) => setSelectedPatientId(p.id)}
              onNewPatient={handleOpenNewPatient}
              onMarkWeeklySent={(id, dateISO) => handleMarkWeeklySent(id, dateISO)}
              onUndoWeeklySent={handleUndoWeeklySent}
              onOpenComposer={(patient, purpose) =>
                setComposerState({ patient, purpose })
              }
              onOpenAppointmentModal={(patient, mode) =>
                setApptModalState({ patient, mode })
              }
              onOpenTaskModal={(dateISO) =>
                setTaskModalDateISO(dateISO || todayISO)
              }
              onToggleTask={toggleTask}
              onDeleteTask={(id) => {
                deleteTask(id);
                showToast('Tarefa removida.');
              }}
              onEnableNotifications={handleRequestBrowserNotifications}
            />
          )}

          {activeTab === 'patients' && (
            <PatientsView
              patients={patients}
              settings={settings}
              referenceDateISO={todayISO}
              onSelectPatient={(p) => setSelectedPatientId(p.id)}
              onEditPatient={handleOpenEditPatient}
              onDeletePatient={(id) => {
                deletePatient(id);
                if (selectedPatientId === id) setSelectedPatientId(null);
                showToast('Paciente excluído.');
              }}
              onNewPatient={handleOpenNewPatient}
              onOpenComposer={(patient, purpose) =>
                setComposerState({ patient, purpose })
              }
              onOpenAppointmentModal={(patient, mode) =>
                setApptModalState({ patient, mode })
              }
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              patients={patients}
              settings={settings}
              referenceDateISO={todayISO}
              onSelectPatient={(p) => setSelectedPatientId(p.id)}
              onOpenComposer={(patient, purpose) =>
                setComposerState({ patient, purpose })
              }
              onOpenAppointmentModal={(patient, mode) =>
                setApptModalState({ patient, mode })
              }
            />
          )}

          {activeTab === 'finance' && (
            <FinanceView
              transactions={transactions}
              patients={patients}
              referenceDateISO={todayISO}
              onNewTransaction={(defaultType) =>
                setFinanceModalState({
                  isOpen: true,
                  defaultType,
                  editingTransaction: null,
                })
              }
              onEditTransaction={(tx) =>
                setFinanceModalState({
                  isOpen: true,
                  defaultType: tx.type,
                  editingTransaction: tx,
                })
              }
              onTogglePaid={(txId) => {
                toggleTransactionPaid(txId, todayISO);
                showToast('Situação financeira atualizada.');
              }}
              onDeleteTransaction={(txId) => {
                deleteTransaction(txId);
                showToast('Lançamento excluído.');
              }}
              onSelectPatient={(p) => setSelectedPatientId(p.id)}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              patientCount={patients.length}
              onUpdateSettings={updateSettings}
              onRequestBrowserNotifications={handleRequestBrowserNotifications}
              onSendTestNotification={() =>
                sendReminderNotification(todayPendingCount, pendingBookingsCount)
              }
              onExportJSON={exportBackupJSON}
              onImportJSON={importBackupJSON}
              onResetDemoData={resetDemoData}
              onClearAllPatients={clearAllPatients}
            />
          )}
        </main>
      </div>

      {/* Patient Registration / Edit Modal */}
      <PatientFormModal
        isOpen={formOpen}
        editingPatient={editingPatient}
        defaultReminderLeadDays={settings.defaultReminderLeadDays}
        onClose={() => {
          setFormOpen(false);
          setEditingPatient(null);
        }}
        onSave={handleSavePatient}
      />

      {/* Daily Task Modal */}
      <TaskModal
        isOpen={Boolean(taskModalDateISO)}
        initialDateISO={taskModalDateISO || todayISO}
        patients={patients}
        onClose={() => setTaskModalDateISO(null)}
        onSave={handleSaveTask}
      />

      {/* Patient Detail Drawer */}
      <PatientDetailDrawer
        patient={selectedPatient}
        referenceDateISO={todayISO}
        settings={settings}
        onClose={() => setSelectedPatientId(null)}
        onEdit={(patient) => {
          setSelectedPatientId(null);
          handleOpenEditPatient(patient);
        }}
        onDelete={(id) => {
          deletePatient(id);
          showToast('Cadastro removido.');
        }}
        onOpenComposer={(patient, purpose) =>
          setComposerState({ patient, purpose })
        }
        onOpenAppointmentModal={(patient, mode) =>
          setApptModalState({ patient, mode })
        }
        onAddNote={(id, note) => {
          addPatientNote(id, note);
          showToast('Anotação registrada.');
        }}
      />

      {/* Message Composer Modal */}
      <MessageComposerModal
        isOpen={Boolean(composerState.patient)}
        patient={composerState.patient}
        purpose={composerState.purpose}
        referenceDateISO={todayISO}
        settings={settings}
        onClose={() => setComposerState({ patient: null, purpose: 'weekly' })}
        onMarkWeeklySent={(id, note) => handleMarkWeeklySent(id, todayISO, note)}
      />

      {/* Appointment Schedule / Complete Modal */}
      <AppointmentModal
        isOpen={Boolean(apptModalState.patient)}
        mode={apptModalState.mode}
        patient={apptModalState.patient}
        referenceDateISO={todayISO}
        onClose={() => setApptModalState({ patient: null, mode: 'schedule' })}
        onSchedule={handleScheduleAppointment}
        onComplete={handleCompleteAppointment}
      />

      {/* Financial Transaction Modal */}
      <FinanceModal
        isOpen={financeModalState.isOpen}
        defaultType={financeModalState.defaultType}
        editingTransaction={financeModalState.editingTransaction}
        patients={patients}
        onClose={() =>
          setFinanceModalState((prev) => ({
            ...prev,
            isOpen: false,
            editingTransaction: null,
          }))
        }
        onSave={handleSaveTransaction}
      />

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
