import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageSquare, X } from 'lucide-react';
import { AppSettings, Patient } from '../types/patient';
import {
  buildWhatsAppUrl,
  interpolateMessage,
} from '../utils/dateAndSchedule';

export type MessagePurpose = 'weekly' | 'appointment';

interface MessageComposerModalProps {
  isOpen: boolean;
  patient: Patient | null;
  purpose: MessagePurpose;
  referenceDateISO: string;
  settings: AppSettings;
  onClose: () => void;
  onMarkWeeklySent: (patientId: string, note: string) => void;
}

export function MessageComposerModal({
  isOpen,
  patient,
  purpose,
  referenceDateISO,
  settings,
  onClose,
  onMarkWeeklySent,
}: MessageComposerModalProps) {
  const [messageText, setMessageText] = useState('');
  const [logNote, setLogNote] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || !patient) return;
    const rawTemplate =
      purpose === 'weekly'
        ? settings.weeklyMessageTemplate
        : settings.appointmentMessageTemplate;
    setMessageText(
      interpolateMessage(rawTemplate, patient, settings, referenceDateISO)
    );
    setLogNote('');
    setCopied(false);
  }, [isOpen, patient, purpose, settings, referenceDateISO]);

  if (!isOpen || !patient) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleCopyAndLog = async () => {
    await handleCopy();
    if (purpose === 'weekly') {
      onMarkWeeklySent(
        patient.id,
        logNote.trim() || `Mensagem semanal copiada/enviada no chat online.`
      );
      onClose();
    }
  };

  const whatsappHref = buildWhatsAppUrl(patient.phone, messageText);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="composer-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              {purpose === 'weekly'
                ? 'Mensagem de Acompanhamento Semanal'
                : 'Convite para Agendar Retorno'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {patient.name} · {patient.phone}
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

        <div className="space-y-4 px-6 py-5">
          {patient.clinicalNotes && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Nota clínica: </span>
              {patient.clinicalNotes}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Texto para enviar no chat online
            </label>
            <textarea
              rows={5}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          {purpose === 'weekly' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Anotação no prontuário (opcional)
              </label>
              <input
                type="text"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Ex.: Perguntado sobre hidratação e lanche da tarde"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-slate-500" />
                    <span>Copiar texto</span>
                  </>
                )}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <ExternalLink className="h-4 w-4 text-slate-500" />
                <span>Abrir WhatsApp</span>
              </a>
            </div>

            {purpose === 'weekly' ? (
              <button
                type="button"
                onClick={handleCopyAndLog}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Copiar e Marcar Enviada</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
              >
                Concluir
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
