import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppTranslation } from '../contexts/LocaleContext';
import { customerQuotesService } from '../services/customerQuotes.service';
import StatusBadge from '../components/common/StatusBadge';

interface Quote {
  id: string;
  quoteNumber: string;
  customer: { firstName: string; lastName: string };
  status: string;
  totalAmount: number;
  validUntil: string;
  createdAt: string;
}

export default function CustomerQuotes() {
  const navigate = useNavigate();
  const { t } = useAppTranslation('quotes');
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadQuotes();
  }, [statusFilter]);

  async function loadQuotes() {
    try {
      setLoading(true);
      const response = await customerQuotesService.findAll({
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setQuotes(response.data);
    } catch (error) {
      console.error('Failed to load quotes:', error);
    } finally {
      setLoading(false);
    }
  }

  async function sendQuote(quoteId: string) {
    try {
      await customerQuotesService.sendEmail(quoteId);
      alert(t('messages.quoteSent'));
    } catch (error) {
      console.error('Failed to send quote:', error);
    }
  }

  async function convertToSale(quoteId: string) {
    try {
      const sale = await customerQuotesService.convertToSale(quoteId);
      navigate(`/sales/${sale.id}`);
    } catch (error) {
      console.error('Failed to convert quote:', error);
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
          onClick={() => navigate('/quotes/new')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          {t('actions.newQuote')}
        </button>
      </div>

      {/* Status Filter */}
      <div className="mb-6 flex gap-4 border-b border-gray-200 pb-2">
        <button
          onClick={() => setStatusFilter('all')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'all' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.all')} ({quotes.length})
        </button>
        <button
          onClick={() => setStatusFilter('draft')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'draft' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.draft')} ({quotes.filter(q => q.status === 'draft').length})
        </button>
        <button
          onClick={() => setStatusFilter('sent')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'sent' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.sent')} ({quotes.filter(q => q.status === 'sent').length})
        </button>
        <button
          onClick={() => setStatusFilter('accepted')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'accepted' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.accepted')} ({quotes.filter(q => q.status === 'accepted').length})
        </button>
        <button
          onClick={() => setStatusFilter('expired')}
          className={`pb-2 px-1 border-b-2 transition-colors ${statusFilter === 'expired' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
        >
          {t('filters.expired')} ({quotes.filter(q => q.status === 'expired').length})
        </button>
      </div>

      {/* Quotes Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.quoteNumber')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.customer')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.amount')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.validUntil')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.created')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('table.actions')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {quotes.map(quote => (
              <tr key={quote.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-blue-600">{quote.quoteNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {quote.customer.firstName} {quote.customer.lastName}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  ${quote.totalAmount.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(quote.validUntil).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm">
                  <StatusBadge status={quote.status} />
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(quote.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/quotes/${quote.id}`)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {t('actions.view')}
                    </button>
                    {quote.status === 'draft' && (
                      <button
                        onClick={() => sendQuote(quote.id)}
                        className="text-green-600 hover:text-green-800"
                      >
                        {t('actions.send')}
                      </button>
                    )}
                    {quote.status === 'sent' && (
                      <button
                        onClick={() => convertToSale(quote.id)}
                        className="text-purple-600 hover:text-purple-800"
                      >
                        {t('actions.convert')}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
