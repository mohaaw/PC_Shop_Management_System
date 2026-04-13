import { Box, Grid, Skeleton, Stack } from '@mui/material';

/**
 * DashboardSkeleton - Loading skeleton for the entire dashboard
 * 
 * Provides visual feedback during data loading with:
 * - Stats grid skeleton (4 cards)
 * - Revenue cards skeleton (3 cards)
 * - Top products table skeleton
 * - Recent sales list skeleton
 */
export default function DashboardSkeleton() {
  return (
    <Box sx={{ p: 3 }}>
      {/* Page Title */}
      <Skeleton
        variant="text"
        width={200}
        height={48}
        sx={{ mb: 3 }}
        animation="wave"
      />

      {/* Stats Grid Skeleton */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Box
              sx={{
                p: 2,
                height: 140,
                borderRadius: 1,
                bgcolor: 'background.paper',
                boxShadow: 1,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                <Skeleton
                  variant="rectangular"
                  width={40}
                  height={40}
                  sx={{ borderRadius: 1 }}
                  animation="wave"
                />
                <Box sx={{ flex: 1 }}>
                  <Skeleton
                    variant="text"
                    width="80%"
                    height={20}
                    sx={{ mb: 0.5 }}
                    animation="wave"
                  />
                  <Skeleton
                    variant="text"
                    width="50%"
                    height={16}
                    animation="wave"
                  />
                </Box>
              </Stack>
              <Skeleton
                variant="text"
                width="60%"
                height={40}
                sx={{ mb: 1 }}
                animation="wave"
              />
              <Skeleton
                variant="text"
                width="40%"
                height={24}
                animation="wave"
              />
            </Box>
          </Grid>
        ))}
      </Grid>

      {/* Revenue Cards Skeleton */}
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Skeleton variant="text" width={180} height={32} animation="wave" />
          <Skeleton variant="text" width={150} height={24} animation="wave" />
        </Stack>
        <Grid container spacing={3}>
          {Array.from({ length: 3 }).map((_, index) => (
            <Grid item xs={12} sm={4} key={index}>
              <Box
                sx={{
                  p: 2,
                  height: 130,
                  borderRadius: 1,
                  bgcolor: 'background.paper',
                  boxShadow: 1,
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                  <Skeleton
                    variant="rectangular"
                    width={48}
                    height={48}
                    sx={{ borderRadius: 2 }}
                    animation="wave"
                  />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton
                      variant="text"
                      width="70%"
                      height={20}
                      sx={{ mb: 0.5 }}
                      animation="wave"
                    />
                    <Skeleton
                      variant="text"
                      width="50%"
                      height={16}
                      animation="wave"
                    />
                  </Box>
                </Stack>
                <Skeleton
                  variant="text"
                  width="70%"
                  height={32}
                  animation="wave"
                />
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Two Column Layout Skeleton */}
      <Grid container spacing={3}>
        {/* Top Products Skeleton */}
        <Grid item xs={12} md={8}>
          <Box
            sx={{
              p: 2,
              minHeight: 300,
              borderRadius: 1,
              bgcolor: 'background.paper',
              boxShadow: 1,
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Skeleton
                  variant="circular"
                  width={24}
                  height={24}
                  animation="wave"
                />
                <Skeleton variant="text" width={150} height={32} animation="wave" />
              </Stack>
              <Skeleton variant="rectangular" width={80} height={24} sx={{ borderRadius: 0.5 }} animation="wave" />
            </Stack>

            {/* Table Header */}
            <Stack direction="row" spacing={2} sx={{ mb: 2, px: 1 }}>
              <Skeleton variant="text" width="40%" height={20} animation="wave" />
              <Skeleton variant="text" width="20%" height={20} animation="wave" />
              <Skeleton variant="text" width="20%" height={20} animation="wave" />
            </Stack>

            {/* Table Rows */}
            {Array.from({ length: 5 }).map((_, index) => (
              <Stack
                key={index}
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{ py: 1.5, px: 1 }}
              >
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flex: '0 0 40%' }}>
                  <Skeleton
                    variant="circular"
                    width={32}
                    height={32}
                    animation="wave"
                  />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton
                      variant="text"
                      width="80%"
                      height={18}
                      sx={{ mb: 0.5 }}
                      animation="wave"
                    />
                    <Skeleton
                      variant="text"
                      width="60%"
                      height={8}
                      sx={{ borderRadius: 2 }}
                      animation="wave"
                    />
                  </Box>
                </Stack>
                <Skeleton variant="text" width={50} height={20} sx={{ flex: '0 0 20%' }} animation="wave" />
                <Skeleton variant="text" width={70} height={20} sx={{ flex: '0 0 20%' }} animation="wave" />
              </Stack>
            ))}
          </Box>
        </Grid>

        {/* Recent Sales Skeleton */}
        <Grid item xs={12} md={4}>
          <Box
            sx={{
              p: 2,
              minHeight: 300,
              borderRadius: 1,
              bgcolor: 'background.paper',
              boxShadow: 1,
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Skeleton
                  variant="circular"
                  width={24}
                  height={24}
                  animation="wave"
                />
                <Skeleton variant="text" width={140} height={32} animation="wave" />
              </Stack>
              <Skeleton variant="rectangular" width={50} height={24} sx={{ borderRadius: 0.5 }} animation="wave" />
            </Stack>

            {/* List Items */}
            {Array.from({ length: 5 }).map((_, index) => (
              <Box key={index}>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ py: 1.5 }}>
                  <Skeleton
                    variant="circular"
                    width={40}
                    height={40}
                    animation="wave"
                  />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton
                      variant="text"
                      width="70%"
                      height={18}
                      sx={{ mb: 0.5 }}
                      animation="wave"
                    />
                    <Skeleton
                      variant="text"
                      width="50%"
                      height={14}
                      animation="wave"
                    />
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Skeleton
                      variant="text"
                      width={60}
                      height={18}
                      sx={{ mb: 0.5 }}
                      animation="wave"
                    />
                    <Skeleton
                      variant="rectangular"
                      width={50}
                      height={20}
                      sx={{ borderRadius: 0.5 }}
                      animation="wave"
                    />
                  </Box>
                </Stack>
                {index < 4 && (
                  <Skeleton
                    variant="text"
                    width="100%"
                    height={1}
                    sx={{ mt: 0.5 }}
                    animation="wave"
                  />
                )}
              </Box>
            ))}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
