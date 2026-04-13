// DTOs for warranty-rma module (Phase 3)

export class CreateWarrantyClaimDto {
  serialNumberId: string;
  customerId: string;
  productId: string;
  saleId?: string;
  issue: string;
  claimType: string; // repair, replacement, refund, store_credit
  notes?: string;
}

export class UpdateWarrantyClaimDto {
  issue?: string;
  claimType?: string;
  resolution?: string;
  refundAmount?: number;
  replacementProductId?: string;
  notes?: string;
  approvalNotes?: string;
}

export class UpdateWarrantyStatusDto {
  status: string;
  notes?: string;
  customerNotified?: boolean;
}

export class ApproveWarrantyClaimDto {
  approvedBy: string;
  approvalNotes?: string;
  refundAmount?: number;
  replacementProductId?: string;
}

export class RejectWarrantyClaimDto {
  rejectedBy: string;
  rejectionReason: string;
}

export class InspectWarrantyClaimDto {
  inspectedBy: string;
  inspectionNotes: string;
  isFraudulent?: boolean;
  fraudFlags?: string;
}

export class AddWarrantyPartUsedDto {
  productId: string;
  quantity: number;
  unitCost: number;
  unitPrice: number;
  notes?: string;
}

export class AddWarrantyLaborDto {
  technicianId?: string;
  technicianName?: string;
  activity: string;
  description?: string;
  timeSpent: number;
  rate: number;
  billable?: boolean;
}

export class ResolveWarrantyClaimDto {
  resolution: string;
  resolvedDate?: string;
  refundAmount?: number;
  replacementSaleId?: string;
  notes?: string;
}

export class WarrantyQueryDto {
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

// RMA DTOs
export class CreateRMARequestDto {
  saleId: string;
  customerId: string;
  type: string; // warranty, non_warranty, doa, exchange
  reason: string;
  items: {
    saleItemId: string;
    productId: string;
    quantity: number;
    condition: string;
    defectDescription?: string;
    refundAmount: number;
  }[];
  notes?: string;
  customerNotes?: string;
}

export class UpdateRMARequestDto {
  reason?: string;
  resolution?: string;
  refundAmount?: number;
  refundMethod?: string;
  replacementSaleId?: string;
  notes?: string;
  customerNotes?: string;
  internalNotes?: string;
}

export class UpdateRMAStatusDto {
  status: string;
  notes?: string;
  customerNotified?: boolean;
}

export class ApproveRMARequestDto {
  approvedBy: string;
  approvalNotes?: string;
  expectedBy?: string;
  slaDeadline?: string;
}

export class RejectRMARequestDto {
  rejectedBy: string;
  rejectionReason: string;
}

export class ReceiveRMARequestDto {
  receivedBy: string;
  notes?: string;
}

export class ProcessRMARequestDto {
  processedBy: string;
  resolution: string;
  refundAmount?: number;
  refundMethod?: string;
  replacementSaleId?: string;
  restockingFee?: number;
  notes?: string;
}

export class RMAQueryDto {
  status?: string;
  customerId?: string;
  type?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
}
