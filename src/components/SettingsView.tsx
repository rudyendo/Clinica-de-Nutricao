import React, { useRef, useState } from 'react';
import {
  Bell,
  Check,
  Download,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppSettings } from '../types/patient';

interface SettingsViewProps {
  settings: AppSettings;
  patientCount: number;
  onUpdateSettings: (updates: Partial<AppSettings>) => void;
  onRequestBrowserNotifications: () => Promise<boolean>;
  onSendTestNotification: () => void;
  onExportJSON: () => string;
  onImportJSON: (jsonText: string) => { ok: boolean; error?: string };
  onResetDemoData: () => void;
  onClearAllPatients: () => void;
}

export function SettingsView({
  settings,
  patientCount,
  onUpdateSettings,
  onRequestBrowserNotifications,
  onSendTestNotification,
  onExportJSON,
  onImportJSON,
  onResetDemoData,
  onClearAllPatients,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  const notificationSupported = typeof window !== 'undefined' && 'Notification' in window;
  const permissionState = notificationSupported ? Notification.permission : 'unsupported';

  const handleToggleBrowserNotification = async () => {
    if (!settings.browserNotificationsEnabled) {
      const granted = await onRequestBrowserNotifications();
      if (granted) {
        setFeedback({
          type: 'ok',
          text: 'Alertas do navegador ativados com sucesso.',
        });
      } else {
        setFeedback({
          type: 'error',
          text: 'Permissão de notificação não concedida pelo navegador.',
        });
      }
    } else {
      onUpdateSettings({ browserNotificationsEnabled: false });
    }
  };

  const handleDownloadBackup = () => {
    const content = onExportJSON();
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nutriagenda-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', text: 'Backup JSON exportado.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = onImportJSON(text);
    if (result.ok) {
      setFeedback({ type: 'ok', text: 'Dados restaurados com sucesso.' });
    } else {
      setFeedback({ type: 'error', text: result.error || 'Erro ao importar.' });
    }
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Lembretes & Modelos de Mensagem
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure quando o sistema deve lembrar dos retornos mensais, alertas no navegador e textos padrão.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-medium underline"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Clinic & Reminder Preferences */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Regras de Lembrete
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Seu nome profissional
            </label>
            <input
              type="text"
              value={settings.nutritionistName}
              onChange={(e) => onUpdateSettings({ nutritionistName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Antecedência padrão para consulta mensal (dias antes)
            </label>
            <input
              type="number"
              min={0}
              max={20}
              value={settings.defaultReminderLeadDays}
              onChange={(e) =>
                onUpdateSettings({
                  defaultReminderLeadDays: Math.max(0, parseInt(e.target.value, 10) || 0),
                })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-3 pt-1">
          <input
            type="checkbox"
            checked={settings.includeOverdueWeeklyInToday}
            onChange={(e) =>
              onUpdateSettings({ includeOverdueWeeklyInToday: e.target.checked })
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          <div>
            <span className="block text-sm font-medium text-slate-800">
              Manter mensagens semanais atrasadas na lista de hoje
            </span>
            <span className="block text-xs text-slate-500">
              Se um paciente não recebeu a mensagem no dia programado da semana, ele continua visível até o envio.
            </span>
          </div>
        </label>

        <div className="border-t border-slate-200 pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">
              Notificações no navegador
            </p>
            <p className="text-xs text-slate-500">
              {permissionState === 'unsupported'
                ? 'Este navegador não suporta notificações locais.'
                : permissionState === 'denied'
                ? 'Permissão bloqueada nas configurações do navegador.'
                : 'Receba um resumo diário ao abrir o sistema quando houver pendências.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {settings.browserNotificationsEnabled && (
              <button
                type="button"
                onClick={onSendTestNotification}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Testar alerta
              </button>
            )}
            <button
              type="button"
              disabled={permissionState === 'unsupported' || permissionState === 'denied'}
              onClick={handleToggleBrowserNotification}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors disabled:opacity-50 ${
                settings.browserNotificationsEnabled
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-teal-700 text-white hover:bg-teal-800'
              }`}
            >
              {settings.browserNotificationsEnabled ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Ativadas</span>
                </>
              ) : (
                <>
                  <Bell className="h-3.5 w-3.5" />
                  <span>Ativar notificações</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Message Templates */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Modelos de Mensagem
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Variáveis disponíveis: {'{primeiro_nome}'}, {'{nome}'}, {'{objetivo}'},{' '}
            {'{nutricionista}'}, {'{dias_ultima_consulta}'}.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Mensagem de suporte semanal (chat online)
          </label>
          <textarea
            rows={3}
            value={settings.weeklyMessageTemplate}
            onChange={(e) =>
              onUpdateSettings({ weeklyMessageTemplate: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Convite para agendar consulta de retorno mensal
          </label>
          <textarea
            rows={3}
            value={settings.appointmentMessageTemplate}
            onChange={(e) =>
              onUpdateSettings({ appointmentMessageTemplate: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>
      </section>

      {/* Data Management & Backup */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Backup e Dados Locais
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            Os dados ficam salvos neste navegador ({patientCount}{' '}
            {patientCount === 1 ? 'paciente' : 'pacientes'}). Exporte um arquivo JSON regularmente para segurança.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Exportar Backup (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5 text-slate-500" />
            <span>Importar Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            <span>Carregar pacientes de exemplo</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Limpar todos os cadastros</span>
          </button>
        </div>

        {confirmAction && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs text-slate-800">
              {confirmAction === 'reset'
                ? 'Isso substituirá a lista atual pelos pacientes de demonstração.'
                : 'Isso removerá todos os pacientes cadastrados atualmente.'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmAction === 'reset') {
                    onResetDemoData();
                    setFeedback({
                      type: 'ok',
                      text: 'Pacientes de demonstração carregados.',
                    });
                  } else {
                    onClearAllPatients();
                    setFeedback({
                      type: 'ok',
                      text: 'Todos os cadastros foram removidos.',
                    });
                  }
                  setConfirmAction(null);
                }}
                className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
              >
                Confirmar
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
