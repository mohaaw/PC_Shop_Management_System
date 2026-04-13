import React, { useState, useEffect } from 'react';
import { taxManagementService } from '../services/taxManagement.service';
import DateRangePicker from '../components/common/DateRangePicker';
import { useAppTranslation } from '../contexts/LocaleContext';

interface TaxReport {
  reportNumber: string;
  period: string;
  periodStart: string;
  periodEnd: string;
  totalSales: number;
  taxableSales: number;
  nonTaxableSales: number;
  taxCollected: number;
  exemptSales: number;
  status: string;
}

export default function TaxReports() {
  const { t } = useAppTranslation('tax-reports');
  const [taxRates, setTaxRates] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [showAddRate, setShowAddRate] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [rates, reportsData] = await Promise.all([
        taxManagementService.getTaxRates(),
        taxManagementService.getTaxReports(),
      ]);
      setTaxRates(rates as any);
      setReports(reportsData as any);
    } catch (error) {
      console.error('Failed to load tax data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function generateReport() {
    try {
      await taxManagementService.generateReportData(dateRange.startDate, dateRange.endDate);
      await loadData();
    } catch (error) {
      console.error('Failed to generate report:', error);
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
          onClick={() => setShowAddRate(!showAddRate)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {t('rates.addRate')}
        </button>
      </div>

      {/* Tax Rates */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('tabs.rates')}</h2>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rates.name')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rates.code')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rates.rate')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rates.type')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rates.appliesTo')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('rates.status')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {taxRates.map(rate => (
              <tr key={rate.id}>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{rate.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{rate.code}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{rate.rate}%</td>
                <td className="px-6 py-4 text-sm text-gray-500 capitalize">{rate.type}</td>
                <td className="px-6 py-4 text-sm text-gray-500 capitalize">{rate.applicableTo}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${rate.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {rate.isActive ? t('rates.active') : t('rates.inactive')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tax Reports */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('tabs.reports')}</h2>

        <div className="flex gap-4 mb-4">
          <DateRangePicker
            value={dateRange}
            onChange={(range) => range && setDateRange({ startDate: range.startDate ? new Date(range.startDate).toISOString().split("T")[0] : "", endDate: range.endDate ? new Date(range.endDate).toISOString().split("T")[0] : "" })}
            label={t('reports.reportPeriod')}
          />
          <button
            onClick={generateReport}
            disabled={!dateRange.startDate || !dateRange.endDate}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {t('reports.generate')}
          </button>
        </div>

        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('reports.reportNumber')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('reports.period')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('reports.totalSales')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('reports.taxable')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('reports.taxCollected')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('reports.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('reports.view')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {reports.map(report => (
              <tr key={report.reportNumber}>
                <td className="px-6 py-4 text-sm font-medium text-blue-600">{report.reportNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(report.periodStart).toLocaleDateString()} - {new Date(report.periodEnd).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">${report.totalSales.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm text-gray-500">${report.taxableSales.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm font-medium text-green-600">${report.taxCollected.toFixed(2)}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${report.status === 'filed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {report.status === 'filed' ? t('reports.filed') : t('reports.pending')}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button className="text-blue-600 hover:text-blue-800">{t('reports.view')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
