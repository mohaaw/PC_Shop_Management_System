import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppTranslation } from '../contexts/LocaleContext';
import { supportTicketsService } from '../services/supportTickets.service';
import StatusBadge from '../components/common/StatusBadge';

interface SupportTicket {
  id: string;
  ticketNumber: string;
  customer?: { firstName: string; lastName: string };
  category: string;
  priority: string;
  subject: string;
  status: string;
  assignedTo?: { firstName: string; lastName: string };
  createdAt: string;
}

export default function SupportTickets() {
  const navigate = useNavigate();
  const { t } = useAppTranslation('support-tickets');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  useEffect(() => {
    loadTickets();
  }, [statusFilter, priorityFilter]);

  async function loadTickets() {
    try {
      setLoading(true);
      const response = await supportTicketsService.findAll({
        status: statusFilter === 'all' ? undefined : statusFilter,
        priority: priorityFilter === 'all' ? undefined : priorityFilter,
      });
      setTickets(response.data);
    } catch (error) {
      console.error('Failed to load support tickets:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <button
          onClick={() => navigate('/support/new')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {t('actions.newTicket')}
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.open')}</div>
          <div className="text-2xl font-bold text-blue-600">
            {tickets.filter(t => t.status === 'open').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.inProgress')}</div>
          <div className="text-2xl font-bold text-yellow-600">
            {tickets.filter(t => t.status === 'in_progress').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.waitingCustomer')}</div>
          <div className="text-2xl font-bold text-orange-600">
            {tickets.filter(t => t.status === 'waiting_customer').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.resolved')}</div>
          <div className="text-2xl font-bold text-green-600">
            {tickets.filter(t => t.status === 'resolved').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.urgent')}</div>
          <div className="text-2xl font-bold text-red-600">
            {tickets.filter(t => t.priority === 'urgent').length}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">{t('filters.allStatus')}</option>
          <option value="open">{t('statuses.open')}</option>
          <option value="in_progress">{t('statuses.inProgress')}</option>
          <option value="waiting_customer">{t('statuses.waitingCustomer')}</option>
          <option value="resolved">{t('statuses.resolved')}</option>
          <option value="closed">{t('statuses.closed')}</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">{t('filters.allPriorities')}</option>
          <option value="low">{t('priorities.low')}</option>
          <option value="medium">{t('priorities.medium')}</option>
          <option value="high">{t('priorities.high')}</option>
          <option value="urgent">{t('priorities.urgent')}</option>
        </select>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.ticketNumber')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.customer')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.subject')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.category')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.priority')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.assignedTo')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.created')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tickets.map(ticket => (
              <tr
                key={ticket.id}
                onClick={() => navigate(`/support/${ticket.id}`)}
                className="cursor-pointer hover:bg-gray-50"
              >
                <td className="px-6 py-4 text-sm font-medium text-blue-600">{ticket.ticketNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {ticket.customer ? `${ticket.customer.firstName} ${ticket.customer.lastName}` : t('table.walkIn')}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{ticket.subject}</td>
                <td className="px-6 py-4 text-sm text-gray-500 capitalize">{ticket.category}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    ticket.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                    ticket.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {t(`priorities.${ticket.priority}`)}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {ticket.assignedTo ? `${ticket.assignedTo.firstName} ${ticket.assignedTo.lastName}` : t('table.unassigned')}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
