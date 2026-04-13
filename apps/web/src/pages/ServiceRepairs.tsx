import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppTranslation } from '../contexts/LocaleContext';
import { serviceRepairsService, ServiceRequest, ServiceDashboard } from '../services/serviceRepairs.service';
import StatusBadge from '../components/common/StatusBadge';

export default function ServiceRepairs() {
  const navigate = useNavigate();
  const { t } = useAppTranslation('service-repairs');
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [dashboard, setDashboard] = useState<ServiceDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState<ServiceRequest | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadDashboard();
    loadServices();
  }, [statusFilter, priorityFilter]);

  async function loadDashboard() {
    try {
      const data = await serviceRepairsService.getDashboard();
      setDashboard(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    }
  }

  async function loadServices() {
    try {
      setLoading(true);
      const query: any = {};
      if (statusFilter !== 'all') query.status = statusFilter;
      if (priorityFilter !== 'all') query.priority = priorityFilter;
      if (searchQuery) query.search = searchQuery;
      
      const response = await serviceRepairsService.findAll(query);
      setServices(response.data || []);
    } catch (error) {
      console.error('Failed to load service requests:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(serviceId: string, newStatus: string) {
    try {
      await serviceRepairsService.updateStatus(serviceId, {
        status: newStatus,
        notes: `Status changed to ${newStatus}`,
        customerNotified: true,
      });
      await loadServices();
      await loadDashboard();
    } catch (error) {
      console.error('Failed to update status:', error);
      alert(t('messages.failedToUpdateStatus'));
    }
  }

  const statusColors: Record<string, string> = {
    open: 'blue',
    in_progress: 'yellow',
    waiting_parts: 'orange',
    waiting_approval: 'purple',
    approved: 'indigo',
    completed: 'green',
    ready_for_pickup: 'teal',
    closed: 'gray',
    cancelled: 'red',
  };

  const priorityColors: Record<string, string> = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-blue-100 text-blue-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800',
  };

  const kanbanColumns = [
    { id: 'open', label: t('statuses.open'), count: services.filter(s => s.status === 'open').length },
    { id: 'in_progress', label: t('statuses.in_progress'), count: services.filter(s => s.status === 'in_progress').length },
    { id: 'waiting_parts', label: t('statuses.waiting_parts'), count: services.filter(s => s.status === 'waiting_parts').length },
    { id: 'waiting_approval', label: t('statuses.waiting_approval'), count: services.filter(s => s.status === 'waiting_approval').length },
    { id: 'approved', label: t('statuses.approved'), count: services.filter(s => s.status === 'approved').length },
    { id: 'completed', label: t('statuses.completed'), count: services.filter(s => s.status === 'completed').length },
    { id: 'ready_for_pickup', label: t('statuses.ready_for_pickup'), count: services.filter(s => s.status === 'ready_for_pickup').length },
  ];

  const nextStatusMap: Record<string, string> = {
    open: 'in_progress',
    in_progress: 'waiting_approval',
    waiting_approval: 'approved',
    approved: 'completed',
    completed: 'ready_for_pickup',
    ready_for_pickup: 'closed',
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setViewMode(viewMode === 'list' ? 'kanban' : 'list')}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {viewMode === 'list' ? t('views.kanban') : t('views.list')}
          </button>
          <button
            onClick={() => navigate('/service-repairs/new')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t('actions.newServiceRequest')}
          </button>
        </div>
      </div>

      {/* Dashboard Stats */}
      {dashboard && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-6">
          <StatCard label={t('stats.total')} value={dashboard.total} color="blue" />
          <StatCard label={t('stats.open')} value={dashboard.open} color="blue" />
          <StatCard label={t('stats.inProgress')} value={dashboard.inProgress} color="yellow" />
          <StatCard label={t('stats.waitingParts')} value={dashboard.waitingParts} color="orange" />
          <StatCard label={t('stats.waitingApproval')} value={dashboard.waitingApproval} color="purple" />
          <StatCard label={t('stats.completed')} value={dashboard.completed} color="green" />
          <StatCard label={t('stats.ready')} value={dashboard.readyForPickup} color="teal" />
          <StatCard label={t('stats.overdue')} value={dashboard.overdue} color="red" />
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 flex gap-4 items-center">
        <div className="flex-1">
          <input
            type="text"
            placeholder={t('filters.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">{t('filters.allStatus')}</option>
          {kanbanColumns.map(col => (
            <option key={col.id} value={col.id}>{col.label}</option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">{t('filters.allPriority')}</option>
          <option value="low">{t('priorities.low')}</option>
          <option value="medium">{t('priorities.medium')}</option>
          <option value="high">{t('priorities.high')}</option>
          <option value="urgent">{t('priorities.urgent')}</option>
        </select>
      </div>

      {/* Status Filter Tabs */}
      <div className="mb-6 border-b border-gray-200 overflow-x-auto">
        <div className="flex gap-4 min-w-max">
          <button
            onClick={() => setStatusFilter('all')}
            className={`pb-2 px-1 border-b-2 transition-colors ${
              statusFilter === 'all'
                ? 'border-blue-600 text-blue-600 font-medium'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t('filters.allStatus')} ({services.length})
          </button>
          {kanbanColumns.map(col => (
            <button
              key={col.id}
              onClick={() => setStatusFilter(col.id)}
              className={`pb-2 px-1 border-b-2 transition-colors ${
                statusFilter === col.id
                  ? 'border-blue-600 text-blue-600 font-medium'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {col.label} ({col.count})
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
          {kanbanColumns.map(column => (
            <div key={column.id} className="bg-gray-100 rounded-lg p-3 min-h-[400px]">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-gray-700">{column.label}</h3>
                <span className="text-sm text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">{column.count}</span>
              </div>
              <div className="space-y-2">
                {services
                  .filter(s => s.status === column.id)
                  .map(service => (
                    <div
                      key={service.id}
                      onClick={() => navigate(`/service-repairs/${service.id}`)}
                      className="bg-white rounded p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow border-l-4"
                      style={{ borderLeftColor: statusColors[service.status] || '#6b7280' }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="text-sm font-medium text-blue-600">{service.requestNumber}</div>
                        {service.priority === 'urgent' && (
                          <span className="text-xs bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-medium">!</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1 truncate">
                        {service.customer?.firstName} {service.customer?.lastName}
                      </div>
                      {service.model && (
                        <div className="text-xs text-gray-500 mt-1 truncate">{service.model}</div>
                      )}
                      <div className="flex justify-between items-center mt-2">
                        <span className={`text-xs px-2 py-0.5 rounded ${priorityColors[service.priority] || priorityColors.medium}`}>
                          {service.priority}
                        </span>
                        {service.estimatedCost && (
                          <span className="text-xs text-gray-600 font-medium">
                            ${Number(service.estimatedCost).toFixed(2)}
                          </span>
                        )}
                      </div>
                      {service.promisedDate && new Date(service.promisedDate) < new Date() && service.status !== 'closed' && (
                        <div className="text-xs text-red-600 mt-1 font-medium">Overdue</div>
                      )}
                    </div>
                  ))}
                {column.count === 0 && (
                  <div className="text-center text-gray-400 text-sm py-8">No items</div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.requestNumber')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.customer')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.device')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.issue')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.status')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.priority')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.assignedTo')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.estimatedCost')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.created')}</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.actions')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {services.map(service => (
                <tr
                  key={service.id}
                  onClick={() => navigate(`/service-repairs/${service.id}`)}
                  className="cursor-pointer hover:bg-gray-50"
                >
                  <td className="px-6 py-4 text-sm font-medium text-blue-600">{service.requestNumber}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {service.customer?.firstName} {service.customer?.lastName}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {service.model || service.deviceType || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{service.issue}</td>
                  <td className="px-6 py-4 text-sm">
                    <StatusBadge status={service.status} />
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[service.priority] || priorityColors.medium}`}>
                      {service.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {service.assignedToName || t('table.unassigned')}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {service.estimatedCost ? `$${Number(service.estimatedCost).toFixed(2)}` : '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(service.checkInDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (nextStatusMap[service.status]) {
                          handleStatusChange(service.id, nextStatusMap[service.status]);
                        }
                      }}
                      className="text-blue-600 hover:text-blue-800"
                      disabled={!nextStatusMap[service.status]}
                    >
                      {nextStatusMap[service.status] ? t('actions.advance') : '-'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Stat Card Component
function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    orange: 'bg-orange-50 text-orange-700',
    purple: 'bg-purple-50 text-purple-700',
    green: 'bg-green-50 text-green-700',
    teal: 'bg-teal-50 text-teal-700',
    red: 'bg-red-50 text-red-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  };

  return (
    <div className={`${colorClasses[color] || 'bg-gray-50 text-gray-700'} rounded-lg p-4 text-center`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs font-medium mt-1">{label}</div>
    </div>
  );
}
