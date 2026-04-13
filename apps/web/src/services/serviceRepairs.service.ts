import api from './api';

export interface ServiceRequest {
  id: string;
  requestNumber: string;
  customerId: string;
  customer: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  productId?: string;
  serialNumberId?: string;
  deviceId?: string;
  deviceType?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  issue: string;
  diagnosis?: string;
  recommendedAction?: string;
  status: string;
  priority: string;
  assignedTo?: string;
  assignedToName?: string;
  estimatedCost?: number;
  actualCost?: number;
  customerApproved: boolean;
  approvedAt?: string;
  approvedBy?: string;
  startedAt?: string;
  completedAt?: string;
  readyForPickupAt?: string;
  pickedUpAt?: string;
  warrantyClaim: boolean;
  warrantyMonths: number;
  partsNeeded?: string;
  customerNotified: boolean;
  notificationSentAt?: string;
  notificationMethod?: string;
  source: string;
  checkInDate: string;
  promisedDate?: string;
  internalNotes?: string;
  customerNotes?: string;
  createdAt: string;
  updatedAt: string;
  ServiceDiagnostic?: any[];
  ServicePartUsed?: any[];
  ServiceLabor?: any[];
  ServiceStatusHistory?: any[];
  ServiceCommunication?: any[];
}

export interface ServiceDashboard {
  total: number;
  open: number;
  inProgress: number;
  waitingParts: number;
  waitingApproval: number;
  completed: number;
  readyForPickup: number;
  overdue: number;
  revenueThisMonth: number;
}

export interface KanbanColumn {
  id: string;
  label: string;
  services: any[];
}

export interface KanbanBoard {
  columns: KanbanColumn[];
}

export interface CreateServiceRequestDto {
  customerId: string;
  productId?: string;
  serialNumberId?: string;
  deviceId?: string;
  deviceType?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  issue: string;
  priority?: string;
  assignedTo?: string;
  assignedToName?: string;
  estimatedCost?: number;
  promisedDate?: string;
  source?: string;
  internalNotes?: string;
  customerNotes?: string;
}

export interface UpdateServiceRequestDto {
  deviceId?: string;
  deviceType?: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  issue?: string;
  priority?: string;
  assignedTo?: string;
  assignedToName?: string;
  estimatedCost?: number;
  promisedDate?: string;
  internalNotes?: string;
  customerNotes?: string;
}

export interface UpdateStatusDto {
  status: string;
  notes?: string;
  customerNotified?: boolean;
}

export interface AddDiagnosticDto {
  technicianId?: string;
  findings: string;
  recommendedAction: string;
  estimatedTime?: number;
}

export interface ApproveEstimateDto {
  approvedCost: number;
  customerApproved: boolean;
  approvedBy: string;
}

export interface AddPartsUsedDto {
  productId: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  technicianId?: string;
  inventoryId?: string;
  serialNumberId?: string;
  notes?: string;
}

export interface AddLaborDto {
  technicianId?: string;
  technicianName?: string;
  activity: string;
  description?: string;
  timeSpent: number;
  rate: number;
  billable?: boolean;
}

export interface CompleteServiceDto {
  actualCost?: number;
  warrantyMonths?: number;
  notes?: string;
}

export interface ProcessPickupDto {
  actualCost?: number;
  notes?: string;
}

export interface AssignTechnicianDto {
  technicianId: string;
  technicianName: string;
}

export interface SendNotificationDto {
  method: string;
  content: string;
}

export interface ServiceQueryDto {
  status?: string;
  customerId?: string;
  technicianId?: string;
  priority?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const serviceRepairsService = {
  /**
   * Get all service requests with filtering and pagination
   */
  async findAll(query: ServiceQueryDto = {}) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    const response = await api.get(`/api/services?${params.toString()}`);
    return response.data;
  },

  /**
   * Get service dashboard statistics
   */
  async getDashboard(): Promise<ServiceDashboard> {
    const response = await api.get('/api/services/dashboard');
    return response.data;
  },

  /**
   * Get Kanban board for service requests
   */
  async getKanban(): Promise<KanbanBoard> {
    const response = await api.get('/api/services/kanban');
    return response.data;
  },

  /**
   * Get a single service request by ID
   */
  async findOne(id: string): Promise<ServiceRequest> {
    const response = await api.get(`/api/services/${id}`);
    return response.data;
  },

  /**
   * Create a new service request
   */
  async create(dto: CreateServiceRequestDto): Promise<ServiceRequest> {
    const response = await api.post('/api/services', dto);
    return response.data;
  },

  /**
   * Update a service request
   */
  async update(id: string, dto: UpdateServiceRequestDto): Promise<ServiceRequest> {
    const response = await api.put(`/api/services/${id}`, dto);
    return response.data;
  },

  /**
   * Update service status
   */
  async updateStatus(id: string, dto: UpdateStatusDto): Promise<ServiceRequest> {
    const response = await api.put(`/api/services/${id}/status`, dto);
    return response.data;
  },

  /**
   * Add diagnostic findings
   */
  async addDiagnostic(id: string, dto: AddDiagnosticDto) {
    const response = await api.post(`/api/services/${id}/diagnostic`, dto);
    return response.data;
  },

  /**
   * Approve service estimate
   */
  async approve(id: string, dto: ApproveEstimateDto) {
    const response = await api.post(`/api/services/${id}/approve`, dto);
    return response.data;
  },

  /**
   * Add parts used in service
   */
  async addPartsUsed(id: string, dto: AddPartsUsedDto) {
    const response = await api.post(`/api/services/${id}/parts`, dto);
    return response.data;
  },

  /**
   * Add labor to service
   */
  async addLabor(id: string, dto: AddLaborDto) {
    const response = await api.post(`/api/services/${id}/labor`, dto);
    return response.data;
  },

  /**
   * Complete service request
   */
  async complete(id: string, dto: CompleteServiceDto) {
    const response = await api.post(`/api/services/${id}/complete`, dto);
    return response.data;
  },

  /**
   * Process customer pickup
   */
  async processPickup(id: string, dto: ProcessPickupDto) {
    const response = await api.post(`/api/services/${id}/pickup`, dto);
    return response.data;
  },

  /**
   * Assign technician to service
   */
  async assignTechnician(id: string, dto: AssignTechnicianDto) {
    const response = await api.post(`/api/services/${id}/assign`, dto);
    return response.data;
  },

  /**
   * Send notification to customer
   */
  async sendNotification(id: string, dto: SendNotificationDto) {
    const response = await api.post(`/api/services/${id}/notify`, dto);
    return response.data;
  },

  /**
   * Get technician workload
   */
  async getTechnicianWorkload(technicianId: string) {
    const response = await api.get(`/api/services/technician/${technicianId}`);
    return response.data;
  },

  /**
   * Get customer service history
   */
  async getCustomerServiceHistory(customerId: string) {
    const response = await api.get(`/api/services/customer/${customerId}`);
    return response.data;
  },

  /**
   * Get turnaround report
   */
  async getTurnaroundReport(period?: string) {
    const params = period ? `?period=${period}` : '';
    const response = await api.get(`/api/services/reports/turnaround${params}`);
    return response.data;
  },

  /**
   * Get productivity report
   */
  async getProductivityReport(period?: string) {
    const params = period ? `?period=${period}` : '';
    const response = await api.get(`/api/services/reports/productivity${params}`);
    return response.data;
  },

  /**
   * Delete a service request
   */
  async delete(id: string) {
    const response = await api.delete(`/api/services/${id}`);
    return response.data;
  },
};

export default serviceRepairsService;
