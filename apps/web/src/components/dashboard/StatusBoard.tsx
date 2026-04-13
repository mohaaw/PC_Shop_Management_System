import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { serviceRepairsService, ServiceRequest } from '../../services/serviceRepairs.service';
import { warrantyService, WarrantyClaim, RMARequest } from '../../services/warranty.service';
import StatusBadge from '../common/StatusBadge';

export interface StatusBoardProps {
  type?: 'service' | 'warranty' | 'rma' | 'all';
  compact?: boolean;
}

interface Column {
  id: string;
  label: string;
  count: number;
  items: any[];
  color: string;
}

export default function StatusBoard({ type = 'all', compact = false }: StatusBoardProps) {
  const navigate = useNavigate();
  const [serviceColumns, setServiceColumns] = useState<Column[]>([]);
  const [warrantyColumns, setWarrantyColumns] = useState<Column[]>([]);
  const [rmaColumns, setRmaColumns] = useState<Column[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, [type]);

  async function loadAllData() {
    try {
      setLoading(true);
      
      if (type === 'service' || type === 'all') {
        const services = await serviceRepairsService.findAll({ limit: 100 });
        const serviceData = services.data || [];
        setServiceColumns([
          {
            id: 'open',
            label: 'Open',
            count: serviceData.filter((s: any) => s.status === 'open').length,
            items: serviceData.filter((s: any) => s.status === 'open'),
            color: 'blue',
          },
          {
            id: 'in_progress',
            label: 'In Progress',
            count: serviceData.filter((s: any) => s.status === 'in_progress').length,
            items: serviceData.filter((s: any) => s.status === 'in_progress'),
            color: 'yellow',
          },
          {
            id: 'waiting_parts',
            label: 'Waiting Parts',
            count: serviceData.filter((s: any) => s.status === 'waiting_parts').length,
            items: serviceData.filter((s: any) => s.status === 'waiting_parts'),
            color: 'orange',
          },
          {
            id: 'waiting_approval',
            label: 'Waiting Approval',
            count: serviceData.filter((s: any) => s.status === 'waiting_approval').length,
            items: serviceData.filter((s: any) => s.status === 'waiting_approval'),
            color: 'purple',
          },
          {
            id: 'completed',
            label: 'Completed',
            count: serviceData.filter((s: any) => s.status === 'completed').length,
            items: serviceData.filter((s: any) => s.status === 'completed'),
            color: 'green',
          },
          {
            id: 'ready_for_pickup',
            label: 'Ready for Pickup',
            count: serviceData.filter((s: any) => s.status === 'ready_for_pickup').length,
            items: serviceData.filter((s: any) => s.status === 'ready_for_pickup'),
            color: 'teal',
          },
        ]);
      }

      if (type === 'warranty' || type === 'all') {
        const claims = await warrantyService.findAllWarrantyClaims({ limit: 100 });
        const warrantyData = claims.data || [];
        setWarrantyColumns([
          {
            id: 'open',
            label: 'Open',
            count: warrantyData.filter((c: any) => c.status === 'open').length,
            items: warrantyData.filter((c: any) => c.status === 'open'),
            color: 'blue',
          },
          {
            id: 'under_review',
            label: 'Under Review',
            count: warrantyData.filter((c: any) => c.status === 'under_review').length,
            items: warrantyData.filter((c: any) => c.status === 'under_review'),
            color: 'yellow',
          },
          {
            id: 'approved',
            label: 'Approved',
            count: warrantyData.filter((c: any) => c.status === 'approved').length,
            items: warrantyData.filter((c: any) => c.status === 'approved'),
            color: 'green',
          },
          {
            id: 'in_progress',
            label: 'In Progress',
            count: warrantyData.filter((c: any) => c.status === 'in_progress').length,
            items: warrantyData.filter((c: any) => c.status === 'in_progress'),
            color: 'orange',
          },
          {
            id: 'resolved',
            label: 'Resolved',
            count: warrantyData.filter((c: any) => c.status === 'resolved').length,
            items: warrantyData.filter((c: any) => c.status === 'resolved'),
            color: 'teal',
          },
        ]);
      }

      if (type === 'rma' || type === 'all') {
        const rmas = await warrantyService.findAllRMARequests({ limit: 100 });
        const rmaData = rmas.data || [];
        setRmaColumns([
          {
            id: 'requested',
            label: 'Requested',
            count: rmaData.filter((r: any) => r.status === 'requested').length,
            items: rmaData.filter((r: any) => r.status === 'requested'),
            color: 'blue',
          },
          {
            id: 'pending_review',
            label: 'Pending Review',
            count: rmaData.filter((r: any) => r.status === 'pending_review').length,
            items: rmaData.filter((r: any) => r.status === 'pending_review'),
            color: 'yellow',
          },
          {
            id: 'approved',
            label: 'Approved',
            count: rmaData.filter((r: any) => r.status === 'approved').length,
            items: rmaData.filter((r: any) => r.status === 'approved'),
            color: 'green',
          },
          {
            id: 'received',
            label: 'Received',
            count: rmaData.filter((r: any) => r.status === 'received').length,
            items: rmaData.filter((r: any) => r.status === 'received'),
            color: 'indigo',
          },
          {
            id: 'completed',
            label: 'Completed',
            count: rmaData.filter((r: any) => r.status === 'completed').length,
            items: rmaData.filter((r: any) => r.status === 'completed'),
            color: 'green',
          },
        ]);
      }
    } catch (error) {
      console.error('Failed to load status board data:', error);
    } finally {
      setLoading(false);
    }
  }

  const colorClasses: Record<string, string> = {
    blue: 'border-blue-500 bg-blue-50',
    yellow: 'border-yellow-500 bg-yellow-50',
    orange: 'border-orange-500 bg-orange-50',
    purple: 'border-purple-500 bg-purple-50',
    green: 'border-green-500 bg-green-50',
    teal: 'border-teal-500 bg-teal-50',
    indigo: 'border-indigo-500 bg-indigo-50',
    red: 'border-red-500 bg-red-50',
  };

  const headerColorClasses: Record<string, string> = {
    blue: 'text-blue-700',
    yellow: 'text-yellow-700',
    orange: 'text-orange-700',
    purple: 'text-purple-700',
    green: 'text-green-700',
    teal: 'text-teal-700',
    indigo: 'text-indigo-700',
    red: 'text-red-700',
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {type === 'all' && (
        <>
          {/* Service Repairs Board */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Service Repairs Status</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {serviceColumns.map(column => (
                <div
                  key={column.id}
                  className={`${colorClasses[column.color]} border-l-4 rounded-lg p-4`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className={`font-medium ${headerColorClasses[column.color]}`}>
                      {column.label}
                    </h3>
                    <span className={`text-2xl font-bold ${headerColorClasses[column.color]}`}>
                      {column.count}
                    </span>
                  </div>
                  {!compact && column.items.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {column.items.slice(0, 3).map((item: any) => (
                        <div
                          key={item.id}
                          onClick={() => navigate(`/service-repairs/${item.id}`)}
                          className="text-xs text-gray-600 bg-white rounded px-2 py-1 cursor-pointer hover:bg-gray-100"
                        >
                          {item.requestNumber}
                        </div>
                      ))}
                      {column.items.length > 3 && (
                        <div className="text-xs text-gray-500">
                          +{column.items.length - 3} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Warranty Claims Board */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Warranty Claims Status</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {warrantyColumns.map(column => (
                <div
                  key={column.id}
                  className={`${colorClasses[column.color]} border-l-4 rounded-lg p-4`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className={`font-medium ${headerColorClasses[column.color]}`}>
                      {column.label}
                    </h3>
                    <span className={`text-2xl font-bold ${headerColorClasses[column.color]}`}>
                      {column.count}
                    </span>
                  </div>
                  {!compact && column.items.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {column.items.slice(0, 3).map((item: any) => (
                        <div
                          key={item.id}
                          onClick={() => navigate(`/warranty/${item.id}`)}
                          className="text-xs text-gray-600 bg-white rounded px-2 py-1 cursor-pointer hover:bg-gray-100"
                        >
                          {item.claimNumber}
                        </div>
                      ))}
                      {column.items.length > 3 && (
                        <div className="text-xs text-gray-500">
                          +{column.items.length - 3} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* RMA Requests Board */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">RMA Requests Status</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {rmaColumns.map(column => (
                <div
                  key={column.id}
                  className={`${colorClasses[column.color]} border-l-4 rounded-lg p-4`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className={`font-medium ${headerColorClasses[column.color]}`}>
                      {column.label}
                    </h3>
                    <span className={`text-2xl font-bold ${headerColorClasses[column.color]}`}>
                      {column.count}
                    </span>
                  </div>
                  {!compact && column.items.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {column.items.slice(0, 3).map((item: any) => (
                        <div
                          key={item.id}
                          onClick={() => navigate(`/rma/${item.id}`)}
                          className="text-xs text-gray-600 bg-white rounded px-2 py-1 cursor-pointer hover:bg-gray-100"
                        >
                          {item.rmaNumber}
                        </div>
                      ))}
                      {column.items.length > 3 && (
                        <div className="text-xs text-gray-500">
                          +{column.items.length - 3} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {type === 'service' && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Service Repairs Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {serviceColumns.map(column => (
              <div
                key={column.id}
                className={`${colorClasses[column.color]} border-l-4 rounded-lg p-4`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className={`font-medium ${headerColorClasses[column.color]}`}>
                      {column.label}
                    </h3>
                    <p className="text-2xl font-bold mt-1">{column.count}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {type === 'warranty' && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Warranty Claims Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {warrantyColumns.map(column => (
              <div
                key={column.id}
                className={`${colorClasses[column.color]} border-l-4 rounded-lg p-4`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className={`font-medium ${headerColorClasses[column.color]}`}>
                      {column.label}
                    </h3>
                    <p className="text-2xl font-bold mt-1">{column.count}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {type === 'rma' && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">RMA Requests Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {rmaColumns.map(column => (
              <div
                key={column.id}
                className={`${colorClasses[column.color]} border-l-4 rounded-lg p-4`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className={`font-medium ${headerColorClasses[column.color]}`}>
                      {column.label}
                    </h3>
                    <p className="text-2xl font-bold mt-1">{column.count}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
