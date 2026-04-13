import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { financialReportsService } from '../services/financialReports.service';
import DateRangePicker from '../components/common/DateRangePicker';
import { useAppTranslation } from '../contexts/LocaleContext';

export default function FinancialStatements() {
  const { t } = useAppTranslation('financial-statements');
  const navigate = useNavigate();
  const [reportType, setReportType] = useState<'profit-loss' | 'balance-sheet' | 'cash-flow'>('profit-loss');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function generateReport() {
    try {
      setLoading(true);
      const response = await financialReportsService.generateProfitLossReport({
        periodStart: dateRange.startDate,
        periodEnd: dateRange.endDate,
        generatedBy: 'current-user', // This should come from auth context
      });
      setReport(response);
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setLoading(false);
    }
  }

  async function exportReport(format: 'pdf' | 'excel') {
    try {
      // For now, we'll just use the getProfitLossReports endpoint and download
      const response = await financialReportsService.getProfitLossReports({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });
      // In a real implementation, this would return a download URL
      console.log('Export format:', format, response);
      alert(`Export to ${format.toUpperCase()} would be implemented here`);
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-gray-500 mt-1">{t('subtitle')}</p>
      </div>

      {/* Report Type Selection */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setReportType('profit-loss')}
            className={`px-6 py-3 rounded-lg transition-colors ${reportType === 'profit-loss' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            {t('types.profitLoss')}
          </button>
          <button
            onClick={() => setReportType('balance-sheet')}
            className={`px-6 py-3 rounded-lg transition-colors ${reportType === 'balance-sheet' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            {t('types.balanceSheet')}
          </button>
          <button
            onClick={() => setReportType('cash-flow')}
            className={`px-6 py-3 rounded-lg transition-colors ${reportType === 'cash-flow' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            {t('types.cashFlow')}
          </button>
        </div>

        <div className="flex gap-4 items-end">
          <DateRangePicker
            value={dateRange}
            onChange={(r) => r && setDateRange({
              startDate: typeof r?.startDate === 'string' ? r.startDate : r?.startDate ? new Date(r.startDate).toISOString().split('T')[0] : "",
              endDate: typeof r?.endDate === 'string' ? r.endDate : r?.endDate ? new Date(r.endDate).toISOString().split('T')[0] : ""
            })}
            label={t('filters.reportPeriod')}
          />
          <button
            onClick={generateReport}
            disabled={loading || !dateRange.startDate || !dateRange.endDate}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? t('messages.generating') : t('filters.generate')}
          </button>
        </div>
      </div>

      {/* Report Display */}
      {report && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {reportType === 'profit-loss' ? t('types.profitLoss') : reportType === 'balance-sheet' ? t('types.balanceSheet') : t('types.cashFlow')}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => exportReport('pdf')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t('actions.exportPDF')}
              </button>
              <button
                onClick={() => exportReport('excel')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t('actions.exportExcel')}
              </button>
            </div>
          </div>

          {reportType === 'profit-loss' && (
            <div className="space-y-4">
              {/* Revenue Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-3">{t('profitLoss.revenue')}</h3>
                <div className="grid grid-cols-2 gap-4 pl-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('profitLoss.productSales')}</span>
                    <span className="font-medium">${report.productRevenue?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('profitLoss.serviceRevenue')}</span>
                    <span className="font-medium">${report.serviceRevenue?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-t pt-2">
                    <span className="text-gray-900">{t('profitLoss.totalRevenue')}</span>
                    <span className="text-gray-900">${report.totalRevenue?.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* COGS Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-3">{t('profitLoss.costOfGoodsSold')}</h3>
                <div className="grid grid-cols-2 gap-4 pl-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('profitLoss.openingInventory')}</span>
                    <span className="font-medium">${report.openingInventory?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('profitLoss.purchases')}</span>
                    <span className="font-medium">${report.purchases?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('profitLoss.closingInventory')}</span>
                    <span className="font-medium">${report.closingInventory?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-t pt-2">
                    <span className="text-gray-900">{t('profitLoss.totalCOGS')}</span>
                    <span className="text-gray-900">${report.costOfGoodsSold?.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Gross Profit */}
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex justify-between text-lg font-semibold">
                  <span className="text-green-900">{t('profitLoss.grossProfit')}</span>
                  <span className="text-green-900">${report.grossProfit?.toFixed(2)}</span>
                </div>
                <div className="text-sm text-green-700 mt-1">
                  {t('profitLoss.grossMargin')}: {report.grossMargin?.toFixed(2)}%
                </div>
              </div>

              {/* Operating Expenses */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-3">{t('profitLoss.operatingExpenses')}</h3>
                <div className="pl-4 space-y-2">
                  {Object.entries(report.operatingExpenses || {}).map(([category, amount]: any) => (
                    <div key={category} className="flex justify-between">
                      <span className="text-gray-600 capitalize">{category.replace('_', ' ')}</span>
                      <span className="font-medium">${amount.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-semibold border-t pt-2">
                    <span className="text-gray-900">{t('profitLoss.totalOperatingExpenses')}</span>
                    <span className="text-gray-900">${report.totalOperatingExpenses?.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Net Profit */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex justify-between text-xl font-bold">
                  <span className="text-blue-900">{t('profitLoss.netProfit')}</span>
                  <span className="text-blue-900">${report.netProfit?.toFixed(2)}</span>
                </div>
                <div className="text-sm text-blue-700 mt-1">
                  {t('profitLoss.netMargin')}: {report.netMargin?.toFixed(2)}%
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
