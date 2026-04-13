import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tradeInsService } from '../services/tradeIns.service';
import StatusBadge from '../components/common/StatusBadge';
import { useAppTranslation } from '../contexts/LocaleContext';

interface TradeIn {
  id: string;
  tradeInNumber: string;
  customer?: { firstName: string; lastName: string };
  deviceId: string;
  deviceType: string;
  condition: string;
  appraisalValue: number;
  offeredValue: number;
  acceptedValue?: number;
  status: string;
  createdAt: string;
}

export default function TradeIns() {
  const { t } = useAppTranslation('trade-ins');
  const navigate = useNavigate();
  const [tradeIns, setTradeIns] = useState<TradeIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadTradeIns();
  }, [statusFilter]);

  async function loadTradeIns() {
    try {
      setLoading(true);
      const response = await tradeInsService.findAll({
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setTradeIns(response.data);
    } catch (error) {
      console.error('Failed to load trade-ins:', error);
    } finally {
      setLoading(false);
    }
  }

  const conditionColors: Record<string, string> = {
    excellent: 'green',
    good: 'blue',
    fair: 'yellow',
    poor: 'orange',
    parts_only: 'red',
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <button
          onClick={() => navigate('/trade-ins/new')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {t('actions.newTradeIn')}
        </button>
      </div>

      {/* Status Filter */}
      <div className="mb-6 flex gap-4 border-b border-gray-200 pb-2">
        <button
          onClick={() => setStatusFilter('all')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'all' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.all')} ({tradeIns.length})
        </button>
        <button
          onClick={() => setStatusFilter('evaluated')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'evaluated' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.evaluated')} ({tradeIns.filter(t => t.status === 'evaluated').length})
        </button>
        <button
          onClick={() => setStatusFilter('offer_made')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'offer_made' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.offerMade')} ({tradeIns.filter(t => t.status === 'offer_made').length})
        </button>
        <button
          onClick={() => setStatusFilter('accepted')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'accepted' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.accepted')} ({tradeIns.filter(t => t.status === 'accepted').length})
        </button>
        <button
          onClick={() => setStatusFilter('completed')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'completed' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.completed')} ({tradeIns.filter(t => t.status === 'completed').length})
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.tradeInNumber')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.customer')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.device')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.deviceType')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.condition')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.appraisal')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.offered')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.date')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tradeIns.map(tradeIn => (
              <tr
                key={tradeIn.id}
                onClick={() => navigate(`/trade-ins/${tradeIn.id}`)}
                className="cursor-pointer hover:bg-gray-50"
              >
                <td className="px-6 py-4 text-sm font-medium text-blue-600">{tradeIn.tradeInNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {tradeIn.customer ? `${tradeIn.customer.firstName} ${tradeIn.customer.lastName}` : t('form.walkIn')}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{tradeIn.deviceId}</td>
                <td className="px-6 py-4 text-sm text-gray-500 capitalize">{tradeIn.deviceType}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    tradeIn.condition === 'excellent' ? 'bg-green-100 text-green-800' :
                    tradeIn.condition === 'good' ? 'bg-blue-100 text-blue-800' :
                    tradeIn.condition === 'fair' ? 'bg-yellow-100 text-yellow-800' :
                    tradeIn.condition === 'poor' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {t(`conditions.${tradeIn.condition}`)}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  ${tradeIn.appraisalValue.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-blue-600">
                  ${tradeIn.offeredValue.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm">
                  <StatusBadge status={tradeIn.status} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(tradeIn.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
