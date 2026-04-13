import React, { useState, useEffect } from 'react';
import { useAppTranslation } from '../contexts/LocaleContext';
import { expensesService } from '../services/expenses.service';
import StatusBadge from '../components/common/StatusBadge';
import DateRangePicker from '../components/common/DateRangePicker';

interface Expense {
  id: string;
  expenseNumber: string;
  category: { name: string; code: string };
  vendor?: string;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  expenseDate: string;
  status: string;
  description: string;
}

export default function Expenses() {
  const { t } = useAppTranslation('expenses');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadExpenses();
  }, [dateRange, categoryFilter, statusFilter]);

  async function loadExpenses() {
    try {
      setLoading(true);
      const response = await expensesService.findAll({
        startDate: dateRange.startDate || undefined,
        endDate: dateRange.endDate || undefined,
        categoryId: categoryFilter === 'all' ? undefined : categoryFilter,
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setExpenses(response.data);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    } finally {
      setLoading(false);
    }
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + e.totalAmount, 0);

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <button
          onClick={() => window.location.href = '/expenses/new'}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {t('actions.addExpense')}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.totalExpenses')}</div>
          <div className="text-2xl font-bold text-gray-900">${totalExpenses.toFixed(2)}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.pendingApproval')}</div>
          <div className="text-2xl font-bold text-yellow-600">
            {expenses.filter(e => e.status === 'pending').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.approved')}</div>
          <div className="text-2xl font-bold text-green-600">
            {expenses.filter(e => e.status === 'approved').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-500">{t('stats.paid')}</div>
          <div className="text-2xl font-bold text-blue-600">
            {expenses.filter(e => e.status === 'paid').length}
          </div>
        </div>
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
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t('filters.allCategories')}</option>
            <option value="rent">{t('categories.rent')}</option>
            <option value="utilities">{t('categories.utilities')}</option>
            <option value="salaries">{t('categories.salaries')}</option>
            <option value="supplies">{t('categories.supplies')}</option>
            <option value="marketing">{t('categories.marketing')}</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t('filters.allStatus')}</option>
            <option value="draft">{t('statuses.draft')}</option>
            <option value="pending">{t('statuses.pending')}</option>
            <option value="approved">{t('statuses.approved')}</option>
            <option value="paid">{t('statuses.paid')}</option>
            <option value="rejected">{t('statuses.rejected')}</option>
          </select>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.expenseNumber')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.date')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.category')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.vendor')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.description')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.amount')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.status')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {expenses.map(expense => (
              <tr
                key={expense.id}
                onClick={() => window.location.href = `/expenses/${expense.id}`}
                className="cursor-pointer hover:bg-gray-50"
              >
                <td className="px-6 py-4 text-sm font-medium text-blue-600">{expense.expenseNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(expense.expenseDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{expense.category.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{expense.vendor || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{expense.description}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  ${expense.totalAmount.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm">
                  <StatusBadge status={expense.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
