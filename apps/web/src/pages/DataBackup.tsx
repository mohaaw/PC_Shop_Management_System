import React, { useState, useEffect } from 'react';
import { backupsService } from '../services/backups.service';
import StatusBadge from '../components/common/StatusBadge';
import { useAppTranslation } from '../contexts/LocaleContext';

interface Backup {
  id: string;
  backupNumber: string;
  type: string;
  status: string;
  fileSize: number;
  createdAt: string;
  completedAt?: string;
}

export default function DataBackup() {
  const { t } = useAppTranslation('data-backup');
  const [backups, setBackups] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadBackups();
  }, []);

  async function loadBackups() {
    try {
      setLoading(true);
      const response = await backupsService.findAll();
      setBackups(response.data);
    } catch (error) {
      console.error('Failed to load backups:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateBackup() {
    try {
      setCreating(true);
      await backupsService.create({ type: 'manual' });
      await loadBackups();
    } catch (error) {
      console.error('Failed to create backup:', error);
    } finally {
      setCreating(false);
    }
  }

  async function handleRestore(backupId: string) {
    if (!confirm(t('restoreDialog.warning'))) {
      return;
    }
    try {
      await backupsService.restore(backupId);
      alert(t('messages.backupRestored'));
    } catch (error) {
      console.error('Failed to restore backup:', error);
    }
  }

  async function handleDownload(backupId: string) {
    try {
      const url = await backupsService.download(backupId);
      window.open(url, '_blank');
    } catch (error) {
      console.error('Failed to download backup:', error);
    }
  }

  function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <button
          onClick={handleCreateBackup}
          disabled={creating}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {creating ? t('messages.creatingBackup') : t('actions.createBackup')}
        </button>
      </div>

      {/* Backup Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.totalBackups')}</div>
          <div className="text-2xl font-bold text-gray-900">{backups.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.lastBackup')}</div>
          <div className="text-2xl font-bold text-green-600">
            {backups[0] ? new Date(backups[0].createdAt).toLocaleDateString() : t('messages.noBackups')}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.latestSize')}</div>
          <div className="text-2xl font-bold text-blue-600">
            {backups[0] ? formatFileSize(backups[0].fileSize) : '-'}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.successful')}</div>
          <div className="text-2xl font-bold text-green-600">
            {backups.filter(b => b.status === 'completed').length}
          </div>
        </div>
      </div>

      {/* Backups List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.backupNumber')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.type')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.size')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.created')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.actions')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {backups.map(backup => (
              <tr key={backup.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{backup.backupNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-500 capitalize">{t(`types.${backup.type}`)}</td>
                <td className="px-6 py-4 text-sm">
                  <StatusBadge status={backup.status} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {formatFileSize(backup.fileSize)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(backup.createdAt).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex gap-2">
                    {backup.status === 'completed' && (
                      <>
                        <button
                          onClick={() => handleDownload(backup.id)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {t('actions.download')}
                        </button>
                        <button
                          onClick={() => handleRestore(backup.id)}
                          className="text-green-600 hover:text-green-800"
                        >
                          {t('actions.restore')}
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Backup Schedule */}
      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('schedule.title')}</h2>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <p className="text-sm text-gray-500">{t('schedule.currentSchedule')}</p>
          </div>
          <button
            onClick={() => window.location.href = '/backups/schedule'}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {t('actions.configureSchedule')}
          </button>
        </div>
      </div>
    </div>
  );
}
