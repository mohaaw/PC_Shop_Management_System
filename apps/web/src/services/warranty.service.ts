import api from './api';

// ========== WARRANTY CLAIM TYPES ==========

export interface WarrantyClaim {
  id: string;
  claimNumber: string;
  serialNumberId: string;
  customerId: string;
  productId: string;
  saleId?: string;
  issue: string;
  claimType: string;
  status: string;
  claimDate: string;
  resolvedDate?: string;
  resolution?: string;
  isManufacturer: boolean;
  manufacturerRMA?: string;
  shippingLabel?: string;
  trackingNumber?: string;
  inspectionNotes?: string;
  inspectedBy?: string;
  inspectedAt?: string;
  refundAmount?: number;
  replacementProductId?: string;
  replacementSaleId?: string;
  notes?: string;
  fraudScore: number;
  fraudFlags?: string;
  isFraudulent: boolean;
  fraudReviewBy?: string;
  fraudReviewAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  approvalNotes?: string;
  customerNotified: boolean;
  notificationSentAt?: string;
  purchaseDate?: string;
  warrantyStart?: string;
  warrantyEnd?: string;
  daysSincePurchase?: number;
  isWithinWarranty: boolean;
  warrantySource?: string;
  claimHistory?: string;
  priorClaims: number;
  laborCost: number;
  partsCost: number;
  shippingCost: number;
  totalCost: number;
  createdAt: string;
  updatedAt: string;
  serialNumber?: any;
  customer?: any;
  product?: any;
  WarrantyPartUsed?: any[];
  WarrantyLabor?: any[];
  WarrantyStatusHistory?: any[];
}

export interface WarrantyDashboard {
  total: number;
  open: number;
  underReview: number;
  approved: number;
  inProgress: number;
  resolved: number;
  fraudulent: number;
  refundsThisMonth: number;
  totalCostThisMonth: number;
}

export interface CreateWarrantyClaimDto {
  serialNumberId: string;
  customerId: string;
  productId: string;
  saleId?: string;
  issue: string;
  claimType: string;
  notes?: string;
}

export interface UpdateWarrantyClaimDto {
  issue?: string;
  claimType?: string;
  notes?: string;
  shippingLabel?: string;
  trackingNumber?: string;
}

export interface UpdateWarrantyStatusDto {
  status: string;
  notes?: string;
  customerNotified?: boolean;
}

export interface ApproveWarrantyClaimDto {
  approvedBy: string;
  approvalNotes?: string;
  refundAmount?: number;
  replacementProductId?: string;
}

export interface RejectWarrantyClaimDto {
  rejectedBy: string;
  rejectionReason: string;
}

export interface InspectWarrantyClaimDto {
  inspectedBy: string;
  inspectionNotes: string;
  isFraudulent?: boolean;
  fraudFlags?: string;
}

export interface AddWarrantyPartUsedDto {
  productId: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  notes?: string;
}

export interface AddWarrantyLaborDto {
  technicianId?: string;
  technicianName?: string;
  activity: string;
  description?: string;
  timeSpent: number;
  rate: number;
  billable?: boolean;
}

export interface ResolveWarrantyClaimDto {
  resolution: string;
  refundAmount?: number;
  replacementSaleId?: string;
  notes?: string;
}

export interface WarrantyQueryDto {
  status?: string;
  customerId?: string;
  claimType?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  isFraudulent?: boolean;
  page?: number;
  limit?: number;
}

// ========== RMA REQUEST TYPES ==========

export interface RMARequest {
  id: string;
  rmaNumber: string;
  saleId: string;
  customerId: string;
  type: string;
  status: string;
  reason: string;
  requestedDate: string;
  approvedDate?: string;
  approvedBy?: string;
  approvalNotes?: string;
  rejectedDate?: string;
  rejectedBy?: string;
  rejectionReason?: string;
  receivedDate?: string;
  receivedBy?: string;
  processedDate?: string;
  processedBy?: string;
  resolution?: string;
  refundAmount?: number;
  refundMethod?: string;
  replacementSaleId?: string;
  shippingLabel?: string;
  trackingNumber?: string;
  carrier?: string;
  shippingCost: number;
  restockingFee: number;
  notes?: string;
  customerNotes?: string;
  internalNotes?: string;
  fraudScore: number;
  fraudFlags?: string;
  isFraudulent: boolean;
  expectedBy?: string;
  slaDeadline?: string;
  createdAt: string;
  updatedAt: string;
  sale?: any;
  customer?: any;
  items?: RMAItem[];
  RMAStatusHistory?: any[];
}

