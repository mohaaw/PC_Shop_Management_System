import { useState, useEffect } from 'react';
import { barcodeService } from '../../services/barcode.service';

export interface BarcodePrintModalProps {
  product: {
    id: string;
    name: string;
    sku: string;
    barcode?: string;
    price?: number;
  };
  onClose: () => void;
}

export function BarcodePrintModal({ product, onClose }: BarcodePrintModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [template, setTemplate] = useState<string>('');
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    loadTemplates();
    generatePreview();
  }, [product.id]);

  async function loadTemplates() {
    try {
      const response = await barcodeService.getTemplates();
      setTemplates(response.data || []);
      if (response.data && response.data.length > 0) {
        const defaultTemplate = response.data.find((t: any) => t.isDefault) || response.data[0];
        setTemplate(defaultTemplate.id);
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  }

  async function generatePreview() {
    try {
      const response = await barcodeService.generate(product.id, 1);
      setPreview(response.imageData ? `data:image/svg+xml;base64,${response.imageData}` : null);
    } catch (error) {
      console.error('Failed to generate preview:', error);
    }
  }

  async function handlePrint() {
    if (!template) return;

    setLoading(true);
    try {
      await barcodeService.print(product.id, quantity, template);
      alert(`Successfully printed ${quantity} barcode label(s)!`);
      onClose();
    } catch (error: any) {
      alert(`Failed to print: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Print Barcode Labels</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg p-1"
              aria-label="Close modal"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Product Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Product Information</h3>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-gray-500">Name</dt>
                <dd className="text-sm font-medium text-gray-900">{product.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">SKU</dt>
                <dd className="text-sm font-medium text-gray-900">{product.sku}</dd>
              </div>
              {product.barcode && (
                <div>
                  <dt className="text-xs text-gray-500">Barcode</dt>
                  <dd className="text-sm font-medium text-gray-900">{product.barcode}</dd>
                </div>
              )}
              {product.price && (
                <div>
                  <dt className="text-xs text-gray-500">Price</dt>
                  <dd className="text-sm font-medium text-gray-900">${product.price.toFixed(2)}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Barcode Preview */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Barcode Preview</h3>
            {preview ? (
              <div className="flex justify-center py-4">
                <img src={preview} alt="Barcode preview" className="max-w-full h-auto" />
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                Generating preview...
              </div>
            )}
          </div>

          {/* Print Options */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Label Template
              </label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} {t.isDefault ? '(Default)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                  aria-label="Decrease quantity"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  min="1"
                  max="1000"
                  className="w-20 text-center px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(1000, quantity + 1))}
                  className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                  aria-label="Increase quantity"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={loading || !template}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Printing...
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print Labels
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BarcodePrintModal;
