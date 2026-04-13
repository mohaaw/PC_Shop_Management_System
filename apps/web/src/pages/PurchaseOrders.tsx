import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppTranslation } from '../contexts/LocaleContext';
import { useAuth } from '../hooks/useAuth';
import { purchaseOrdersService, PurchaseOrder } from '../services/purchaseOrdersService';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import SearchFilter from '../components/common/SearchFilter';
import ExportButton from '../components/common/ExportButton';

export default function PurchaseOrders() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { t } = useAppTranslation('purchase-orders');
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    loadPurchaseOrders();
  }, [page, search, statusFilter]);

  async function loadPurchaseOrders() {
    try {
      setLoading(true);
      const response = await purchaseOrdersService.findAll({
        search,
        status: statusFilter || undefined,
        page,
        limit,
      });
      setPurchaseOrders(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error('Failed to load purchase orders:', error);
    } finally {
      setLoading(false);
    }
  }

  const getStatusBadgeType = (status: string): 'draft' | 'pending' | 'completed' | 'cancelled' | 'processing' => {
    switch (status) {
      case 'draft':
        return 'draft';
      case 'pending':
        return 'pending';
      case 'approved':
        return 'processing';
      case 'received':
        return 'completed';
      case 'cancelled':
        return 'cancelled';
      default:
        return 'draft';
    }
  };

  const columns = [
    { id: 'poNumber', label: t('table.poNumber'), sortable: true },
    {
      id: 'supplier',
      label: t('table.supplier'),
      render: (row: PurchaseOrder) => row.supplier?.name || 'N/A'
    },
    {
      id: 'location',
      label: t('table.location'),
      render: (row: PurchaseOrder) => row.location?.name || 'N/A'
    },
    {
      id: 'status',
      label: t('table.status'),
      render: (row: PurchaseOrder) => (
        <StatusBadge status={getStatusBadgeType(row.status)} />
      ),
    },
    {
      id: 'orderDate',
      label: t('table.orderDate'),
      render: (row: PurchaseOrder) => new Date(row.orderDate).toLocaleDateString(),
    },
    {
      id: 'expectedDate',
      label: t('table.expectedDate'),
      render: (row: PurchaseOrder) => row.expectedDate ? new Date(row.expectedDate).toLocaleDateString() : 'N/A',
    },
    {
      id: 'totalAmount',
      label: t('table.totalAmount'),
      render: (row: PurchaseOrder) => `$${row.totalAmount.toFixed(2)}`,
    },
  ];

  const canCreatePO = currentUser?.role === 'admin' || currentUser?.role === 'manager' || currentUser?.role === 'purchasing';

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <ExportButton data={purchaseOrders} filename="purchase-orders" />
          {canCreatePO && (
            <button
              onClick={() => navigate('/purchase-orders/new')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {t('actions.createPO')}
            </button>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-500">{t('stats.totalPOs')}</div>
          <div className="text-2xl font-bold text-gray-900">{total}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-500">{t('stats.pendingApproval')}</div>
          <div className="text-2xl font-bold text-yellow-600">
            {purchaseOrders.filter(po => po.status === 'pending').length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-500">{t('stats.approved')}</div>
          <div className="text-2xl font-bold text-blue-600">
            {purchaseOrders.filter(po => po.status === 'approved').length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-sm text-gray-500">{t('stats.received')}</div>
          <div className="text-2xl font-bold text-green-600">
            {purchaseOrders.filter(po => po.status === 'received').length}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex gap-4">
        <div className="flex-1">
          <SearchFilter
            value={search}
            onChange={setSearch}
            placeholder={t('filters.searchPlaceholder')}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">{t('filters.allStatuses')}</option>
          <option value="draft">{t('statuses.draft')}</option>
          <option value="pending">{t('statuses.pending')}</option>
          <option value="approved">{t('statuses.approved')}</option>
          <option value="received">{t('statuses.received')}</option>
          <option value="cancelled">{t('statuses.cancelled')}</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={purchaseOrders}
        loading={loading}
        page={page}
        total={total}
        limit={limit}
        onPageChange={setPage}
        onRowClick={(po) => navigate(`/purchase-orders/${po.id}`)}
      />
    </div>
  );
}
