import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, X } from 'lucide-react';
import { Patient } from '../types/patient';
import { addDaysISO, formatDateBR, getTodayISO } from '../utils/dateAndSchedule';

export type AppointmentModalMode = 'schedule' | 'complete';

interface AppointmentModalProps {
  isOpen: boolean;
  mode: AppointmentModalMode;
  patient: Patient | null;
  referenceDateISO: string;
  onClose: () => void;
  onSchedule: (patientId: string, dateISO: string, timeStr: string, note: string) => void;
  onComplete: (patientId: string, dateISO: string, weightKg?: number, note?: string) => void;
}

export function AppointmentModal({
  isOpen,
  mode,
  patient,
  referenceDateISO,
  onClose,
  onSchedule,
  onComplete,
}: AppointmentModalProps) {
  const [dateISO, setDateISO] = useState(referenceDateISO);
  const [timeStr, setTimeStr] = useState('14:00');
  const [weightStr, setWeightStr] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!isOpen || !patient) return;
    if (mode === 'schedule') {
      setDateISO(
        patient.nextAppointmentDate && patient.nextAppointmentDate >= referenceDateISO
          ? patient.nextAppointmentDate
          : addDaysISO(referenceDateISO, 3)
      );
      setTimeStr(patient.nextAppointmentTime || '14:00');
      setNote('');
    } else {
      setDateISO(getTodayISO());
      setWeightStr(patient.currentWeightKg ? String(patient.currentWeightKg) : '');
      setNote('');
    }
  }, [isOpen, mode, patient, referenceDateISO]);

  if (!isOpen || !patient) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateISO) return;
    if (mode === 'schedule') {
      onSchedule(patient.id, dateISO, timeStr, note);
    } else {
      const parsedWeight = weightStr
        ? parseFloat(weightStr.replace(',', '.'))
        : undefined;
      onComplete(
        patient.id,
        dateISO,
        parsedWeight && !Number.isNaN(parsedWeight) ? parsedWeight : undefined,
        note
      );
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appt-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="appt-modal-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              {mode === 'schedule'
                ? 'Agendar Consulta de Retorno'
                : 'Registrar Consulta Realizada'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {patient.name} · Ciclo de {patient.appointmentCycleDays} dias
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {patient.lastAppointmentDate && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 tabular-nums">
              Última consulta registrada em{' '}
              <span className="font-semibold text-slate-900">
                {formatDateBR(patient.lastAppointmentDate)}
              </span>
              .
            </div>
          )}

          <div className={mode === 'schedule' ? 'grid grid-cols-2 gap-3' : ''}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                {mode === 'schedule' ? 'Data da consulta *' : 'Data do atendimento *'}
              </label>
              <input
                type="date"
                required
                value={dateISO}
                onChange={(e) => setDateISO(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            {mode === 'schedule' ? (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Horário
                </label>
                <input
                  type="time"
                  value={timeStr}
                  onChange={(e) => setTimeStr(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            ) : (
              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Peso aferido na consulta (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={20}
                  max={300}
                  value={weightStr}
                  onChange={(e) => setWeightStr(e.target.value)}
                  placeholder="Ex.: 72.5"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Observação (opcional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                mode === 'schedule'
                  ? 'Ex.: Confirmado via WhatsApp, atendimento online'
                  : 'Ex.: Evolução do plano alimentar, novos exames solicitados'
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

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
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              {mode === 'schedule' ? (
                <>
                  <Calendar className="h-4 w-4" />
                  <span>Confirmar Agendamento</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Concluir Consulta</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
