import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { layawayService } from '../services/layaway.service';
import StatusBadge from '../components/common/StatusBadge';
import { useAppTranslation } from '../contexts/LocaleContext';

interface PaymentPlan {
  id: string;
  planNumber: string;
  customer: { firstName: string; lastName: string };
  type: string;
  totalAmount: number;
  balance: number;
  nextPaymentDue?: string;
  status: string;
  createdAt: string;
}

export default function LayawayPlans() {
  const { t } = useAppTranslation('layaway-plans');
  const navigate = useNavigate();
  const [plans, setPlans] = useState<PaymentPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadPlans();
  }, [typeFilter, statusFilter]);

  async function loadPlans() {
    try {
      setLoading(true);
      const response = await layawayService.findAll({
        type: typeFilter === 'all' ? undefined : typeFilter,
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setPlans(response.data);
    } catch (error) {
      console.error('Failed to load payment plans:', error);
    } finally {
      setLoading(false);
    }
  }

  const totalOutstanding = plans.reduce((sum, p) => sum + p.balance, 0);
  const overduePlans = plans.filter(p => {
    if (!p.nextPaymentDue) return false;
    return new Date(p.nextPaymentDue) < new Date() && p.status === 'active';
  });

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <button
          onClick={() => navigate('/layaway/new')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {t('actions.newPlan')}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.activePlans')}</div>
          <div className="text-2xl font-bold text-gray-900">
            {plans.filter(p => p.status === 'active').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.totalOutstanding')}</div>
          <div className="text-2xl font-bold text-red-600">
            ${totalOutstanding.toFixed(2)}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.overdue')}</div>
          <div className="text-2xl font-bold text-orange-600">
            {overduePlans.length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.completed')}</div>
          <div className="text-2xl font-bold text-green-600">
            {plans.filter(p => p.status === 'completed').length}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">{t('filters.allTypes')}</option>
          <option value="layaway">{t('types.layaway')}</option>
          <option value="installment">{t('types.installment')}</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">{t('filters.allStatus')}</option>
          <option value="active">{t('statuses.active')}</option>
          <option value="completed">{t('statuses.completed')}</option>
          <option value="defaulted">{t('statuses.defaulted')}</option>
          <option value="cancelled">{t('statuses.cancelled')}</option>
        </select>
      </div>

      {/* Plans Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.planNumber')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.customer')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.type')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.total')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.balance')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.nextDue')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.created')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {plans.map(plan => (
              <tr
                key={plan.id}
                onClick={() => navigate(`/layaway/${plan.id}`)}
                className="cursor-pointer hover:bg-gray-50"
              >
                <td className="px-6 py-4 text-sm font-medium text-blue-600">{plan.planNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {plan.customer.firstName} {plan.customer.lastName}
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                    {t(`types.${plan.type}`)}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  ${plan.totalAmount.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-red-600">
                  ${plan.balance.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm">
                  {plan.nextPaymentDue ? (
                    <span className={new Date(plan.nextPaymentDue) < new Date() && plan.status === 'active' ? 'text-red-600 font-medium' : 'text-gray-500'}>
                      {new Date(plan.nextPaymentDue).toLocaleDateString()}
                    </span>
                  ) : '-'}
                </td>
                <td className="px-6 py-4 text-sm">
                  <StatusBadge status={plan.status} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(plan.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
