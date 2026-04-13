import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Box,
  Typography,
  IconButton,
  Paper,
  Chip,
  Divider,
  FormHelperText,
} from '@mui/material';
import { Add, Delete, Close } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Product, ProductSpecification, ProductImage } from '../services/productService';

// ============================================================================
// VALIDATION SCHEMA
// ============================================================================

const productSchema = z.object({
  sku: z.string().min(1, 'SKU is required').max(50, 'SKU must be less than 50 characters'),
  name: z.string().min(1, 'Product name is required').max(200, 'Name must be less than 200 characters'),
  barcode: z.string().max(50, 'Barcode must be less than 50 characters').optional().or(z.literal('')),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional().or(z.literal('')),
  categoryId: z.string().optional().or(z.literal('')),
  brandId: z.string().optional().or(z.literal('')),
  costPrice: z.number().min(0, 'Cost price must be positive'),
  sellingPrice: z.number().min(0, 'Selling price must be positive'),
  taxRate: z.number().min(0, 'Tax rate must be positive').max(1, 'Tax rate must be between 0 and 1'),
  trackSerial: z.boolean(),
  trackWarranty: z.boolean(),
  warrantyMonths: z.number().min(0, 'Warranty months must be positive'),
  minStockLevel: z.number().min(0, 'Min stock level must be positive'),
  reorderQuantity: z.number().min(0, 'Reorder quantity must be positive'),
  condition: z.enum(['new', 'open_box', 'refurbished', 'used']),
  isActive: z.boolean(),
  specifications: z.array(z.object({
    key: z.string().min(1, 'Key is required'),
    value: z.string().min(1, 'Value is required'),
  })).optional(),
  images: z.array(z.object({
    url: z.string().url('Invalid URL'),
    altText: z.string().optional(),
    position: z.number(),
  })).optional(),
});

export type ProductFormData = z.infer<typeof productSchema>;

// ============================================================================
// INTERFACES
// ============================================================================

interface Category {
  id: string;
  name: string;
}

