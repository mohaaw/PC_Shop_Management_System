import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';
import { Compare, Close, TrendingUp, Warning } from '@mui/icons-material';
import { ComparisonData, ComparisonProduct } from '../services/productService';

interface ProductCompareDialogProps {
  open: boolean;
  onClose: () => void;
  comparisonData: ComparisonData | null;
  loading?: boolean;
}

export default function ProductCompareDialog({
  open,
  onClose,
  comparisonData,
  loading = false,
}: ProductCompareDialogProps) {
  if (!comparisonData && !loading) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Compare color="primary" />
            <Typography variant="h6">Product Comparison</Typography>
          </Box>
          <Button
            size="small"
            startIcon={<Close />}
            onClick={onClose}
          >
            Close
          </Button>
        </Box>
      </DialogTitle>
      <DialogContent>
        {loading ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography>Loading comparison...</Typography>
          </Box>
        ) : comparisonData ? (
          <Box>
            {/* Comparison Summary */}
            <Card sx={{ mb: 3, bgcolor: 'primary.50' }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                  Comparison Summary
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} md={3}>
                    <Typography variant="body2" color="text.secondary">
                      Products Compared
                    </Typography>
                    <Typography variant="h6">
                      {comparisonData.comparisonSummary.totalProducts}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography variant="body2" color="text.secondary">
                      Price Range
                    </Typography>
                    <Typography variant="h6">
                      ${comparisonData.comparisonSummary.priceRange.min.toLocaleString()} - ${comparisonData.comparisonSummary.priceRange.max.toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography variant="body2" color="text.secondary">
                      Price Difference
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <TrendingUp color="success" fontSize="small" />
                      <Typography variant="h6" color="success.main">
                        ${comparisonData.comparisonSummary.differences.price.difference.toLocaleString()}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography variant="body2" color="text.secondary">
                      Stock Range
                    </Typography>
                    <Typography variant="h6">
                      {comparisonData.comparisonSummary.differences.stock.min} - {comparisonData.comparisonSummary.differences.stock.max}
                    </Typography>
                  </Grid>
                </Grid>
                {comparisonData.comparisonSummary.commonFeatures.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Common Features:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {comparisonData.comparisonSummary.commonFeatures.map((feature, index) => (
                        <Chip
                          key={index}
                          label={feature}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Comparison Table */}
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ minWidth: 150, fontWeight: '600' }}>Feature</TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id} sx={{ minWidth: 200 }}>
                        <Box>
                          <Typography variant="subtitle2" fontWeight="600">
                            {product.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {product.sku}
                          </Typography>
                        </Box>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell><strong>Brand</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>{product.brand}</TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Category</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>{product.category}</TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Condition</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        <Chip
                          label={product.condition.replace('_', ' ')}
                          size="small"
                          color={product.condition === 'new' ? 'success' : 'default'}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Price</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        <Typography variant="subtitle2" fontWeight="700" color="primary.main">
                          ${product.pricing.sellingPrice.toLocaleString()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Cost: ${product.pricing.costPrice.toLocaleString()}
                        </Typography>
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Stock Status</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        <Chip
                          label={product.stock.isInStock ? 'In Stock' : 'Out of Stock'}
                          size="small"
                          color={product.stock.isInStock ? 'success' : 'error'}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                          ({product.stock.totalQuantity} units)
                        </Typography>
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>CPU</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        {product.specifications.cpu !== 'N/A' ? (
                          <Typography variant="body2">{product.specifications.cpu}</Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">N/A</Typography>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>RAM</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        {product.specifications.ram !== 'N/A' ? (
                          <Typography variant="body2">{product.specifications.ram}</Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">N/A</Typography>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Storage</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        {product.specifications.storage !== 'N/A' ? (
                          <Typography variant="body2">{product.specifications.storage}</Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">N/A</Typography>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Display</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        {product.specifications.display !== 'N/A' ? (
                          <Typography variant="body2">{product.specifications.display}</Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">N/A</Typography>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>GPU</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        {product.specifications.gpu !== 'N/A' ? (
                          <Typography variant="body2">{product.specifications.gpu}</Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">N/A</Typography>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Warranty</strong></TableCell>
                    {comparisonData.products.map((product) => (
                      <TableCell key={product.id}>
                        {product.features.warrantyMonths > 0 ? (
                          <Typography variant="body2">
                            {product.features.warrantyMonths} months
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">N/A</Typography>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