export interface RMAItem {
  id: string;
  rmaId: string;
  saleItemId: string;
  productId: string;
  quantity: number;
  condition: string;
  defectDescription?: string;
  refundAmount: number;
  restocked: boolean;
  restockedAt?: string;
  restockedBy?: string;
  disposition?: string;
  notes?: string;
  createdAt: string;
  product?: any;
}

export interface RMADashboard {
  total: number;
  requested: number;
  pendingReview: number;
  approved: number;
  received: number;
  processed: number;
  completed: number;
  refundsThisMonth: number;
}

export interface RMAItemDto {
  saleItemId: string;
  productId: string;
  quantity: number;
  condition: string;
  defectDescription?: string;
  refundAmount: number;
}

export interface CreateRMARequestDto {
  saleId: string;
  customerId: string;
  type: string;
  reason: string;
  items: RMAItemDto[];
  customerNotes?: string;
  notes?: string;
}

export interface UpdateRMARequestDto {
  reason?: string;
  customerNotes?: string;
  internalNotes?: string;
  shippingLabel?: string;
  trackingNumber?: string;
}

export interface UpdateRMAStatusDto {
  status: string;
  notes?: string;
  customerNotified?: boolean;
}

export interface ApproveRMARequestDto {
  approvedBy: string;
  approvalNotes?: string;
  expectedBy?: string;
  slaDeadline?: string;
}

export interface RejectRMARequestDto {
  rejectedBy: string;
  rejectionReason: string;
}

export interface ReceiveRMARequestDto {
  receivedBy: string;
  notes?: string;
}

export interface ProcessRMARequestDto {
  processedBy: string;
  resolution: string;
  refundAmount?: number;
  refundMethod?: string;
  replacementSaleId?: string;
  restockingFee?: number;
  notes?: string;
}

export interface RMAQueryDto {
  status?: string;
  customerId?: string;
  type?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// ========== WARRANTY SERVICE ==========

export const warrantyService = {
  // ========== WARRANTY CLAIMS ==========

  /**
   * Get all warranty claims with filtering and pagination
   */
  async findAllWarrantyClaims(query: WarrantyQueryDto = {}) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    const response = await api.get(`/api/warranty/claims?${params.toString()}`);
    return response.data;
  },

  /**
   * Get warranty dashboard statistics
   */
  async getWarrantyDashboard(): Promise<WarrantyDashboard> {
    const response = await api.get('/api/warranty/dashboard');
    return response.data;
  },

  /**
   * Get a single warranty claim by ID
   */
  async findOneWarrantyClaim(id: string): Promise<WarrantyClaim> {
    const response = await api.get(`/api/warranty/claims/${id}`);
    return response.data;
  },

  /**
   * Create a new warranty claim
   */
  async createWarrantyClaim(dto: CreateWarrantyClaimDto): Promise<WarrantyClaim> {
    const response = await api.post('/api/warranty/claims', dto);
    return response.data;
  },

  /**
   * Update a warranty claim
   */
  async updateWarrantyClaim(id: string, dto: UpdateWarrantyClaimDto): Promise<WarrantyClaim> {
    const response = await api.put(`/api/warranty/claims/${id}`, dto);
    return response.data;
  },

  /**
   * Update warranty claim status
   */
  async updateWarrantyStatus(id: string, dto: UpdateWarrantyStatusDto): Promise<WarrantyClaim> {
    const response = await api.put(`/api/warranty/claims/${id}/status`, dto);
    return response.data;
  },

  /**
   * Approve warranty claim
   */
  async approveWarrantyClaim(id: string, dto: ApproveWarrantyClaimDto) {
    const response = await api.post(`/api/warranty/claims/${id}/approve`, dto);
    return response.data;
  },

