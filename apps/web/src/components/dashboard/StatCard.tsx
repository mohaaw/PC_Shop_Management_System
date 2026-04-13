import { Box, Card, CardContent, Typography, Stack } from '@mui/material';
import { SvgIconComponent } from '@mui/icons-material';
import { formatPercentage } from '../../utils/format';

export interface StatCardProps {
  /** Card title */
  title: string;
  /** Main value to display */
  value: string | number;
  /** Change percentage (e.g., 0.12 for 12%) */
  change: number;
  /** Icon component */
  icon: SvgIconComponent;
  /** Optional subtitle */
  subtitle?: string;
  /** If true, negative change is considered good (e.g., for costs) */
  inverse?: boolean;
  /** Loading state */
  loading?: boolean;
}

/**
 * StatCard - Displays a metric with icon, value, and change indicator
 * 
 * Features:
 * - Color-coded change indicator (green/red)
 * - Icon with themed background
 * - Loading state support
 * - Responsive layout
 */
export default function StatCard({
  title,
  value,
  change,
  icon: Icon,
  subtitle,
  inverse = false,
  loading = false,
}: StatCardProps) {
  const isPositive = change >= 0;
  const colorType = inverse ? (isPositive ? 'error' : 'success') : (isPositive ? 'success' : 'error');
  const bgColor = inverse ? (isPositive ? 'error.light' : 'success.light') : (isPositive ? 'success.light' : 'error.light');
  const iconColor = inverse ? (isPositive ? 'error.main' : 'success.main') : (isPositive ? 'success.main' : 'error.main');

  if (loading) {
    return (
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                bgcolor: 'grey.100',
                mr: 1.5,
              }}
            />
            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  height: 16,
                  width: '60%',
                  bgcolor: 'grey.100',
                  borderRadius: 0.5,
                  mb: 0.5,
                }}
              />
              <Box
                sx={{
                  height: 12,
                  width: '40%',
                  bgcolor: 'grey.100',
                  borderRadius: 0.5,
                }}
              />
            </Box>
          </Box>
          <Box
            sx={{
              height: 32,
              width: '50%',
              bgcolor: 'grey.100',
              borderRadius: 0.5,
              mb: 1,
            }}
          />
          <Box
            sx={{
              height: 20,
              width: '30%',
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
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
      role="region"
      aria-label={`${title}: ${value}`}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 1,
              bgcolor: bgColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon sx={{ fontSize: 22, color: iconColor }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontWeight: 500, lineHeight: 1.2 }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>

        <Stack spacing={0.5}>
          <Typography
            variant="h4"
            fontWeight="bold"
            sx={{
              fontSize: { xs: '1.5rem', sm: '2rem' },
              lineHeight: 1.2,
            }}
          >
            {value}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography
              variant="body2"
              fontWeight={600}
              color={colorType}
              sx={{
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {isPositive ? '↑' : '↓'} {formatPercentage(change)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              vs yesterday
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
