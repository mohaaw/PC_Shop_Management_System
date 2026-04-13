import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Chip,
  Stack,
  Link,
  Divider,
  Skeleton,
} from '@mui/material';
import {
  Receipt,
  CheckCircle,
  Pending,
  Cancel,
} from '@mui/icons-material';
import { formatCurrency, formatRelativeTime } from '../../utils/format';

export interface RecentSaleItem {
  id: string;
  invoiceNumber: string;
  customerName: string;
  amount: number;
  date: string;
  status?: 'completed' | 'pending' | 'cancelled';
}

export interface RecentSalesProps {
  sales: RecentSaleItem[];
  loading?: boolean;
  maxSales?: number;
}

function getStatusChip(status: RecentSaleItem['status']) {
  switch (status) {
    case 'completed':
      return (
        <Chip
          icon={<CheckCircle />}
          label="Completed"
          size="small"
          color="success"
          variant="outlined"
        />
      );
    case 'pending':
      return (
        <Chip
          icon={<Pending />}
          label="Pending"
          size="small"
          color="warning"
          variant="outlined"
        />
      );
    case 'cancelled':
      return (
        <Chip
          icon={<Cancel />}
          label="Cancelled"
          size="small"
          color="error"
          variant="outlined"
        />
      );
    default:
      return (
        <Chip
          icon={<Receipt />}
          label="Unknown"
          size="small"
          variant="outlined"
        />
      );
  }
}

/**
 * RecentSales - Displays a list of recent sales transactions
 * 
 * Features:
 * - Customer avatar with initials
 * - Invoice number with link
 * - Amount formatted as currency
 * - Relative time display
 * - Status indicator chip
 * - Loading skeleton state
 */
export default function RecentSales({
  sales,
  loading = false,
  maxSales = 5,
}: RecentSalesProps) {
  const displaySales = sales.slice(0, maxSales);

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Receipt sx={{ color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>
                Recent Sales
              </Typography>
            </Stack>
            <Skeleton variant="text" width={80} height={24} />
          </Stack>

          <List disablePadding>
            {Array.from({ length: 5 }).map((_, index) => (
              <ListItem key={index} sx={{ px: 0, py: 1.5 }}>
                <ListItemAvatar>
                  <Skeleton variant="circular" width={40} height={40} />
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Skeleton
                      variant="text"
                      width={120}
                      height={20}
                      sx={{ mb: 0.5 }}
                    />
                  }
                  secondary={
                    <Skeleton
                      variant="text"
                      width={80}
                      height={16}
                    />
                  }
                />
                <Box sx={{ textAlign: 'right' }}>
                  <Skeleton
                    variant="text"
                    width={70}
                    height={20}
                    sx={{ mb: 0.5 }}
                  />
                  <Skeleton
                    variant="text"
                    width={50}
                    height={16}
                  />
                </Box>
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    );
  }

  if (sales.length === 0) {
    return (
      <Card>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Receipt sx={{ color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>
                Recent Sales
              </Typography>
            </Stack>
          </Stack>
          <Box
            sx={{
              py: 6,
              textAlign: 'center',
              bgcolor: 'grey.50',
              borderRadius: 1,
            }}
          >
            <Receipt sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography color="text.secondary">No recent sales</Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Receipt sx={{ color: 'primary.main' }} />
            <Typography variant="h6" fontWeight={600}>
              Recent Sales
            </Typography>
          </Stack>
          <Chip
            label="Live"
            size="small"
            color="success"
            variant="outlined"
          />
        </Stack>

        <List disablePadding>
          {displaySales.map((sale, index) => (
            <Box key={sale.id}>
              <ListItem
                sx={{
                  px: 0,
                  py: 1.5,
                  '&:hover': {
                    bgcolor: 'action.hover',
                    borderRadius: 1,
                  },
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: 'primary.main',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                    }}
                  >
                    {sale.customerName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Link
                      href={`/sales/${sale.id}`}
                      underline="hover"
                      sx={{
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      {sale.invoiceNumber}
                    </Link>
                  }
                  secondary={
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography variant="body2" color="text.secondary">
                        {sale.customerName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        •
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatRelativeTime(sale.date)}
                      </Typography>
                    </Stack>
                  }
                />
                <Box sx={{ textAlign: 'right', minWidth: 100 }}>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    color="success.main"
                    sx={{ mb: 0.5 }}
                  >
                    {formatCurrency(sale.amount)}
                  </Typography>
                  {sale.status && getStatusChip(sale.status)}
                </Box>
              </ListItem>
              {index < displaySales.length - 1 && <Divider />}
            </Box>
          ))}
        </List>

        {sales.length > maxSales && (
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Link
              href="/sales"
              underline="hover"
              variant="body2"
              color="primary.main"
            >
              View all sales →
            </Link>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
