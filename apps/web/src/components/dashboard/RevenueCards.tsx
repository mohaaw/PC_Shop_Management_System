import { Box, Card, CardContent, Grid, Typography, Stack } from '@mui/material';
import { TrendingUp, Today, DateRange, CalendarMonth } from '@mui/icons-material';
import { formatCurrency, formatPercentage } from '../../utils/format';

export interface RevenueCardsProps {
  revenue: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    growth: number;
  };
  loading?: boolean;
}

interface RevenueCardItemProps {
  icon: React.ElementType;
  label: string;
  value: string;
  growth?: number;
  color: string;
  loading?: boolean;
}

function RevenueCardItem({
  icon: Icon,
  label,
  value,
  growth,
  color,
  loading = false,
}: RevenueCardItemProps) {
  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: 'grey.100',
              }}
            />
            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  height: 14,
                  width: '50%',
                  bgcolor: 'grey.100',
                  borderRadius: 0.5,
                  mb: 0.5,
                }}
              />
              <Box
                sx={{
                  height: 12,
                  width: '30%',
                  bgcolor: 'grey.100',
                  borderRadius: 0.5,
                }}
              />
            </Box>
          </Stack>
          <Box
            sx={{
              height: 28,
              width: '60%',
              bgcolor: 'grey.100',
              borderRadius: 0.5,
              mb: 1,
            }}
          />
          <Box
            sx={{
              height: 16,
              width: '40%',
              bgcolor: 'grey.100',
              borderRadius: 0.5,
            }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        height: '100%',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
    >
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: `${color}.lighter`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon sx={{ fontSize: 24, color: `${color}.main` }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {label}
            </Typography>
            {growth !== undefined && (
              <Typography
                variant="caption"
                color={growth >= 0 ? 'success.main' : 'error.main'}
                fontWeight={600}
              >
                {formatPercentage(growth)} growth
              </Typography>
            )}
          </Box>
        </Stack>
        <Typography
          variant="h5"
          fontWeight="bold"
          sx={{
            fontSize: { xs: '1.25rem', sm: '1.5rem' },
            mb: 0.5,
          }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

/**
 * RevenueCards - Displays revenue metrics for different time periods
 * 
 * Shows:
 * - Today's revenue
 * - This week's revenue
 * - This month's revenue
 * - Overall growth indicator
 */
export default function RevenueCards({ revenue, loading = false }: RevenueCardsProps) {
  if (loading) {
    return (
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Revenue Overview
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={4}>
            <RevenueCardItem
              icon={Today}
              label="Today"
              value=""
              color="primary"
              loading
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <RevenueCardItem
              icon={DateRange}
              label="This Week"
              value=""
              color="info"
              loading
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <RevenueCardItem
              icon={CalendarMonth}
              label="This Month"
              value=""
              color="success"
              loading
            />
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 3 }} role="region" aria-label="Revenue Overview">
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6" fontWeight={600}>
          Revenue Overview
        </Typography>
        <Stack direction="row" alignItems="center" spacing={1}>
          <TrendingUp
            sx={{
              fontSize: 20,
              color: revenue.growth >= 0 ? 'success.main' : 'error.main',
            }}
          />
          <Typography
            variant="body2"
            fontWeight={600}
            color={revenue.growth >= 0 ? 'success.main' : 'error.main'}
          >
            {formatPercentage(revenue.growth)} overall growth
          </Typography>
        </Stack>
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={4}>
          <RevenueCardItem
            icon={Today}
            label="Today"
            value={formatCurrency(revenue.today)}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <RevenueCardItem
            icon={DateRange}
            label="This Week"
            value={formatCurrency(revenue.thisWeek)}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <RevenueCardItem
            icon={CalendarMonth}
            label="This Month"
            value={formatCurrency(revenue.thisMonth)}
            color="success"
          />
        </Grid>
      </Grid>
    </Box>
  );
}
