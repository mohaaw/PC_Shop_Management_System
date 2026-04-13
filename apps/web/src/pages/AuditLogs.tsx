import { useState, useEffect } from 'react';
import { auditLogsService } from '../services/auditLogs.service';
import DateRangePicker from '../components/common/DateRangePicker';
import ExportButton from '../components/common/ExportButton';
import { useAppTranslation } from '../contexts/LocaleContext';

interface AuditLog {
  id: string;
  user?: { email: string };
  action: string;
  entity: string;
  entityId?: string;
  ipAddress?: string;
  createdAt: string;
}

export default function AuditLogs() {
  const { t } = useAppTranslation('audit-logs');
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [moduleFilter, setModuleFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');

  useEffect(() => {
    loadLogs();
  }, [dateRange, moduleFilter, actionFilter]);

  async function loadLogs() {
    try {
      const response = await auditLogsService.findAll({
        startDate: dateRange.startDate || undefined,
        endDate: dateRange.endDate || undefined,
        entity: moduleFilter === 'all' ? undefined : moduleFilter,
        action: actionFilter === 'all' ? undefined : actionFilter,
      });
      setLogs(response.data);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <ExportButton data={logs} filename="audit-logs" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-4 gap-4">
          <DateRangePicker
            value={dateRange}
            onChange={(r) => r && setDateRange({
              startDate: typeof r?.startDate === 'string' ? r.startDate : r?.startDate ? new Date(r.startDate).toISOString().split('T')[0] : "",
              endDate: typeof r?.endDate === 'string' ? r.endDate : r?.endDate ? new Date(r.endDate).toISOString().split('T')[0] : ""
            })}
            label={t('filters.dateRange')}
          />
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t('filters.allModules')}</option>
            <option value="products">{t('modules.products')}</option>
            <option value="sales">{t('modules.sales')}</option>
            <option value="pos">{t('modules.pos')}</option>
            <option value="inventory">{t('modules.inventory')}</option>
            <option value="customers">{t('modules.customers')}</option>
            <option value="suppliers">{t('modules.suppliers')}</option>
            <option value="users">{t('modules.users')}</option>
            <option value="settings">{t('modules.settings')}</option>
          </select>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t('filters.allActions')}</option>
            <option value="create">{t('actions.create')}</option>
            <option value="read">{t('actions.read')}</option>
            <option value="update">{t('actions.update')}</option>
            <option value="delete">{t('actions.delete')}</option>
            <option value="login">{t('actions.login')}</option>
            <option value="logout">{t('actions.logout')}</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.timestamp')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.user')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.action')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.module')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.entity')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.ipAddress')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {logs.map(log => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {log.user?.email || t('messages.system')}
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    log.action === 'create' ? 'bg-green-100 text-green-800' :
                    log.action === 'update' ? 'bg-blue-100 text-blue-800' :
                    log.action === 'delete' ? 'bg-red-100 text-red-800' :
                    log.action === 'login' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {log.action.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 capitalize">{log.entity}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {log.entityId ? log.entityId.substring(0, 8) + '...' : '-'}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                  {log.ipAddress || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
