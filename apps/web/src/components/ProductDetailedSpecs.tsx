import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import productService, {
  DetailedProductSpecs,
  RamSlot,
  StorageSlot,
  CpuDetail,
  DisplayDetail,
  GpuDetail,
  ConnectivityDetail,
  BatteryDetail,
} from '../services/productService';

interface ProductDetailedSpecsProps {
  productId?: string;
  onClose?: () => void;
}

const ProductDetailedSpecs: React.FC<ProductDetailedSpecsProps> = ({ productId: propProductId, onClose }) => {
  const { id } = useParams<{ id: string }>();
  const productId = propProductId || id;
  
  const [specs, setSpecs] = useState<DetailedProductSpecs | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');

  useEffect(() => {
    if (productId) {
      loadSpecs();
    }
  }, [productId]);

  const loadSpecs = async () => {
    if (!productId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await productService.getDetailedSpecs(productId);
      setSpecs(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load specifications');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!specs) {
    return null;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'ram', label: `RAM (${specs.totalRam}GB)` },
    { id: 'storage', label: `Storage (${specs.totalStorage >= 1000 ? `${specs.totalStorage / 1000}TB` : `${specs.totalStorage}GB`})` },
    { id: 'cpu', label: specs.cpu ? 'CPU' : 'CPU (Not set)' },
    { id: 'gpu', label: specs.gpu ? 'GPU' : 'GPU (Not set)' },
    { id: 'display', label: specs.display ? 'Display' : 'Display (Not set)' },
    { id: 'connectivity', label: 'Connectivity' },
    { id: 'battery', label: specs.battery ? 'Battery' : 'Battery (Not set)' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Detailed Specifications</h2>
          <p className="text-sm text-gray-500">{specs.productName} ({specs.sku})</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex -mb-px overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Basic Specifications</h3>
              {specs.basicSpecs.length > 0 ? (
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {specs.basicSpecs.map((spec) => (
                    <div key={spec.id || spec.key} className="bg-gray-50 rounded-lg p-3">
                      <dt className="text-sm font-medium text-gray-500">{spec.key}</dt>
                      <dd className="mt-1 text-sm text-gray-900">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm text-gray-500">No basic specifications</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">RAM Summary</h4>
                <p className="text-2xl font-bold text-blue-600">{specs.totalRam}GB</p>
                <p className="text-sm text-blue-700">{specs.ramSlots.length} slot(s) populated</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-green-900 mb-2">Storage Summary</h4>
                <p className="text-2xl font-bold text-green-600">
                  {specs.totalStorage >= 1000 ? `${(specs.totalStorage / 1000).toFixed(1)}TB` : `${specs.totalStorage}GB`}
                </p>
                <p className="text-sm text-green-700">{specs.storageSlots.length} slot(s) populated</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ram' && (
          <RamSlotManager productId={productId!} ramSlots={specs.ramSlots} onUpdate={loadSpecs} />
        )}

        {activeTab === 'storage' && (
          <StorageSlotManager productId={productId!} storageSlots={specs.storageSlots} onUpdate={loadSpecs} />
        )}

        {activeTab === 'cpu' && (
          <CpuDetailForm productId={productId!} cpu={specs.cpu} onUpdate={loadSpecs} />
        )}

        {activeTab === 'gpu' && (
          <GpuDetailForm productId={productId!} gpu={specs.gpu} onUpdate={loadSpecs} />
        )}

        {activeTab === 'display' && (
          <DisplayDetailForm productId={productId!} display={specs.display} onUpdate={loadSpecs} />
        )}

        {activeTab === 'connectivity' && (
          <ConnectivityForm productId={productId!} connectivity={specs.connectivity} onUpdate={loadSpecs} />
        )}

        {activeTab === 'battery' && (
          <BatteryForm productId={productId!} battery={specs.battery} onUpdate={loadSpecs} />
        )}
      </div>
    </div>
  );
};

// Sub-components for each section
const RamSlotManager: React.FC<{
  productId: string;
  ramSlots: RamSlot[];
  onUpdate: () => void;
}> = ({ productId, ramSlots, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    slotNumber: ramSlots.length + 1,
    capacity: 8,
    type: 'DDR4',
    speed: 3200,
    brand: '',
    model: '',
    isInstalled: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productService.addOrUpdateRamSlot(productId, formData as any);
      setIsAdding(false);
      onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save RAM slot');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-medium text-gray-900">RAM Slots</h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          {isAdding ? 'Cancel' : '+ Add RAM'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="mb-6 bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Slot Number</label>
              <input
                type="number"
                min="1"
                value={formData.slotNumber}
                onChange={(e) => setFormData({ ...formData, slotNumber: parseInt(e.target.value) })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Capacity (GB)</label>
              <input
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="DDR4">DDR4</option>
                <option value="DDR5">DDR5</option>
                <option value="DDR3">DDR3</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Speed (MHz)</label>
              <input
                type="number"
                value={formData.speed}
                onChange={(e) => setFormData({ ...formData, speed: parseInt(e.target.value) })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Brand</label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="e.g., Corsair"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Model</label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="e.g., Vengeance"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm font-medium"
          >
            Save RAM Slot
          </button>
        </form>
      )}

      {ramSlots.length === 0 ? (
        <p className="text-sm text-gray-500">No RAM slots configured</p>
      ) : (
        <div className="space-y-2">
          {ramSlots.map((slot) => (
            <div key={slot.id} className="bg-gray-50 rounded-lg p-3 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-900">Slot {slot.slotNumber}</p>
                <p className="text-sm text-gray-600">
                  {slot.capacity}GB {slot.type} {slot.speed ? `@ ${slot.speed}MHz` : ''}
                  {slot.brand && ` - ${slot.brand}`}
                  {slot.model && ` ${slot.model}`}
                </p>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${slot.isInstalled ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                {slot.isInstalled ? 'Installed' : 'Empty'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const StorageSlotManager: React.FC<{
  productId: string;
  storageSlots: StorageSlot[];
  onUpdate: () => void;
}> = ({ productId, storageSlots, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    slotNumber: storageSlots.length + 1,
    type: 'M.2 NVMe',
    capacity: 512,
    brand: '',
    model: '',
    speed: 3500,
    interface: 'PCIe 4.0',
    isInstalled: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productService.addOrUpdateStorageSlot(productId, formData as any);
      setIsAdding(false);
      onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save storage slot');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-medium text-gray-900">Storage Slots</h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          {isAdding ? 'Cancel' : '+ Add Storage'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="mb-6 bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Slot Number</label>
              <input
                type="number"
                min="1"
                value={formData.slotNumber}
                onChange={(e) => setFormData({ ...formData, slotNumber: parseInt(e.target.value) })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                <option value="M.2 NVMe">M.2 NVMe</option>
                <option value="SATA SSD">SATA SSD</option>
                <option value="HDD">HDD</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Capacity (GB)</label>
              <input
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Interface</label>
              <input
                type="text"
                value={formData.interface}
                onChange={(e) => setFormData({ ...formData, interface: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="e.g., PCIe 4.0"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">Brand</label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="e.g., Samsung"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Model</label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                placeholder="e.g., 980 PRO"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm font-medium"
          >
            Save Storage
          </button>
        </form>
      )}

      {storageSlots.length === 0 ? (
        <p className="text-sm text-gray-500">No storage slots configured</p>
      ) : (
        <div className="space-y-2">
          {storageSlots.map((slot) => (
            <div key={slot.id} className="bg-gray-50 rounded-lg p-3 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-900">Slot {slot.slotNumber}</p>
                <p className="text-sm text-gray-600">
                  {slot.capacity >= 1000 ? `${slot.capacity / 1000}TB` : `${slot.capacity}GB`} {slot.type}
                  {slot.brand && ` - ${slot.brand}`}
                  {slot.model && ` ${slot.model}`}
                </p>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${slot.isInstalled ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                {slot.isInstalled ? 'Installed' : 'Empty'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const CpuDetailForm: React.FC<{
  productId: string;
  cpu: CpuDetail | null;
  onUpdate: () => void;
}> = ({ productId, cpu, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(!cpu);
  const [formData, setFormData] = useState({
    brand: cpu?.brand || 'Intel',
    model: cpu?.model || '',
    generation: cpu?.generation || '',
    cores: cpu?.cores || 8,
    threads: cpu?.threads || 16,
    baseClock: cpu?.baseClock || 3.0,
    boostClock: cpu?.boostClock || 5.0,
    cache: cpu?.cache || 16,
    tdp: cpu?.tdp || 65,
    socket: cpu?.socket || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productService.addCpu(productId, formData as any);
      setIsEditing(false);
      onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save CPU details');
    }
  };

  if (!isEditing && cpu) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-medium text-gray-900">CPU Details</h3>
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="bg-gray-50 rounded-lg p-3">
            <dt className="text-sm font-medium text-gray-500">Model</dt>
            <dd className="mt-1 text-sm text-gray-900">{cpu.brand} {cpu.model}</dd>
          </div>
          {cpu.generation && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">Generation</dt>
              <dd className="mt-1 text-sm text-gray-900">{cpu.generation}</dd>
            </div>
          )}
          {cpu.cores && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">Cores/Threads</dt>
              <dd className="mt-1 text-sm text-gray-900">{cpu.cores}C / {cpu.threads}T</dd>
            </div>
          )}
          {cpu.baseClock && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">Clock Speed</dt>
              <dd className="mt-1 text-sm text-gray-900">{cpu.baseClock} GHz (Base) / {cpu.boostClock} GHz (Boost)</dd>
            </div>
          )}
        </dl>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-sm font-medium text-gray-900">{cpu ? 'Edit CPU' : 'Add CPU'}</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Brand</label>
          <select
            value={formData.brand}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="Intel">Intel</option>
            <option value="AMD">AMD</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Model</label>
          <input
            type="text"
            value={formData.model}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., Core i7-13700K"
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Cores</label>
          <input
            type="number"
            value={formData.cores}
            onChange={(e) => setFormData({ ...formData, cores: parseInt(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Threads</label>
          <input
            type="number"
            value={formData.threads}
            onChange={(e) => setFormData({ ...formData, threads: parseInt(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Base Clock (GHz)</label>
          <input
            type="number"
            step="0.1"
            value={formData.baseClock}
            onChange={(e) => setFormData({ ...formData, baseClock: parseFloat(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm font-medium"
      >
        Save CPU Details
      </button>
    </form>
  );
};

const DisplayDetailForm: React.FC<{
  productId: string;
  display: DisplayDetail | null;
  onUpdate: () => void;
}> = ({ productId, display, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(!display);
  const [formData, setFormData] = useState({
    size: display?.size || 15.6,
    resolution: display?.resolution || '1920x1080',
    type: display?.type || 'IPS',
    refreshRate: display?.refreshRate || 60,
    brightness: display?.brightness || 300,
    colorGamut: display?.colorGamut || '',
    touchScreen: display?.touchScreen || false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productService.addDisplay(productId, formData as any);
      setIsEditing(false);
      onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save display details');
    }
  };

  if (!isEditing && display) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-medium text-gray-900">Display Details</h3>
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="bg-gray-50 rounded-lg p-3">
            <dt className="text-sm font-medium text-gray-500">Size</dt>
            <dd className="mt-1 text-sm text-gray-900">{display.size}"</dd>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <dt className="text-sm font-medium text-gray-500">Resolution</dt>
            <dd className="mt-1 text-sm text-gray-900">{display.resolution}</dd>
          </div>
          {display.type && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">Panel Type</dt>
              <dd className="mt-1 text-sm text-gray-900">{display.type}</dd>
            </div>
          )}
          {display.refreshRate && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">Refresh Rate</dt>
              <dd className="mt-1 text-sm text-gray-900">{display.refreshRate}Hz</dd>
            </div>
          )}
        </dl>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-sm font-medium text-gray-900">{display ? 'Edit Display' : 'Add Display'}</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Size (inches)</label>
          <input
            type="number"
            step="0.1"
            value={formData.size}
            onChange={(e) => setFormData({ ...formData, size: parseFloat(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Resolution</label>
          <input
            type="text"
            value={formData.resolution}
            onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., 1920x1080"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Panel Type</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="IPS">IPS</option>
            <option value="OLED">OLED</option>
            <option value="TN">TN</option>
            <option value="VA">VA</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Refresh Rate (Hz)</label>
          <input
            type="number"
            value={formData.refreshRate}
            onChange={(e) => setFormData({ ...formData, refreshRate: parseInt(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm font-medium"
      >
        Save Display Details
      </button>
    </form>
  );
};

const GpuDetailForm: React.FC<{
  productId: string;
  gpu: GpuDetail | null;
  onUpdate: () => void;
}> = ({ productId, gpu, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(!gpu);
  const [formData, setFormData] = useState({
    brand: gpu?.brand || 'NVIDIA',
    model: gpu?.model || '',
    vram: gpu?.vram || 8,
    vramType: gpu?.vramType || 'GDDR6',
    tdp: gpu?.tdp || 150,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productService.addGpu(productId, formData as any);
      setIsEditing(false);
      onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save GPU details');
    }
  };

  if (!isEditing && gpu) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-medium text-gray-900">GPU Details</h3>
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="bg-gray-50 rounded-lg p-3">
            <dt className="text-sm font-medium text-gray-500">Model</dt>
            <dd className="mt-1 text-sm text-gray-900">{gpu.brand} {gpu.model}</dd>
          </div>
          {gpu.vram && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">VRAM</dt>
              <dd className="mt-1 text-sm text-gray-900">{gpu.vram}GB {gpu.vramType}</dd>
            </div>
          )}
        </dl>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-sm font-medium text-gray-900">{gpu ? 'Edit GPU' : 'Add GPU'}</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Brand</label>
          <select
            value={formData.brand}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="NVIDIA">NVIDIA</option>
            <option value="AMD">AMD</option>
            <option value="Intel">Intel</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Model</label>
          <input
            type="text"
            value={formData.model}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., RTX 4070"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">VRAM (GB)</label>
          <input
            type="number"
            value={formData.vram}
            onChange={(e) => setFormData({ ...formData, vram: parseInt(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">TDP (W)</label>
          <input
            type="number"
            value={formData.tdp}
            onChange={(e) => setFormData({ ...formData, tdp: parseInt(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm font-medium"
      >
        Save GPU Details
      </button>
    </form>
  );
};

const ConnectivityForm: React.FC<{
  productId: string;
  connectivity: ConnectivityDetail | null;
  onUpdate: () => void;
}> = ({ productId, connectivity, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(!connectivity);
  const [formData, setFormData] = useState({
    wifi: connectivity?.wifi || 'Wi-Fi 6',
    bluetooth: connectivity?.bluetooth || 'Bluetooth 5.2',
    ethernet: connectivity?.ethernet || '',
    usbPorts: connectivity?.usbPorts || '',
    hdmiPorts: connectivity?.hdmiPorts || 1,
    displayPorts: connectivity?.displayPorts || 0,
    audioJack: connectivity?.audioJack ?? true,
    sdCardSlot: connectivity?.sdCardSlot ?? false,
    thunderbolt: connectivity?.thunderbolt || 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productService.addConnectivity(productId, formData as any);
      setIsEditing(false);
      onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save connectivity details');
    }
  };

  if (!isEditing && connectivity) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-medium text-gray-900">Connectivity</h3>
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {connectivity.wifi && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">Wi-Fi</dt>
              <dd className="mt-1 text-sm text-gray-900">{connectivity.wifi}</dd>
            </div>
          )}
          {connectivity.bluetooth && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">Bluetooth</dt>
              <dd className="mt-1 text-sm text-gray-900">{connectivity.bluetooth}</dd>
            </div>
          )}
        </dl>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-sm font-medium text-gray-900">{connectivity ? 'Edit' : 'Add'} Connectivity</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Wi-Fi</label>
          <input
            type="text"
            value={formData.wifi}
            onChange={(e) => setFormData({ ...formData, wifi: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., Wi-Fi 6E"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Bluetooth</label>
          <input
            type="text"
            value={formData.bluetooth}
            onChange={(e) => setFormData({ ...formData, bluetooth: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            placeholder="e.g., Bluetooth 5.3"
          />
        </div>
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm font-medium"
      >
        Save Connectivity
      </button>
    </form>
  );
};

const BatteryForm: React.FC<{
  productId: string;
  battery: BatteryDetail | null;
  onUpdate: () => void;
}> = ({ productId, battery, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(!battery);
  const [formData, setFormData] = useState({
    capacity: battery?.capacity || 50,
    type: battery?.type || 'Li-Ion',
    cells: battery?.cells || 4,
    voltage: battery?.voltage || 11.4,
    removable: battery?.removable ?? false,
    fastCharging: battery?.fastCharging ?? false,
    chargingWatts: battery?.chargingWatts || 65,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productService.addBattery(productId, formData as any);
      setIsEditing(false);
      onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save battery details');
    }
  };

  if (!isEditing && battery) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-medium text-gray-900">Battery</h3>
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="bg-gray-50 rounded-lg p-3">
            <dt className="text-sm font-medium text-gray-500">Capacity</dt>
            <dd className="mt-1 text-sm text-gray-900">{battery.capacity}Wh</dd>
          </div>
          {battery.type && (
            <div className="bg-gray-50 rounded-lg p-3">
              <dt className="text-sm font-medium text-gray-500">Type</dt>
              <dd className="mt-1 text-sm text-gray-900">{battery.type}</dd>
            </div>
          )}
        </dl>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-sm font-medium text-gray-900">{battery ? 'Edit' : 'Add'} Battery</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Capacity (Wh)</label>
          <input
            type="number"
            value={formData.capacity}
            onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Type</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="Li-Ion">Li-Ion</option>
            <option value="Li-Po">Li-Po</option>
          </select>
        </div>
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm font-medium"
      >
        Save Battery
      </button>
    </form>
  );
};

export default ProductDetailedSpecs;
