import React, { useState, useEffect } from 'react';
import { commissionsService } from '../services/commissions.service';
import StatusBadge from '../components/common/StatusBadge';
import { useAppTranslation } from '../contexts/LocaleContext';

interface CommissionPayout {
  id: string;
  payoutNumber: string;
  employee: { firstName: string; lastName: string };
  periodStart: string;
  periodEnd: string;
  totalCommission: number;
  netPayout: number;
  status: string;
  payoutDate: string;
}

export default function Commissions() {
  const { t } = useAppTranslation('commissions');
  const [payouts, setPayouts] = useState<CommissionPayout[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreatePayout, setShowCreatePayout] = useState(false);

  useEffect(() => {
    loadPayouts();
  }, []);

  async function loadPayouts() {
    try {
      setLoading(true);
      const response = await commissionsService.getPayouts();
      setPayouts(response);
    } catch (error) {
      console.error('Failed to load commission payouts:', error);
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
          onClick={() => setShowCreatePayout(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {t('actions.createPayout')}
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.pendingPayouts')}</div>
          <div className="text-2xl font-bold text-yellow-600">
            {payouts.filter(p => p.status === 'pending').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.totalPendingAmount')}</div>
          <div className="text-2xl font-bold text-yellow-600">
            ${payouts.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.netPayout, 0).toFixed(2)}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.paidThisMonth')}</div>
          <div className="text-2xl font-bold text-green-600">
            ${payouts.filter(p => {
              const date = new Date(p.payoutDate);
              const now = new Date();
              return p.status === 'paid' && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            }).reduce((sum, p) => sum + p.netPayout, 0).toFixed(2)}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.totalPaid')}</div>
          <div className="text-2xl font-bold text-blue-600">
            ${payouts.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.netPayout, 0).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Payouts Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.payoutNumber')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.employee')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.period')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.totalCommission')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.netPayout')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.date')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.actions')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {payouts.map(payout => (
              <tr key={payout.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-blue-600">{payout.payoutNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {payout.employee.firstName} {payout.employee.lastName}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(payout.periodStart).toLocaleDateString()} - {new Date(payout.periodEnd).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  ${payout.totalCommission.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-green-600">
                  ${payout.netPayout.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm">
                  <StatusBadge status={payout.status} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(payout.payoutDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm">
                  <button className="text-blue-600 hover:text-blue-800">{t('actions.view')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