  /**
   * Reject warranty claim
   */
  async rejectWarrantyClaim(id: string, dto: RejectWarrantyClaimDto) {
    const response = await api.post(`/api/warranty/claims/${id}/reject`, dto);
    return response.data;
  },

  /**
   * Inspect warranty claim (fraud detection)
   */
  async inspectWarrantyClaim(id: string, dto: InspectWarrantyClaimDto) {
    const response = await api.post(`/api/warranty/claims/${id}/inspect`, dto);
    return response.data;
  },

  /**
   * Add parts used in warranty repair
   */
  async addWarrantyPartUsed(id: string, dto: AddWarrantyPartUsedDto) {
    const response = await api.post(`/api/warranty/claims/${id}/parts`, dto);
    return response.data;
  },

  /**
   * Add labor to warranty claim
   */
  async addWarrantyLabor(id: string, dto: AddWarrantyLaborDto) {
    const response = await api.post(`/api/warranty/claims/${id}/labor`, dto);
    return response.data;
  },

  /**
   * Resolve warranty claim
   */
  async resolveWarrantyClaim(id: string, dto: ResolveWarrantyClaimDto) {
    const response = await api.post(`/api/warranty/claims/${id}/resolve`, dto);
    return response.data;
  },

  /**
   * Delete a warranty claim
   */
  async deleteWarrantyClaim(id: string) {
    const response = await api.delete(`/api/warranty/claims/${id}`);
    return response.data;
  },

  // ========== RMA REQUESTS ==========

  /**
   * Get all RMA requests with filtering and pagination
   */
  async findAllRMARequests(query: RMAQueryDto = {}) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    const response = await api.get(`/api/warranty/rma?${params.toString()}`);
    return response.data;
  },

  /**
   * Get RMA dashboard statistics
   */
  async getRMADashboard(): Promise<RMADashboard> {
    const response = await api.get('/api/warranty/rma/dashboard');
    return response.data;
  },

  /**
   * Get a single RMA request by ID
   */
  async findOneRMARequest(id: string): Promise<RMARequest> {
    const response = await api.get(`/api/warranty/rma/${id}`);
    return response.data;
  },

  /**
   * Create a new RMA request
   */
  async createRMARequest(dto: CreateRMARequestDto): Promise<RMARequest> {
    const response = await api.post('/api/warranty/rma', dto);
    return response.data;
  },

  /**
   * Update an RMA request
   */
  async updateRMARequest(id: string, dto: UpdateRMARequestDto): Promise<RMARequest> {
    const response = await api.put(`/api/warranty/rma/${id}`, dto);
    return response.data;
  },

  /**
   * Update RMA request status
   */
  async updateRMAStatus(id: string, dto: UpdateRMAStatusDto): Promise<RMARequest> {
    const response = await api.put(`/api/warranty/rma/${id}/status`, dto);
    return response.data;
  },

  /**
   * Approve RMA request
   */
  async approveRMARequest(id: string, dto: ApproveRMARequestDto) {
    const response = await api.post(`/api/warranty/rma/${id}/approve`, dto);
    return response.data;
  },

  /**
   * Reject RMA request
   */
  async rejectRMARequest(id: string, dto: RejectRMARequestDto) {
    const response = await api.post(`/api/warranty/rma/${id}/reject`, dto);
    return response.data;
  },

  /**
   * Receive RMA (mark as received at warehouse)
   */
  async receiveRMARequest(id: string, dto: ReceiveRMARequestDto) {
    const response = await api.post(`/api/warranty/rma/${id}/receive`, dto);
    return response.data;
  },

  /**
   * Process RMA (final processing with refund/replacement)
   */
  async processRMARequest(id: string, dto: ProcessRMARequestDto) {
    const response = await api.post(`/api/warranty/rma/${id}/process`, dto);
    return response.data;
  },

  /**
   * Delete an RMA request
   */
  async deleteRMARequest(id: string) {
    const response = await api.delete(`/api/warranty/rma/${id}`);
    return response.data;
  },
};

export default warrantyService;
