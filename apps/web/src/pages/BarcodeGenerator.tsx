import { useState } from 'react';
import { barcodeService } from '../services/barcode.service';
import { BarcodePrintModal } from '../components/modals/BarcodePrintModal';
import { useAppTranslation } from '../contexts/LocaleContext';

export default function BarcodeGenerator() {
  const { t } = useAppTranslation('barcode-generator');
  const [searchType, setSearchType] = useState<'sku' | 'barcode' | 'product'>('sku');
  const [searchValue, setSearchValue] = useState('');
  const [product, setProduct] = useState<any>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSearch() {
    if (!searchValue) return;

    setLoading(true);
    try {
      const response = await barcodeService.lookup(searchType, searchValue);
      setProduct(response);
      generatePreview(response.id);
    } catch (error) {
      console.error('Product not found:', error);
      setProduct(null);
      setPreview(null);
    } finally {
      setLoading(false);
    }
  }

  async function generatePreview(productId: string) {
    try {
      const response = await barcodeService.getPreview(productId);
      // imageData is base64 encoded, need to add data URI prefix for PNG
      setPreview(response.imageData ? `data:image/png;base64,${response.imageData}` : null);
    } catch (error) {
      console.error('Failed to generate preview:', error);
    }
  }

  async function handlePrint() {
    setShowPrintModal(true);
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-gray-500 mt-1">{t('subtitle')}</p>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex gap-4 mb-4">
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="sku">{t('generate.selectProduct')}</option>
            <option value="barcode">{t('generate.selectProduct')}</option>
            <option value="product">{t('generate.selectProduct')}</option>
          </select>
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder={t('generate.selectProduct')}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? t('generate.preview') : t('generate.generate')}
          </button>
        </div>
      </div>

      {/* Product Details & Preview */}
      {product && (
        <div className="grid grid-cols-2 gap-6">
          {/* Product Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('generate.product')}</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-gray-500">{t('form.name')}</dt>
                <dd className="text-gray-900">{product.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">SKU</dt>
                <dd className="text-gray-900">{product.sku}</dd>
              </div>
              {product.barcode && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">{t('generate.barcodeType')}</dt>
                  <dd className="text-gray-900">{product.barcode}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-medium text-gray-500">{t('generate.includePrice')}</dt>
                <dd className="text-gray-900">${product.price?.toFixed(2)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">{t('history.quantity')}</dt>
                <dd className="text-gray-900">{product.stock || 0} units</dd>
              </div>
            </dl>
          </div>

          {/* Barcode Preview */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('generate.preview')}</h2>
            {preview ? (
              <div className="flex flex-col items-center">
                <img src={preview} alt="Barcode" className="max-w-full h-auto mb-4" />
                <p className="text-sm text-gray-500">{product.barcode || product.sku}</p>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                {t('generate.preview')}...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {product && (
        <div className="mt-6 flex gap-4">
          <button
            onClick={handlePrint}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            {t('print.print')}
          </button>
          <button
            onClick={() => { setProduct(null); setSearchValue(''); setPreview(null); }}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {t('form.cancel')}
          </button>
        </div>
      )}

      {/* Print Modal */}
      {showPrintModal && (
        <BarcodePrintModal
          product={product}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
}
