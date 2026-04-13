import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppTranslation } from '../contexts/LocaleContext';
import { suppliersService } from '../services/suppliers.service';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import SearchFilter from '../components/common/SearchFilter';
import ExportButton from '../components/common/ExportButton';

interface Supplier {
  id: string;
  name: string;
  code: string;
  contactName?: string;
  email?: string;
  phone?: string;
  city?: string;
  country?: string;
  isActive: boolean;
  totalPurchaseOrders: number;
  performanceScore?: number;
  createdAt: string;
}

export default function Suppliers() {
  const navigate = useNavigate();
  const { t } = useAppTranslation('suppliers');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    loadSuppliers();
  }, [page, search]);

  async function loadSuppliers() {
    try {
      setLoading(true);
      const response = await suppliersService.findAll({ search, page, limit });
      setSuppliers(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error('Failed to load suppliers:', error);
    } finally {
      setLoading(false);
    }
  }

  const columns: any[] = [
    { id: 'code', label: t('table.code'), sortable: true },
    { id: 'name', label: t('table.name'), sortable: true },
    { id: 'contactName', label: t('table.contact'), sortable: true },
    { id: 'email', label: t('table.email') },
    { id: 'phone', label: t('table.phone') },
    {
      id: 'isActive',
      label: t('table.status'),
      render: (value: boolean) => (
        <StatusBadge status={value ? 'active' : 'inactive'} />
      ),
    },
    { id: 'totalPurchaseOrders', label: t('table.totalPOs') },
    {
      id: 'performanceScore',
      label: t('table.performanceScore'),
      render: (value?: number) => (
        <span className={`font-semibold ${value && value >= 80 ? 'text-green-600' : value && value >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
          {value ? `${value}%` : 'N/A'}
        </span>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <ExportButton data={suppliers} filename="suppliers" />
          <button
            onClick={() => navigate('/suppliers/new')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t('actions.addSupplier')}
          </button>
        </div>
      </div>

      <div className="mb-4">
        <SearchFilter
          value={search}
          onChange={setSearch}
          placeholder={t('filters.searchPlaceholder')}
        />
      </div>

      <DataTable
        columns={columns}
        rows={suppliers}
        loading={loading}
        page={page}
        total={total}
        limit={limit}
        onPageChange={setPage}
        onRowClick={(supplier) => navigate(`/suppliers/${supplier.id}`)}
      />
    </div>
  );
}
