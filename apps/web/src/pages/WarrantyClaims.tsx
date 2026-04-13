import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppTranslation } from '../contexts/LocaleContext';
import { warrantyService, WarrantyClaim, RMARequest, WarrantyDashboard, RMADashboard } from '../services/warranty.service';
import StatusBadge from '../components/common/StatusBadge';

type TabType = 'warranty' | 'rma';

export default function WarrantyClaims() {
  const navigate = useNavigate();
  const { t } = useAppTranslation('warranty-claims');
  const [activeTab, setActiveTab] = useState<TabType>('warranty');
  
  // Warranty state
  const [warrantyClaims, setWarrantyClaims] = useState<WarrantyClaim[]>([]);
  const [warrantyDashboard, setWarrantyDashboard] = useState<WarrantyDashboard | null>(null);
  const [warrantyLoading, setWarrantyLoading] = useState(true);
  const [warrantySearch, setWarrantySearch] = useState('');
  const [warrantyStatusFilter, setWarrantyStatusFilter] = useState('all');
  const [showFraudulentOnly, setShowFraudulentOnly] = useState(false);

  // RMA state
  const [rmaRequests, setRmaRequests] = useState<RMARequest[]>([]);
  const [rmaDashboard, setRmaDashboard] = useState<RMADashboard | null>(null);
  const [rmaLoading, setRmaLoading] = useState(true);
  const [rmaSearch, setRmaSearch] = useState('');
  const [rmaStatusFilter, setRmaStatusFilter] = useState('all');
  const [rmaTypeFilter, setRmaTypeFilter] = useState('all');

  useEffect(() => {
    if (activeTab === 'warranty') {
      loadWarrantyDashboard();
      loadWarrantyClaims();
    } else {
      loadRmaDashboard();
      loadRmaRequests();
    }
  }, [activeTab, warrantyStatusFilter, rmaStatusFilter, rmaTypeFilter, showFraudulentOnly]);

  async function loadWarrantyDashboard() {
    try {
      const data = await warrantyService.getWarrantyDashboard();
      setWarrantyDashboard(data);
    } catch (error) {
      console.error('Failed to load warranty dashboard:', error);
    }
  }

  async function loadWarrantyClaims() {
    try {
      setWarrantyLoading(true);
      const query: any = {
        status: warrantyStatusFilter === 'all' ? undefined : warrantyStatusFilter,
        search: warrantySearch || undefined,
        isFraudulent: showFraudulentOnly ? true : undefined,
      };
      const response = await warrantyService.findAllWarrantyClaims(query);
      setWarrantyClaims(response.data || []);
    } catch (error) {
      console.error('Failed to load warranty claims:', error);
    } finally {
      setWarrantyLoading(false);
    }
  }

  async function loadRmaDashboard() {
    try {
      const data = await warrantyService.getRMADashboard();
      setRmaDashboard(data);
    } catch (error) {
      console.error('Failed to load RMA dashboard:', error);
    }
  }

  async function loadRmaRequests() {
    try {
      setRmaLoading(true);
      const query: any = {
        status: rmaStatusFilter === 'all' ? undefined : rmaStatusFilter,
        type: rmaTypeFilter === 'all' ? undefined : rmaTypeFilter,
        search: rmaSearch || undefined,
      };
      const response = await warrantyService.findAllRMARequests(query);
      setRmaRequests(response.data || []);
    } catch (error) {
      console.error('Failed to load RMA requests:', error);
    } finally {
      setRmaLoading(false);
    }
  }

  async function handleWarrantyStatusChange(claimId: string, newStatus: string) {
    try {
      await warrantyService.updateWarrantyStatus(claimId, {
        status: newStatus,
        notes: `Status changed to ${newStatus}`,
        customerNotified: true,
      });
      await loadWarrantyClaims();
      await loadWarrantyDashboard();
    } catch (error) {
      console.error('Failed to update status:', error);
      alert(t('messages.failedToUpdateStatus'));
    }
  }

  async function handleRmaStatusChange(rmaId: string, newStatus: string) {
    try {
      await warrantyService.updateRMAStatus(rmaId, {
        status: newStatus,
        notes: `Status changed to ${newStatus}`,
        customerNotified: true,
      });
      await loadRmaRequests();
      await loadRmaDashboard();
    } catch (error) {
      console.error('Failed to update status:', error);
      alert(t('messages.failedToUpdateStatus'));
    }
  }

  const warrantyStatusColors: Record<string, string> = {
    open: 'blue',
    under_review: 'yellow',
    approved: 'green',
    rejected: 'red',
    in_progress: 'orange',
    resolved: 'teal',
    closed: 'gray',
    cancelled: 'gray',
  };

  const rmaStatusColors: Record<string, string> = {
    requested: 'blue',
    pending_review: 'yellow',
    approved: 'green',
    rejected: 'red',
    received: 'indigo',
    inspecting: 'orange',
    processed: 'teal',
    completed: 'green',
    cancelled: 'gray',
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
            onClick={() => navigate('/warranty/check')}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {t('warranty.actions.checkStatus')}
          </button>
          {activeTab === 'warranty' ? (
            <button
              onClick={() => navigate('/warranty/new')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {t('warranty.actions.newClaim')}
            </button>
          ) : (
            <button
              onClick={() => navigate('/rma/new')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {t('rma.actions.newRMA')}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('warranty')}
            className={`pb-2 px-1 border-b-2 transition-colors ${
              activeTab === 'warranty'
                ? 'border-blue-600 text-blue-600 font-medium'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t('tabs.warranty')}
          </button>
          <button
            onClick={() => setActiveTab('rma')}
            className={`pb-2 px-1 border-b-2 transition-colors ${
              activeTab === 'rma'
                ? 'border-blue-600 text-blue-600 font-medium'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t('tabs.rma')}
          </button>
        </div>
      </div>

      {/* Warranty Tab Content */}
      {activeTab === 'warranty' && (
        <>
          {/* Dashboard Stats */}
          {warrantyDashboard && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-6">
              <StatCard label={t('warranty.stats.total')} value={warrantyDashboard.total} color="blue" />
              <StatCard label={t('warranty.stats.open')} value={warrantyDashboard.open} color="blue" />
              <StatCard label={t('warranty.stats.underReview')} value={warrantyDashboard.underReview} color="yellow" />
              <StatCard label={t('warranty.stats.approved')} value={warrantyDashboard.approved} color="green" />
              <StatCard label={t('warranty.stats.inProgress')} value={warrantyDashboard.inProgress} color="orange" />
              <StatCard label={t('warranty.stats.resolved')} value={warrantyDashboard.resolved} color="teal" />
              <StatCard label={t('warranty.stats.fraudulent')} value={warrantyDashboard.fraudulent} color="red" />
              <StatCard
                label={t('warranty.stats.refundsThisMonth')}
                value={warrantyDashboard.refundsThisMonth}
                color="indigo"
                prefix="$"
              />
            </div>
          )}

          {/* Filters */}
          <div className="mb-6 flex gap-4 items-center">
            <div className="flex-1">
              <input
                type="text"
                placeholder={t('warranty.filters.searchPlaceholder')}
                value={warrantySearch}
                onChange={(e) => setWarrantySearch(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={warrantyStatusFilter}
              onChange={(e) => setWarrantyStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t('warranty.filters.allStatus')}</option>
              <option value="open">{t('warranty.statuses.open')}</option>
              <option value="under_review">{t('warranty.statuses.under_review')}</option>
              <option value="approved">{t('warranty.statuses.approved')}</option>
              <option value="rejected">{t('warranty.statuses.rejected')}</option>
              <option value="in_progress">{t('warranty.statuses.in_progress')}</option>
              <option value="resolved">{t('warranty.statuses.resolved')}</option>
              <option value="closed">{t('warranty.statuses.closed')}</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={showFraudulentOnly}
                onChange={(e) => setShowFraudulentOnly(e.target.checked)}
                className="rounded border-gray-300 text-red-600 focus:ring-red-500"
              />
              {t('warranty.filters.fraudulentOnly')}
            </label>
          </div>

          {/* Claims Table */}
          {warrantyLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.claimNumber')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.customer')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.product')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.issue')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.type')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.status')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.fraud')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.claimDate')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('warranty.table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {warrantyClaims.map(claim => (
                    <tr
                      key={claim.id}
                      onClick={() => navigate(`/warranty/${claim.id}`)}
                      className={`cursor-pointer hover:bg-gray-50 ${claim.isFraudulent ? 'bg-red-50' : ''}`}
                    >
                      <td className="px-6 py-4 text-sm font-medium text-blue-600">{claim.claimNumber}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {claim.customer?.firstName} {claim.customer?.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{claim.product?.name || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{claim.issue}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                          {claim.claimType.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <StatusBadge status={claim.status} />
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {claim.isFraudulent ? (
                          <span className="text-red-600 font-medium">⚠ Flagged</span>
                        ) : claim.fraudScore > 50 ? (
                          <span className="text-orange-600">Score: {claim.fraudScore}</span>
                        ) : (
                          <span className="text-green-600">✓ Clear</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(claim.claimDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const nextStatus = getNextWarrantyStatus(claim.status);
                            if (nextStatus) {
                              handleWarrantyStatusChange(claim.id, nextStatus);
                            }
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {t('warranty.actions.advance')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* RMA Tab Content */}
      {activeTab === 'rma' && (
        <>
          {/* Dashboard Stats */}
          {rmaDashboard && (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
              <StatCard label={t('rma.stats.total')} value={rmaDashboard.total} color="blue" />
              <StatCard label={t('rma.stats.requested')} value={rmaDashboard.requested} color="blue" />
              <StatCard label={t('rma.stats.pendingReview')} value={rmaDashboard.pendingReview} color="yellow" />
              <StatCard label={t('rma.stats.approved')} value={rmaDashboard.approved} color="green" />
              <StatCard label={t('rma.stats.received')} value={rmaDashboard.received} color="indigo" />
              <StatCard label={t('rma.stats.processed')} value={rmaDashboard.processed} color="teal" />
              <StatCard
                label={t('rma.stats.refundsThisMonth')}
                value={rmaDashboard.refundsThisMonth}
                color="green"
                prefix="$"
              />
            </div>
          )}

          {/* Filters */}
          <div className="mb-6 flex gap-4 items-center">
            <div className="flex-1">
              <input
                type="text"
                placeholder={t('rma.filters.searchPlaceholder')}
                value={rmaSearch}
                onChange={(e) => setRmaSearch(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={rmaStatusFilter}
              onChange={(e) => setRmaStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t('rma.filters.allStatus')}</option>
              <option value="requested">{t('rma.statuses.requested')}</option>
              <option value="pending_review">{t('rma.statuses.pending_review')}</option>
              <option value="approved">{t('rma.statuses.approved')}</option>
              <option value="rejected">{t('rma.statuses.rejected')}</option>
              <option value="received">{t('rma.statuses.received')}</option>
              <option value="inspecting">{t('rma.statuses.inspecting')}</option>
              <option value="processed">{t('rma.statuses.processed')}</option>
              <option value="completed">{t('rma.statuses.completed')}</option>
            </select>
            <select
              value={rmaTypeFilter}
              onChange={(e) => setRmaTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">{t('rma.filters.allType')}</option>
              <option value="warranty">{t('rma.types.warranty')}</option>
              <option value="non_warranty">{t('rma.types.non_warranty')}</option>
              <option value="doa">{t('rma.types.doa')}</option>
              <option value="exchange">{t('rma.types.exchange')}</option>
            </select>
          </div>

          {/* RMA Table */}
          {rmaLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rma.table.rmaNumber')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rma.table.customer')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rma.table.type')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rma.table.reason')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rma.table.status')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rma.table.refund')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rma.table.requestDate')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rma.table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {rmaRequests.map(rma => (
                    <tr
                      key={rma.id}
                      onClick={() => navigate(`/rma/${rma.id}`)}
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-blue-600">{rma.rmaNumber}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {rma.customer?.firstName} {rma.customer?.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          rma.type === 'warranty' ? 'bg-green-100 text-green-800' :
                          rma.type === 'doa' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {rma.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{rma.reason}</td>
                      <td className="px-6 py-4 text-sm">
                        <StatusBadge status={rma.status} />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {rma.refundAmount ? `$${Number(rma.refundAmount).toFixed(2)}` : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(rma.requestedDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const nextStatus = getNextRmaStatus(rma.status);
                            if (nextStatus) {
                              handleRmaStatusChange(rma.id, nextStatus);
                            }
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          {t('rma.actions.advance')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Stat Card Component
function StatCard({ label, value, color, prefix = '' }: { label: string; value: number; color: string; prefix?: string }) {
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
      <div className="text-2xl font-bold">{prefix}{typeof value === 'number' ? value.toLocaleString() : value}</div>
      <div className="text-xs font-medium mt-1">{label}</div>
    </div>
  );
}

// Helper functions for status workflow
function getNextWarrantyStatus(status: string): string | null {
  const workflow: Record<string, string> = {
    open: 'under_review',
    under_review: 'approved',
    approved: 'in_progress',
    in_progress: 'resolved',
    resolved: 'closed',
  };
  return workflow[status] || null;
}

function getNextRmaStatus(status: string): string | null {
  const workflow: Record<string, string> = {
    requested: 'pending_review',
    pending_review: 'approved',
    approved: 'received',
    received: 'inspecting',
    inspecting: 'processed',
    processed: 'completed',
  };
  return workflow[status] || null;
}
