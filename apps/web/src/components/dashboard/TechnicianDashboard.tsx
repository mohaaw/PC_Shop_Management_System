import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { serviceRepairsService, ServiceRequest, ServiceDashboard } from '../../services/serviceRepairs.service';
import StatusBadge from '../common/StatusBadge';

export interface TechnicianDashboardProps {
  technicianId?: string;
  technicianName?: string;
}

interface TechnicianStats {
  activeCount: number;
  completedCount: number;
  avgTurnaroundHours: number;
  revenueGenerated: number;
  pendingApprovals: number;
  overdueCount: number;
}

export default function TechnicianDashboard({ technicianId, technicianName }: TechnicianDashboardProps) {
  const navigate = useNavigate();
  const [stats, setStats] = useState<TechnicianStats | null>(null);
  const [activeServices, setActiveServices] = useState<ServiceRequest[]>([]);
  const [dashboard, setDashboard] = useState<ServiceDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPriority, setSelectedPriority] = useState<string>('all');

  useEffect(() => {
    loadDashboard();
    loadTechnicianData();
  }, [selectedPriority]);

  async function loadDashboard() {
    try {
      const data = await serviceRepairsService.getDashboard();
      setDashboard(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    }
  }

  async function loadTechnicianData() {
    try {
      setLoading(true);
      
      // If we have a specific technician ID, load their workload
      if (technicianId) {
        const workload = await serviceRepairsService.getTechnicianWorkload(technicianId);
        setActiveServices(workload.active || []);
        
        // Calculate stats
        const completed = workload.completedCount || 0;
        const active = workload.activeCount || 0;
        
        setStats({
          activeCount: active,
          completedCount: completed,
          avgTurnaroundHours: 0,
          revenueGenerated: 0,
          pendingApprovals: activeServices.filter(s => s.status === 'waiting_approval').length,
          overdueCount: activeServices.filter(s => 
            s.promisedDate && new Date(s.promisedDate) < new Date() && s.status !== 'closed'
          ).length,
        });
      } else {
        // Load all services for general dashboard
        const query: any = {};
        if (selectedPriority !== 'all') query.priority = selectedPriority;
        
        const response = await serviceRepairsService.findAll({ ...query, limit: 50 });
        const services: ServiceRequest[] = response.data || [];
        setActiveServices(services.filter((s: ServiceRequest) => 
          ['open', 'in_progress', 'waiting_parts', 'waiting_approval', 'approved'].includes(s.status)
        ));
        
        setStats({
          activeCount: services.filter((s: ServiceRequest) => 
            ['open', 'in_progress', 'waiting_parts', 'waiting_approval', 'approved'].includes(s.status)
          ).length,
          completedCount: dashboard?.completed || 0,
          avgTurnaroundHours: 0,
          revenueGenerated: dashboard?.revenueThisMonth || 0,
          pendingApprovals: services.filter((s: ServiceRequest) => s.status === 'waiting_approval').length,
          overdueCount: services.filter((s: ServiceRequest) => 
            s.promisedDate && new Date(s.promisedDate) < new Date() && 
            !['closed', 'completed', 'ready_for_pickup'].includes(s.status)
          ).length,
        });
      }
    } catch (error) {
      console.error('Failed to load technician data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickStatusChange(serviceId: string, newStatus: string) {
    try {
      await serviceRepairsService.updateStatus(serviceId, {
        status: newStatus,
        notes: `Quick status change to ${newStatus}`,
        customerNotified: false,
      });
      await loadTechnicianData();
      await loadDashboard();
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update status');
    }
  }

  const priorityColors: Record<string, string> = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-blue-100 text-blue-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-red-100 text-red-800',
  };

  const statusWorkflow: Record<string, string> = {
    open: 'in_progress',
    in_progress: 'waiting_approval',
    waiting_parts: 'in_progress',
    waiting_approval: 'approved',
    approved: 'completed',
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
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {technicianName ? `${technicianName}'s Dashboard` : 'Technician Dashboard'}
        </h1>
        <p className="text-gray-500 mt-1">Monitor and manage service repairs</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <StatCard label="Active Jobs" value={stats.activeCount} color="blue" />
          <StatCard label="Completed" value={stats.completedCount} color="green" />
          <StatCard label="Pending Approval" value={stats.pendingApprovals} color="purple" />
          <StatCard label="Overdue" value={stats.overdueCount} color="red" />
          <StatCard label="Revenue (Mo)" value={stats.revenueGenerated} color="indigo" prefix="$" />
          <StatCard 
            label="Avg Turnaround" 
            value={stats.avgTurnaroundHours > 0 ? stats.avgTurnaroundHours.toFixed(1) : 'N/A'} 
            color="teal" 
            suffix="h"
          />
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 flex gap-4 items-center">
        <div className="flex-1">
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        <button
          onClick={() => navigate('/service-repairs/new')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New Service Request
        </button>
      </div>

      {/* Active Services Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Active Service Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Request #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Device</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Est. Cost</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {activeServices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                    No active service requests
                  </td>
                </tr>
              ) : (
                activeServices.map(service => (
                  <tr
                    key={service.id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => navigate(`/service-repairs/${service.id}`)}
                  >
                    <td className="px-6 py-4 text-sm font-medium text-blue-600">
                      {service.requestNumber}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {service.customer?.firstName} {service.customer?.lastName}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {service.model || service.deviceType || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">
                      {service.issue}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColors[service.priority] || priorityColors.medium}`}>
                        {service.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <StatusBadge status={service.status} />
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {service.estimatedCost ? `$${Number(service.estimatedCost).toFixed(2)}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {service.promisedDate ? (
                        <span className={new Date(service.promisedDate) < new Date() ? 'text-red-600 font-medium' : 'text-gray-500'}>
                          {new Date(service.promisedDate).toLocaleDateString()}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const nextStatus = statusWorkflow[service.status];
                          if (nextStatus) {
                            handleQuickStatusChange(service.id, nextStatus);
                          }
                        }}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                        disabled={!statusWorkflow[service.status]}
                      >
                        {statusWorkflow[service.status] ? 'Advance →' : '-'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ 
  label, 
  value, 
  color, 
  prefix = '', 
  suffix = '' 
}: { 
  label: string; 
  value: number | string; 
  color: string; 
  prefix?: string;
  suffix?: string;
}) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    orange: 'bg-orange-50 text-orange-700',
    purple: 'bg-purple-50 text-purple-700',
    green: 'bg-green-50 text-green-700',
    teal: 'bg-teal-50 text-teal-700',
    red: 'bg-red-50 text-red-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  };

  return (
    <div className={`${colorClasses[color] || 'bg-gray-50 text-gray-700'} rounded-lg p-4 text-center`}>
      <div className="text-2xl font-bold">
        {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
      </div>
      <div className="text-xs font-medium mt-1">{label}</div>
    </div>
  );
}