interface Brand {
  id: string;
  name: string;
}

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ProductFormData) => void;
  product?: Product | null;
  categories?: Category[];
  brands?: Brand[];
  loading?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function ProductFormDialog({
  open,
  onClose,
  onSubmit,
  product,
  categories = [],
  brands = [],
  loading = false,
}: ProductFormDialogProps) {
  const [specifications, setSpecifications] = useState<ProductSpecification[]>([]);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [newSpecKey, setNewSpecKey] = useState('');
  const [newSpecValue, setNewSpecValue] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageAlt, setNewImageAlt] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      sku: '',
      name: '',
      barcode: '',
      description: '',
      categoryId: '',
      brandId: '',
      costPrice: 0,
      sellingPrice: 0,
      taxRate: 0,
      trackSerial: false,
      trackWarranty: false,
      warrantyMonths: 0,
      minStockLevel: 0,
      reorderQuantity: 0,
      condition: 'new',
      isActive: true,
      specifications: [],
      images: [],
    },
  });

  // Populate form when editing
  useEffect(() => {
    if (product) {
      reset({
        sku: product.sku,
        name: product.name,
        barcode: product.barcode || '',
        description: product.description || '',
        categoryId: product.categoryId || '',
        brandId: product.brandId || '',
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
        taxRate: product.taxRate || 0,
        trackSerial: product.trackSerial,
        trackWarranty: product.trackWarranty,
        warrantyMonths: product.warrantyMonths || 0,
        minStockLevel: product.minStockLevel || 0,
        reorderQuantity: product.reorderQuantity || 0,
        condition: product.condition,
        isActive: product.isActive,
        specifications: product.specifications || [],
        images: product.images || [],
      });
      setSpecifications(product.specifications || []);
      setImages(product.images || []);
    } else {
      reset({
        sku: '',
        name: '',
        barcode: '',
        description: '',
        categoryId: '',
        brandId: '',
        costPrice: 0,
        sellingPrice: 0,
        taxRate: 0,
        trackSerial: false,
        trackWarranty: false,
        warrantyMonths: 0,
        minStockLevel: 0,
        reorderQuantity: 0,
        condition: 'new',
        isActive: true,
        specifications: [],
        images: [],
      });
      setSpecifications([]);
      setImages([]);
    }
  }, [product, reset]);

  const handleAddSpecification = () => {
    if (newSpecKey.trim() && newSpecValue.trim()) {
      const newSpec: ProductSpecification = {
        key: newSpecKey.trim(),
        value: newSpecValue.trim(),
      };
      const updated = [...specifications, newSpec];
      setSpecifications(updated);
      setValue('specifications', updated);
      setNewSpecKey('');
      setNewSpecValue('');
    }
  };

  const handleRemoveSpecification = (key: string) => {
    const updated = specifications.filter((s) => s.key !== key);
    setSpecifications(updated);
    setValue('specifications', updated);
  };

  const handleAddImage = () => {
    if (newImageUrl.trim()) {
      const newImage: ProductImage = {
        url: newImageUrl.trim(),
        altText: newImageAlt.trim() || undefined,
        position: images.length,
      };
      const updated = [...images, newImage];
      setImages(updated);
      setValue('images', updated);
      setNewImageUrl('');
      setNewImageAlt('');
    }
  };

  const handleRemoveImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);
    setValue('images', updated);
  };

  const handleFormSubmit = (data: ProductFormData) => {
    onSubmit({
      ...data,
      specifications,
      images,
    });
  };

  const trackWarranty = watch('trackWarranty');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            {product ? 'Edit Product' : 'Add New Product'}
          </Typography>
          <IconButton onClick={onClose} size="small" aria-label="close">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight="600">
                Basic Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="sku"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="SKU *"
                    error={!!errors.sku}
                    helperText={errors.sku?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="barcode"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Barcode"
                    error={!!errors.barcode}
                    helperText={errors.barcode?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Product Name *"
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Description"
                    multiline
                    rows={3}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.categoryId}>
                    <InputLabel>Category</InputLabel>
                    <Select {...field} label="Category" disabled={loading}>
                      <MenuItem value="">None</MenuItem>
                      {categories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.categoryId && (
                      <FormHelperText>{errors.categoryId.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="brandId"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.brandId}>
                    <InputLabel>Brand</InputLabel>
                    <Select {...field} label="Brand" disabled={loading}>
                      <MenuItem value="">None</MenuItem>
                      {brands.map((brand) => (
                        <MenuItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.brandId && (
                      <FormHelperText>{errors.brandId.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            {/* Pricing */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight="600" sx={{ mt: 2 }}>
                Pricing
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="costPrice"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Cost Price *"
                    type="number"
                    InputProps={{ inputProps: { min: 0, step: 0.01 } }}
                    error={!!errors.costPrice}
                    helperText={errors.costPrice?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="sellingPrice"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Selling Price *"
                    type="number"
                    InputProps={{ inputProps: { min: 0, step: 0.01 } }}
                    error={!!errors.sellingPrice}
                    helperText={errors.sellingPrice?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="taxRate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Tax Rate"
                    type="number"
                    InputProps={{ inputProps: { min: 0, max: 1, step: 0.01 } }}
                    error={!!errors.taxRate}
                    helperText={errors.taxRate?.message || 'Enter as decimal (e.g., 0.19 for 19%)'}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="condition"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.condition}>
                    <InputLabel>Condition</InputLabel>
                    <Select {...field} label="Condition" disabled={loading}>
                      <MenuItem value="new">New</MenuItem>
                      <MenuItem value="open_box">Open Box</MenuItem>
                      <MenuItem value="refurbished">Refurbished</MenuItem>
                      <MenuItem value="used">Used</MenuItem>
                    </Select>
                    {errors.condition && (
                      <FormHelperText>{errors.condition.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
            </Grid>

            {/* Inventory Settings */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight="600" sx={{ mt: 2 }}>
                Inventory Settings
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="minStockLevel"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Minimum Stock Level"
                    type="number"
                    InputProps={{ inputProps: { min: 0 } }}
                    error={!!errors.minStockLevel}
                    helperText={errors.minStockLevel?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="reorderQuantity"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Reorder Quantity"
                    type="number"
                    InputProps={{ inputProps: { min: 0 } }}
                    error={!!errors.reorderQuantity}
                    helperText={errors.reorderQuantity?.message}
                    disabled={loading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="trackSerial"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        {...field}
                        checked={field.value}
                        disabled={loading}
                      />
                    }
                    label="Track Serial Numbers"
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="trackWarranty"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        {...field}
                        checked={field.value}
                        disabled={loading}
                      />
                    }
                    label="Track Warranty"
                  />
                )}
              />
            </Grid>

            {trackWarranty && (
              <Grid item xs={12} sm={6}>
                <Controller
                  name="warrantyMonths"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Warranty Period (Months)"
                      type="number"
                      InputProps={{ inputProps: { min: 0 } }}
                      error={!!errors.warrantyMonths}
                      helperText={errors.warrantyMonths?.message}
                      disabled={loading}
                    />
                  )}
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        {...field}
                        checked={field.value}
                        disabled={loading}
                      />
                    }
                    label="Active"
                  />
                )}
              />
            </Grid>

            {/* Specifications */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight="600" sx={{ mt: 2 }}>
                Specifications
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12}>
              <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Grid container spacing={2} alignItems="flex-end">
                  <Grid item xs={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Key"
                      value={newSpecKey}
                      onChange={(e) => setNewSpecKey(e.target.value)}
                      disabled={loading}
                      placeholder="e.g., CPU"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Value"
                      value={newSpecValue}
                      onChange={(e) => setNewSpecValue(e.target.value)}
                      disabled={loading}
                      placeholder="e.g., Intel Core i7"
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<Add />}
                      onClick={handleAddSpecification}
                      disabled={loading || !newSpecKey.trim() || !newSpecValue.trim()}
                    >
                      Add
                    </Button>
                  </Grid>
                </Grid>
              </Paper>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {specifications.map((spec) => (
                  <Chip
                    key={spec.key}
                    label={`${spec.key}: ${spec.value}`}
                    onDelete={() => handleRemoveSpecification(spec.key)}
                    disabled={loading}
                  />
                ))}
              </Box>
            </Grid>

            {/* Images */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom fontWeight="600" sx={{ mt: 2 }}>
                Images
              </Typography>
              <Divider sx={{ mb: 2 }} />
            </Grid>

            <Grid item xs={12}>
              <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Grid container spacing={2} alignItems="flex-end">
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Image URL"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      disabled={loading}
                      placeholder="https://example.com/image.jpg"
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Alt Text"
                      value={newImageAlt}
                      onChange={(e) => setNewImageAlt(e.target.value)}
                      disabled={loading}
                      placeholder="Product image"
                    />
                  </Grid>
                  <Grid item xs={2}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<Add />}
                      onClick={handleAddImage}
                      disabled={loading || !newImageUrl.trim()}
                    >
                      Add
                    </Button>
                  </Grid>
                </Grid>
              </Paper>

              <Grid container spacing={2}>
                {images.map((image, index) => (
                  <Grid item xs={6} sm={4} md={3} key={index}>
                    <Paper variant="outlined" sx={{ position: 'relative', overflow: 'hidden' }}>
                      <img
                        src={image.url}
                        alt={image.altText || `Product image ${index + 1}`}
                        style={{
                          width: '100%',
                          height: 120,
                          objectFit: 'cover',
                        }}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iODAiPjxyZWN0IGZpbGw9IiNlMGUwZTAiIHdpZHRoPSIxMjAiIGhlaWdodD0iODAiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzk5OSI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+';
                        }}
                      />
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleRemoveImage(index)}
                        disabled={loading}
                        sx={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          bgcolor: 'rgba(255,255,255,0.8)',
                          '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
                        }}
                        aria-label={`Remove image ${index + 1}`}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                      <Typography variant="caption" sx={{ p: 1, display: 'block' }}>
                        {image.altText || `Image ${index + 1}`}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit(handleFormSubmit)}
          disabled={loading}
        >
          {product ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
