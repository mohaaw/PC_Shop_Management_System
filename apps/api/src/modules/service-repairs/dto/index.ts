// Enhanced DTOs for service-repairs module (Phase 3)

export class CreateServiceRequestDto {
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
  source?: string;
  promisedDate?: string;
  customerNotes?: string;
  internalNotes?: string;
}

export class UpdateServiceRequestDto {
  issue?: string;
  priority?: string;
  assignedTo?: string;
  assignedToName?: string;
  diagnosis?: string;
  recommendedAction?: string;
  estimatedCost?: number;
  partsNeeded?: string;
  promisedDate?: string;
  customerNotes?: string;
  internalNotes?: string;
  warrantyClaim?: boolean;
  warrantyMonths?: number;
}

export class AddDiagnosticDto {
  technicianId?: string;
  findings: string;
  recommendedAction: string;
  estimatedTime?: number;
}

export class AddPartsUsedDto {
  productId: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  installed?: boolean;
  notes?: string;
}

export class AddLaborDto {
  technicianId?: string;
  technicianName?: string;
  activity: string;
  description?: string;
  timeSpent: number;
  rate: number;
  billable?: boolean;
}

export class UpdateStatusDto {
  status: string;
  notes?: string;
  customerNotified?: boolean;
}

export class ApproveEstimateDto {
  approvedBy: string;
  approvedCost: number;
  customerApproved?: boolean;
}

export class CompleteServiceDto {
  actualCost?: number;
  notes?: string;
  warrantyMonths?: number;
}

export class ProcessPickupDto {
  paymentMethod?: string;
  notes?: string;
  actualCost?: number;
}

export class AssignTechnicianDto {
  technicianId: string;
  technicianName: string;
  notes?: string;
}

export class SendNotificationDto {
  method: string;
  content: string;
  recipient?: string;
}

export class ServiceQueryDto {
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
