import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  AppointmentFrequency,
  Patient,
  PatientGoal,
  PatientStatus,
  Weekday,
} from '../types/patient';
import {
  addMonthsISO,
  formatDateBR,
  FREQUENCY_DEFAULT_DAYS,
  FREQUENCY_LABELS,
  getTodayISO,
  getWeekday,
  MON_TO_SUN_DAYS,
  WEEKDAY_NAMES,
} from '../utils/dateAndSchedule';

interface PatientFormModalProps {
  isOpen: boolean;
  editingPatient: Patient | null;
  defaultReminderLeadDays: number;
  onClose: () => void;
  onSave: (data: Omit<Patient, 'id' | 'createdAt' | 'logs'>) => void;
}

const GOALS: PatientGoal[] = [
  'Emagrecimento',
  'Hipertrofia',
  'Reeducação Alimentar',
  'Saúde Clínica',
  'Nutrição Esportiva',
  'Materno-Infantil',
  'Oncologia',
];

const FREQUENCIES: AppointmentFrequency[] = [
  'mensal',
  'quinzenal',
  'bimestral',
  'personalizado',
];

type ContractPreset = 'none' | '3' | '6' | '12' | 'custom';

export function PatientFormModal({
  isOpen,
  editingPatient,
  defaultReminderLeadDays,
  onClose,
  onSave,
}: PatientFormModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [goal, setGoal] = useState<PatientGoal>('Emagrecimento');
  const [status, setStatus] = useState<PatientStatus>('ativo');
  const [heightCm, setHeightCm] = useState('');
  const [initialWeightKg, setInitialWeightKg] = useState('');
  const [currentWeightKg, setCurrentWeightKg] = useState('');
  const [targetWeightKg, setTargetWeightKg] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');

  // Contract / Plan Validity
  const [contractPreset, setContractPreset] = useState<ContractPreset>('12');
  const [planName, setPlanName] = useState('');
  const [contractStartDate, setContractStartDate] = useState(getTodayISO());
  const [contractDurationMonths, setContractDurationMonths] = useState('12');
  const [contractEndDate, setContractEndDate] = useState(
    addMonthsISO(getTodayISO(), 12)
  );

  // Weekly Chat
  const [weeklyCheckInEnabled, setWeeklyCheckInEnabled] = useState(true);
  const [weeklyCheckInDay, setWeeklyCheckInDay] = useState<Weekday>(
    getWeekday(getTodayISO())
  );
  const [lastWeeklyCheckInDate, setLastWeeklyCheckInDate] = useState('');

  // Appointments
  const [appointmentFrequency, setAppointmentFrequency] =
    useState<AppointmentFrequency>('mensal');
  const [appointmentCycleDays, setAppointmentCycleDays] = useState('30');
  const [reminderLeadDays, setReminderLeadDays] = useState(
    String(defaultReminderLeadDays)
  );
  const [lastAppointmentDate, setLastAppointmentDate] = useState(getTodayISO());
  const [nextAppointmentDate, setNextAppointmentDate] = useState('');
  const [nextAppointmentTime, setNextAppointmentTime] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    const today = getTodayISO();

    if (editingPatient) {
      setName(editingPatient.name);
      setPhone(editingPatient.phone);
      setEmail(editingPatient.email || '');
      setBirthDate(editingPatient.birthDate || '');
      setGoal(editingPatient.goal);
      setStatus(editingPatient.status);
      setHeightCm(editingPatient.heightCm ? String(editingPatient.heightCm) : '');
      setInitialWeightKg(
        editingPatient.initialWeightKg ? String(editingPatient.initialWeightKg) : ''
      );
      setCurrentWeightKg(
        editingPatient.currentWeightKg ? String(editingPatient.currentWeightKg) : ''
      );
      setTargetWeightKg(
        editingPatient.targetWeightKg ? String(editingPatient.targetWeightKg) : ''
      );
      setClinicalNotes(editingPatient.clinicalNotes || '');

      // Contract fields
      setPlanName(editingPatient.planName || '');
      if (editingPatient.contractStartDate || editingPatient.contractEndDate) {
        const dur = editingPatient.contractDurationMonths;
        if (dur === 3 || dur === 6 || dur === 12) {
          setContractPreset(String(dur) as ContractPreset);
        } else {
          setContractPreset('custom');
        }
        setContractStartDate(editingPatient.contractStartDate || today);
        setContractDurationMonths(dur ? String(dur) : '');
        setContractEndDate(editingPatient.contractEndDate || '');
      } else {
        setContractPreset('none');
        setContractStartDate(today);
        setContractDurationMonths('');
        setContractEndDate('');
      }

      setWeeklyCheckInEnabled(editingPatient.weeklyCheckInEnabled);
      setWeeklyCheckInDay(editingPatient.weeklyCheckInDay);
      setLastWeeklyCheckInDate(editingPatient.lastWeeklyCheckInDate || '');
      setAppointmentFrequency(editingPatient.appointmentFrequency);
      setAppointmentCycleDays(String(editingPatient.appointmentCycleDays || 30));
      setReminderLeadDays(
        String(editingPatient.reminderLeadDays ?? defaultReminderLeadDays)
      );
      setLastAppointmentDate(editingPatient.lastAppointmentDate || '');
      setNextAppointmentDate(editingPatient.nextAppointmentDate || '');
      setNextAppointmentTime(editingPatient.nextAppointmentTime || '');
    } else {
      setName('');
      setPhone('');
      setEmail('');
      setBirthDate('');
      setGoal('Emagrecimento');
      setStatus('ativo');
      setHeightCm('');
      setInitialWeightKg('');
      setCurrentWeightKg('');
      setTargetWeightKg('');
      setClinicalNotes('');

      // Default to 12-month plan starting today
      setContractPreset('12');
      setPlanName('Plano Acompanhamento 12 meses');
      setContractStartDate(today);
      setContractDurationMonths('12');
      setContractEndDate(addMonthsISO(today, 12));

      setWeeklyCheckInEnabled(true);
      setWeeklyCheckInDay(getWeekday(today));
      setLastWeeklyCheckInDate('');
      setAppointmentFrequency('mensal');
      setAppointmentCycleDays('30');
      setReminderLeadDays(String(defaultReminderLeadDays));
      setLastAppointmentDate(today);
      setNextAppointmentDate('');
      setNextAppointmentTime('');
    }
  }, [isOpen, editingPatient, defaultReminderLeadDays]);

  if (!isOpen) return null;

  const handleFrequencyChange = (freq: AppointmentFrequency) => {
    setAppointmentFrequency(freq);
    if (freq !== 'personalizado') {
      setAppointmentCycleDays(String(FREQUENCY_DEFAULT_DAYS[freq]));
    }
  };

  const handlePresetChange = (preset: ContractPreset) => {
    setContractPreset(preset);
    if (preset === 'none') {
      setContractDurationMonths('');
      setContractEndDate('');
      if (planName.startsWith('Plano Acompanhamento')) {
        setPlanName('');
      }
      return;
    }

    const start = contractStartDate || getTodayISO();
    if (!contractStartDate) setContractStartDate(start);

    if (preset === '3' || preset === '6' || preset === '12') {
      const months = Number(preset);
      setContractDurationMonths(preset);
      setContractEndDate(addMonthsISO(start, months));
      if (!planName || planName.startsWith('Plano Acompanhamento')) {
        setPlanName(`Plano Acompanhamento ${months} meses`);
      }
    } else {
      const months = Math.max(1, parseInt(contractDurationMonths || '12', 10) || 12);
      setContractDurationMonths(String(months));
      setContractEndDate(addMonthsISO(start, months));
    }
  };

  const handleStartDateChange = (newStart: string) => {
    setContractStartDate(newStart);
    if (contractPreset !== 'none' && newStart) {
      const months = parseInt(contractDurationMonths, 10);
      if (!Number.isNaN(months) && months > 0) {
        setContractEndDate(addMonthsISO(newStart, months));
      }
    }
  };

  const handleDurationMonthsChange = (newVal: string) => {
    setContractDurationMonths(newVal);
    setContractPreset('custom');
    const months = parseInt(newVal, 10);
    if (contractStartDate && !Number.isNaN(months) && months > 0) {
      setContractEndDate(addMonthsISO(contractStartDate, months));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Informe o nome completo do paciente.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('Informe o WhatsApp ou telefone de contato.');
      return;
    }

    if (
      contractPreset !== 'none' &&
      contractStartDate &&
      contractEndDate &&
      contractEndDate < contractStartDate
    ) {
      setErrorMsg('A data de término do contrato deve ser posterior à data de início.');
      return;
    }

    const cycleDaysNum = Math.max(1, parseInt(appointmentCycleDays, 10) || 30);
    const leadDaysNum = Math.max(0, parseInt(reminderLeadDays, 10) || 0);

    const parsedCurrentWeight = currentWeightKg
      ? parseFloat(currentWeightKg.replace(',', '.'))
      : undefined;
    const parsedInitialWeight = initialWeightKg
      ? parseFloat(initialWeightKg.replace(',', '.'))
      : parsedCurrentWeight;

    const hasContract = contractPreset !== 'none';
    const parsedDuration =
      hasContract && contractDurationMonths
        ? Math.max(1, parseInt(contractDurationMonths, 10) || 1)
        : undefined;

    onSave({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      birthDate: birthDate || undefined,
      goal,
      status,
      heightCm: heightCm ? parseInt(heightCm, 10) : undefined,
      initialWeightKg: parsedInitialWeight,
      currentWeightKg: parsedCurrentWeight,
      targetWeightKg: targetWeightKg
        ? parseFloat(targetWeightKg.replace(',', '.'))
        : undefined,
      clinicalNotes: clinicalNotes.trim() || undefined,

      planName: hasContract && planName.trim() ? planName.trim() : undefined,
      contractStartDate: hasContract && contractStartDate ? contractStartDate : undefined,
      contractDurationMonths: parsedDuration,
      contractEndDate: hasContract && contractEndDate ? contractEndDate : undefined,

      weeklyCheckInEnabled,
      weeklyCheckInDay,
      lastWeeklyCheckInDate: lastWeeklyCheckInDate || undefined,
      appointmentFrequency,
      appointmentCycleDays: cycleDaysNum,
      reminderLeadDays: leadDaysNum,
      lastAppointmentDate: lastAppointmentDate || undefined,
      nextAppointmentDate: nextAppointmentDate || undefined,
      nextAppointmentTime: nextAppointmentTime || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-form-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="patient-form-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {editingPatient ? 'Editar Cadastro do Paciente' : 'Novo Paciente'}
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

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-6">
          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Dados Pessoais */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Dados de Identificação e Contato
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Nome completo *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Mariana Costa Oliveira"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  WhatsApp / Telefone *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  E-mail
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="paciente@email.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Objetivo nutricional
                </label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as PatientGoal)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  {GOALS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Nascimento
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PatientStatus)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="ativo">Em acompanhamento</option>
                    <option value="pausado">Pausado</option>
                    <option value="alta">Alta clínica</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Vigência do Contrato / Plano */}
          <section className="space-y-4 border-t border-slate-200 pt-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Vigência do Contrato / Plano
              </h3>
              <p className="text-xs text-slate-500">
                Os lembretes de check-in semanal e retorno mensal ficam ativos apenas durante este período.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: '3', label: '3 meses' },
                  { id: '6', label: '6 meses' },
                  { id: '12', label: '12 meses' },
                  { id: 'custom', label: 'Personalizado' },
                  { id: 'none', label: 'Sem prazo fixo' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePresetChange(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    contractPreset === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {contractPreset !== 'none' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Nome do plano / contrato
                    </label>
                    <input
                      type="text"
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                      placeholder="Ex.: Plano Acompanhamento 12 meses"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Duração (meses)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={contractDurationMonths}
                      onChange={(e) => handleDurationMonthsChange(e.target.value)}
                      placeholder="12"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div className="sm:col-span-1" />

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Início da vigência *
                    </label>
                    <input
                      type="date"
                      required
                      value={contractStartDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Término da vigência *
                    </label>
                    <input
                      type="date"
                      required
                      value={contractEndDate}
                      onChange={(e) => {
                        setContractEndDate(e.target.value);
                        setContractPreset('custom');
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>

                {contractStartDate && contractEndDate && (
                  <p className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 tabular-nums">
                    Lembretes periódicos ativos de{' '}
                    <span className="font-semibold text-slate-900">
                      {formatDateBR(contractStartDate)}
                    </span>{' '}
                    até{' '}
                    <span className="font-semibold text-slate-900">
                      {formatDateBR(contractEndDate)}
                    </span>
                    . Após essa data, novos lembretes semanais e mensais serão encerrados automaticamente.
                  </p>
                )}
              </>
            )}
          </section>

          {/* Acompanhamento Semanal no Chat Online */}
          <section className="space-y-4 border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Suporte Semanal no Chat Online
                </h3>
                <p className="text-xs text-slate-500">
                  Define em qual dia da semana o painel deve lembrar de enviar mensagem durante a vigência.
                </p>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={weeklyCheckInEnabled}
                  onChange={(e) => setWeeklyCheckInEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>Ativo</span>
              </label>
            </div>

            {weeklyCheckInEnabled && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Dia da mensagem semanal
                  </label>
                  <select
                    value={weeklyCheckInDay}
                    onChange={(e) =>
                      setWeeklyCheckInDay(Number(e.target.value) as Weekday)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    {MON_TO_SUN_DAYS.map((day) => (
                      <option key={day} value={day}>
                        {WEEKDAY_NAMES[day]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Última mensagem enviada (opcional)
                  </label>
                  <input
                    type="date"
                    value={lastWeeklyCheckInDate}
                    onChange={(e) => setLastWeeklyCheckInDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Consultas de Acompanhamento (Mensal / Periódica) */}
          <section className="space-y-4 border-t border-slate-200 pt-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Ciclo de Consultas e Lembrete de Retorno
              </h3>
              <p className="text-xs text-slate-500">
                Quando o paciente estiver vigente e sem retorno agendado, o cronograma alertará no período definido.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Frequência
                </label>
                <select
                  value={appointmentFrequency}
                  onChange={(e) =>
                    handleFrequencyChange(e.target.value as AppointmentFrequency)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  {FREQUENCIES.map((freq) => (
                    <option key={freq} value={freq}>
                      {FREQUENCY_LABELS[freq]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Intervalo (dias)
                </label>
                <input
                  type="number"
                  min={7}
                  max={180}
                  value={appointmentCycleDays}
                  onChange={(e) => {
                    setAppointmentCycleDays(e.target.value);
                    setAppointmentFrequency('personalizado');
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Lembrar quantos dias antes
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={reminderLeadDays}
                  onChange={(e) => setReminderLeadDays(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Última consulta realizada
                </label>
                <input
                  type="date"
                  value={lastAppointmentDate}
                  onChange={(e) => setLastAppointmentDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Próxima consulta agendada
                </label>
                <input
                  type="date"
                  value={nextAppointmentDate}
                  onChange={(e) => setNextAppointmentDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Horário agendado
                </label>
                <input
                  type="time"
                  value={nextAppointmentTime}
                  onChange={(e) => setNextAppointmentTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>
          </section>

          {/* Antropometria e Notas */}
          <section className="space-y-4 border-t border-slate-200 pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Medidas e Observações Clínicas
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Altura (cm)
                </label>
                <input
                  type="number"
                  min={80}
                  max={240}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="168"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Peso inicial (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={20}
                  max={300}
                  value={initialWeightKg}
                  onChange={(e) => setInitialWeightKg(e.target.value)}
                  placeholder="75.0"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Peso atual (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={20}
                  max={300}
                  value={currentWeightKg}
                  onChange={(e) => setCurrentWeightKg(e.target.value)}
                  placeholder="72.4"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Peso meta (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={20}
                  max={300}
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  placeholder="66.0"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Restrições, preferências e anotações do plano
              </label>
              <textarea
                rows={2}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Ex.: Intolerância à lactose, melhor horário para contato no chat pela manhã..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </section>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              {editingPatient ? 'Salvar Alterações' : 'Cadastrar Paciente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
