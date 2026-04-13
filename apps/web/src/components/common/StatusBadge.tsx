import { Chip, ChipProps } from '@mui/material';

interface StatusBadgeProps {
  status: string;
  size?: 'small' | 'medium';
  variant?: 'filled' | 'outlined';
}

const statusConfig: Record<string, { color: ChipProps['color']; label: string; icon?: React.ReactNode }> = {
  // Common statuses
  draft: { color: 'default', label: 'Draft' },
  pending: { color: 'warning', label: 'Pending' },
  active: { color: 'success', label: 'Active' },
  inactive: { color: 'default', label: 'Inactive' },
  completed: { color: 'success', label: 'Completed' },
  cancelled: { color: 'error', label: 'Cancelled' },
  rejected: { color: 'error', label: 'Rejected' },
  approved: { color: 'success', label: 'Approved' },
  
  // Purchase Order statuses
  submitted: { color: 'info', label: 'Submitted' },
  received: { color: 'success', label: 'Received' },
  overdue: { color: 'error', label: 'Overdue' },
  
  // Service/Repair statuses
  open: { color: 'info', label: 'Open' },
  in_progress: { color: 'warning', label: 'In Progress' },
  waiting_parts: { color: 'warning', label: 'Waiting Parts' },
  waiting_customer: { color: 'info', label: 'Waiting Customer' },
  resolved: { color: 'success', label: 'Resolved' },
  closed: { color: 'default', label: 'Closed' },
  
  // Payment statuses
  paid: { color: 'success', label: 'Paid' },
  partial: { color: 'warning', label: 'Partial' },
  unpaid: { color: 'error', label: 'Unpaid' },
  refunded: { color: 'default', label: 'Refunded' },
  
  // Stock statuses
  in_stock: { color: 'success', label: 'In Stock' },
  low_stock: { color: 'warning', label: 'Low Stock' },
  out_of_stock: { color: 'error', label: 'Out of Stock' },
  
  // Email statuses
  sent: { color: 'success', label: 'Sent' },
  failed: { color: 'error', label: 'Failed' },
  bounced: { color: 'error', label: 'Bounced' },
  
  // Barcode statuses
  generated: { color: 'success', label: 'Generated' },
  printed: { color: 'info', label: 'Printed' },
  
  // Default
  unknown: { color: 'default', label: 'Unknown' },
};

export default function StatusBadge({ status, size = 'small', variant = 'filled' }: StatusBadgeProps) {
  const config = statusConfig[status?.toLowerCase()] || statusConfig.unknown;

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      variant={variant}
      sx={{
        fontWeight: 500,
        textTransform: 'capitalize',
      }}
    />
  );
}
