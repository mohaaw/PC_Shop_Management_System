import { useState, useEffect } from 'react';
import { emailNotificationsService } from '../services/emailNotifications.service';
import { useAppTranslation } from '../contexts/LocaleContext';

interface EmailLog {
  id: string;
  recipient: string;
  subject: string;
  status: string;
  sentAt?: string;
  deliveredAt?: string;
}

export default function EmailTemplates() {
  const { t } = useAppTranslation('email-templates');
  const [templates, setTemplates] = useState<any[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [templatesData, logsData, settingsData] = await Promise.all([
        emailNotificationsService.getTemplates(),
        emailNotificationsService.getEmailLogs(),
        emailNotificationsService.getSettings(),
      ]);
      setTemplates(templatesData.data || templatesData);
      setEmailLogs(logsData.data || logsData);
      setSettings(settingsData);
    } catch (error) {
      console.error('Failed to load email data:', error);
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-gray-500 mt-1">{t('subtitle')}</p>
      </div>

      {/* Email Settings */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('tabs.settings')}</h2>
        {settings && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('settings.smtpHost')}</label>
              <input
                type="text"
                value={settings.smtpHost}
                readOnly
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('settings.smtpPort')}</label>
              <input
                type="text"
                value={settings.smtpPort}
                readOnly
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('settings.fromEmail')}</label>
              <input
                type="text"
                value={settings.fromEmail}
                readOnly
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('settings.fromName')}</label>
              <input
                type="text"
                value={settings.fromName}
                readOnly
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
              />
            </div>
          </div>
        )}
        <button
          onClick={() => window.location.href = '/email/settings'}
          className="mt-4 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          {t('settings.save')}
        </button>
      </div>

      {/* Email Templates */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('tabs.templates')}</h2>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('templates.name')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('templates.code')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('templates.subject')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('templates.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('templates.actions')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {templates.map(template => (
              <tr key={template.id}>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{template.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500 font-mono">{template.code}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{template.subject}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${template.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {template.isActive ? t('templates.active') : t('templates.inactive')}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button
                    onClick={() => setEditingTemplate(template)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {t('templates.edit')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recent Email Logs */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('tabs.logs')}</h2>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('logs.recipient')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('logs.subject')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('logs.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('logs.sent')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {emailLogs.slice(0, 10).map(log => (
              <tr key={log.id}>
                <td className="px-6 py-4 text-sm text-gray-900">{log.recipient}</td>
                <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{log.subject}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    log.status === 'delivered' ? 'bg-green-100 text-green-800' :
                    log.status === 'sent' ? 'bg-blue-100 text-blue-800' :
                    log.status === 'failed' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {log.status === 'delivered' ? t('logs.delivered') :
                     log.status === 'sent' ? t('logs.sent') :
                     log.status === 'failed' ? t('logs.failed') :
                     t('logs.pending')}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {log.sentAt ? new Date(log.sentAt).toLocaleString() : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
