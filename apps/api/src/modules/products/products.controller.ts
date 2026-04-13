import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  ParseIntPipe,
  DefaultValuePipe,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
  ProductCondition,
  SearchField,
  ProductSortField,
  SortOrder,
  CreateRamSlotDto,
  UpdateRamSlotDto,
  CreateStorageSlotDto,
  UpdateStorageSlotDto,
  CreateCpuDto,
  CreateDisplayDto,
  CreateGpuDto,
  CreateConnectivityDto,
  CreateBatteryDto,
  GenerateProductSummaryDto,
  CompareProductsDto,
} from './dto';

@ApiTags('Products')
@ApiBearerAuth()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ==========================================================================
  // LIST ALL PRODUCTS
  // ==========================================================================

  @Get()
  @ApiOperation({
    summary: 'Get all products',
    description: 'Retrieve a paginated list of products with optional filtering, sorting, and search.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (1-indexed)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (max 100)',
    example: 20,
  })
  @ApiQuery({
    name: 'category',
    required: false,
    type: String,
    description: 'Filter by category ID',
  })
  @ApiQuery({
    name: 'brand',
    required: false,
    type: String,
    description: 'Filter by brand ID',
  })
  @ApiQuery({
    name: 'condition',
    required: false,
    enum: ProductCondition,
    description: 'Filter by product condition',
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    type: Number,
    description: 'Minimum price filter',
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    type: Number,
    description: 'Maximum price filter',
  })
  @ApiQuery({
    name: 'query',
    required: false,
    type: String,
    description: 'Search query text',
  })
  @ApiQuery({
    name: 'searchFields',
    required: false,
    enum: SearchField,
    isArray: true,
    description: 'Fields to search in',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ProductSortField,
    description: 'Sort field',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    enum: SortOrder,
    description: 'Sort order',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    type: Boolean,
    description: 'Filter by active status',
  })
  @ApiResponse({
    status: 200,
    description: 'Products retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/Product' },
        },
        meta: {
          type: 'object',
          properties: {
            total: { type: 'number' },
            page: { type: 'number' },
            limit: { type: 'number' },
            totalPages: { type: 'number' },
            hasNextPage: { type: 'boolean' },
            hasPreviousPage: { type: 'boolean' },
          },
        },
      },
    },
  })
  async findAll(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(query);
  }

  // ==========================================================================
  // GET LOW STOCK PRODUCTS
  // ==========================================================================

  @Get('low-stock')
  @ApiOperation({
    summary: 'Get low stock products',
    description: 'Retrieve products that are below their minimum stock level.',
  })
  @ApiResponse({
    status: 200,
    description: 'Low stock products retrieved successfully',
  })
  async getLowStock() {
    return this.productsService.getLowStock();
  }

  // ==========================================================================
  // GET OUT OF STOCK PRODUCTS
  // ==========================================================================

  @Get('out-of-stock')
  @ApiOperation({
    summary: 'Get out of stock products',
    description: 'Retrieve products that have zero inventory.',
  })
  @ApiResponse({
    status: 200,
    description: 'Out of stock products retrieved successfully',
  })
  async getOutOfStock() {
    return this.productsService.getOutOfStock();
  }

  // ==========================================================================
  // COMPARE PRODUCTS
  // ==========================================================================

  @Post('compare')
  @ApiOperation({
    summary: 'Compare products',
    description: 'Compare multiple products side by side. Provide 2-5 product IDs to compare.',
  })
  @ApiBody({
    type: CompareProductsDto,
    description: 'Product IDs to compare',
    examples: {
      example: {
        summary: 'Compare 3 Products',
        value: {
          productIds: [
            'uuid-1',
            'uuid-2',
            'uuid-3',
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Products comparison retrieved successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid number of products (must be 2-5)',
  })
  async compareProducts(@Body() dto: CompareProductsDto) {
    if (!dto.productIds || dto.productIds.length < 2) {
      throw new BadRequestException('Please provide at least 2 product IDs to compare');
    }
    if (dto.productIds.length > 5) {
      throw new BadRequestException('Maximum 5 products can be compared at once');
    }
    return this.productsService.compareProducts(dto.productIds);
  }

  // ==========================================================================
  // SEARCH PRODUCTS
  // ==========================================================================

  @Get('search')
  @ApiOperation({
    summary: 'Search products',
    description: 'Search products by name, SKU, barcode, or description.',
  })
  @ApiQuery({
    name: 'q',
    required: true,
    type: String,
    description: 'Search query',
    example: 'gaming laptop',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum results to return',
    example: 20,
  })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
  })
  async search(
    @Query('q') query: string,
    @Query('limit', new DefaultValuePipe(20), new ParseIntPipe()) limit: number,
  ) {
    return this.productsService.search(query, limit);
  }

  // ==========================================================================
  // GET PRODUCT BY ID
  // ==========================================================================

  @Get(':id')
  @ApiOperation({
    summary: 'Get product by ID',
    description: 'Retrieve a single product with all its details, specifications, and images.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Product retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productsService.findOne(id);
  }

  // ==========================================================================
  // CREATE PRODUCT
  // ==========================================================================

  @Post()
  @ApiOperation({
    summary: 'Create product',
    description: 'Create a new product with optional specifications and images.',
  })
  @ApiBody({
    type: CreateProductDto,
    description: 'Product creation data',
    examples: {
      basic: {
        summary: 'Basic Product',
        value: {
          name: 'Gaming Laptop XYZ',
          sku: 'LAP-XYZ-001',
          costPrice: 899.99,
          sellingPrice: 1299.99,
          categoryId: 'category-uuid',
          brandId: 'brand-uuid',
        },
      },
      complete: {
        summary: 'Complete Product with Specs and Images',
        value: {
          name: 'Gaming Laptop XYZ Pro',
          sku: 'LAP-XYZ-PRO-001',
          barcode: '1234567890123',
          description: 'High-performance gaming laptop',
          categoryId: 'category-uuid',
          brandId: 'brand-uuid',
          costPrice: 1199.99,
          sellingPrice: 1699.99,
          taxRate: 0.19,
          trackSerial: true,
          trackWarranty: true,
          warrantyMonths: 24,
          minStockLevel: 5,
          reorderQuantity: 10,
          condition: 'new',
          specifications: [
            { key: 'CPU', value: 'Intel Core i7-13700H' },
            { key: 'RAM', value: '32GB DDR5' },
            { key: 'Storage', value: '1TB NVMe SSD' },
            { key: 'GPU', value: 'NVIDIA RTX 4070' },
          ],
          images: [
            { url: 'https://example.com/image1.jpg', altText: 'Front view', position: 0 },
            { url: 'https://example.com/image2.jpg', altText: 'Side view', position: 1 },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Product created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: 409,
    description: 'Product with SKU or barcode already exists',
  })
  async create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  // ==========================================================================
  // UPDATE PRODUCT
  // ==========================================================================

  @Put(':id')
  @ApiOperation({
    summary: 'Update product',
    description: 'Update an existing product. All fields are optional.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: UpdateProductDto,
    description: 'Product update data (all fields optional)',
  })
  @ApiResponse({
    status: 200,
    description: 'Product updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Product with SKU or barcode already exists',
  })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  // ==========================================================================
  // DELETE PRODUCT (SOFT DELETE)
  // ==========================================================================

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete product',
    description: 'Soft delete a product (sets isActive to false).',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Product deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    await this.productsService.remove(id);
  }

  // ==========================================================================
  // GET PRODUCT SPECIFICATIONS
  // ==========================================================================

  @Get(':id/specs')
  @ApiOperation({
    summary: 'Get product specifications',
    description: 'Retrieve all specifications for a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Specifications retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async getSpecifications(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productsService.getSpecifications(id);
  }

  // ==========================================================================
  // ADD SPECIFICATION
  // ==========================================================================

  @Post(':id/specs')
  @ApiOperation({
    summary: 'Add product specification',
    description: 'Add a new specification to a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['key', 'value'],
      properties: {
        key: {
          type: 'string',
          description: 'Specification key (e.g., CPU, RAM)',
          example: 'CPU',
        },
        value: {
          type: 'string',
          description: 'Specification value',
          example: 'Intel Core i7-13700H',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Specification added successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Specification key already exists',
  })
  async addSpecification(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body('key') key: string,
    @Body('value') value: string,
  ) {
    return this.productsService.addSpecification(id, key, value);
  }

  // ==========================================================================
  // REMOVE SPECIFICATION
  // ==========================================================================

  @Delete(':id/specs/:key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove product specification',
    description: 'Remove a specification from a product by key.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiParam({
    name: 'key',
    required: true,
    type: String,
    description: 'Specification key to remove',
    example: 'CPU',
  })
  @ApiResponse({
    status: 204,
    description: 'Specification removed successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product or specification not found',
  })
  async removeSpecification(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('key') key: string,
  ) {
    return this.productsService.removeSpecification(id, key);
  }

  // ==========================================================================
  // GET PRODUCT IMAGES
  // ==========================================================================

  @Get(':id/images')
  @ApiOperation({
    summary: 'Get product images',
    description: 'Retrieve all images for a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Images retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async getImages(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productsService.getImages(id);
  }

  // ==========================================================================
  // ADD IMAGE
  // ==========================================================================

  @Post(':id/images')
  @ApiOperation({
    summary: 'Add product image',
    description: 'Add a new image to a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['url'],
      properties: {
        url: {
          type: 'string',
          description: 'Image URL',
          example: 'https://example.com/product-image.jpg',
        },
        altText: {
          type: 'string',
          description: 'Alternative text for the image',
          example: 'Product front view',
        },
        position: {
          type: 'number',
          description: 'Display position (0-indexed)',
          example: 0,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Image added successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async addImage(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body('url') url: string,
    @Body('altText') altText: string,
    @Body('position') position: number,
  ) {
    return this.productsService.addImage(id, url, position, altText);
  }

  // ==========================================================================
  // REMOVE IMAGE
  // ==========================================================================

  @Delete(':id/images/:imageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove product image',
    description: 'Remove an image from a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiParam({
    name: 'imageId',
    required: true,
    type: String,
    description: 'Image UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Image removed successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product or image not found',
  })
  async removeImage(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('imageId', new ParseUUIDPipe()) imageId: string,
  ) {
    return this.productsService.removeImage(imageId);
  }

  // ==========================================================================
  // GET PRODUCTS BY CATEGORY
  // ==========================================================================

  @Get('category/:categoryId')
  @ApiOperation({
    summary: 'Get products by category',
    description: 'Retrieve all products in a specific category.',
  })
  @ApiParam({
    name: 'categoryId',
    required: true,
    type: String,
    description: 'Category UUID',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({
    status: 200,
    description: 'Products retrieved successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Category not found',
  })
  async findByCategory(
    @Param('categoryId', new ParseUUIDPipe()) categoryId: string,
    @Query('page', new DefaultValuePipe(1), new ParseIntPipe()) page: number,
    @Query('limit', new DefaultValuePipe(20), new ParseIntPipe()) limit: number,
  ) {
    return this.productsService.findByCategory(categoryId, page, limit);
  }

  // ==========================================================================
  // GET PRODUCTS BY BRAND
  // ==========================================================================

  @Get('brand/:brandId')
  @ApiOperation({
    summary: 'Get products by brand',
    description: 'Retrieve all products from a specific brand.',
  })
  @ApiParam({
    name: 'brandId',
    required: true,
    type: String,
    description: 'Brand UUID',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page',
    example: 20,
  })
  @ApiResponse({
    status: 200,
    description: 'Products retrieved successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Brand not found',
  })
  async findByBrand(
    @Param('brandId', new ParseUUIDPipe()) brandId: string,
    @Query('page', new DefaultValuePipe(1), new ParseIntPipe()) page: number,
    @Query('limit', new DefaultValuePipe(20), new ParseIntPipe()) limit: number,
  ) {
    return this.productsService.findByBrand(brandId, page, limit);
  }

  // ==========================================================================
  // DETAILED SPECIFICATIONS ENDPOINTS
  // ==========================================================================

  @Get(':id/specs/detailed')
  @ApiOperation({
    summary: 'Get detailed product specifications',
    description: 'Retrieve all detailed specifications for a product including RAM slots, storage slots, CPU, display, GPU, connectivity, and battery.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Detailed specifications retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async getDetailedSpecs(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productsService.getDetailedSpecs(id);
  }

  @Put(':id/ram-slots')
  @ApiOperation({
    summary: 'Add or update RAM slot',
    description: 'Add a new RAM slot or update an existing one for a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: CreateRamSlotDto,
    description: 'RAM slot data',
    examples: {
      example: {
        summary: 'Add 16GB DDR5 RAM in slot 1',
        value: {
          slotNumber: 1,
          capacity: 16,
          type: 'DDR5',
          speed: 4800,
          brand: 'Corsair',
          model: 'Vengeance RGB',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'RAM slot added/updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'RAM slot already exists',
  })
  async addRamSlot(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateRamSlotDto,
  ) {
    // Check if slot exists and update, otherwise create
    try {
      return await this.productsService.updateRamSlot(id, dto.slotNumber, dto);
    } catch (e) {
      if (e.name === 'NotFoundException') {
        return this.productsService.addRamSlot(id, dto);
      }
      throw e;
    }
  }

  @Put(':id/storage-slots')
  @ApiOperation({
    summary: 'Add or update storage slot',
    description: 'Add a new storage slot or update an existing one for a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: CreateStorageSlotDto,
    description: 'Storage slot data',
    examples: {
      example: {
        summary: 'Add 1TB NVMe SSD in slot 1',
        value: {
          slotNumber: 1,
          type: 'M.2 NVMe',
          capacity: 1000,
          brand: 'Samsung',
          model: '980 PRO',
          speed: 7000,
          interface: 'PCIe 4.0',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Storage slot added/updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Storage slot already exists',
  })
  async addStorageSlot(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateStorageSlotDto,
  ) {
    try {
      return await this.productsService.updateStorageSlot(id, dto.slotNumber, dto);
    } catch (e) {
      if (e.name === 'NotFoundException') {
        return this.productsService.addStorageSlot(id, dto);
      }
      throw e;
    }
  }

  @Post(':id/cpu')
  @ApiOperation({
    summary: 'Add CPU details',
    description: 'Add CPU specifications to a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: CreateCpuDto,
    description: 'CPU details',
    examples: {
      example: {
        summary: 'Intel Core i7-13700K',
        value: {
          brand: 'Intel',
          model: 'Core i7-13700K',
          generation: '13th Gen',
          cores: 16,
          threads: 24,
          baseClock: 3.4,
          boostClock: 5.4,
          cache: 30,
          tdp: 125,
          socket: 'LGA1700',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'CPU details added successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'CPU details already exist',
  })
  async addCpu(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateCpuDto,
  ) {
    return this.productsService.addCpu(id, dto);
  }

  @Post(':id/display')
  @ApiOperation({
    summary: 'Add display details',
    description: 'Add display specifications to a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: CreateDisplayDto,
    description: 'Display details',
    examples: {
      example: {
        summary: '15.6" FHD 144Hz IPS',
        value: {
          size: 15.6,
          resolution: '1920x1080',
          type: 'IPS',
          refreshRate: 144,
          brightness: 300,
          colorGamut: '100% sRGB',
          touchScreen: false,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Display details added successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Display details already exist',
  })
  async addDisplay(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateDisplayDto,
  ) {
    return this.productsService.addDisplay(id, dto);
  }

  @Post(':id/gpu')
  @ApiOperation({
    summary: 'Add GPU details',
    description: 'Add GPU specifications to a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: CreateGpuDto,
    description: 'GPU details',
    examples: {
      example: {
        summary: 'NVIDIA RTX 4070',
        value: {
          brand: 'NVIDIA',
          model: 'RTX 4070',
          vram: 12,
          vramType: 'GDDR6X',
          busWidth: 192,
          baseClock: 1920,
          boostClock: 2475,
          cudaCores: 5888,
          tdp: 200,
          outputs: 'HDMI 2.1, DisplayPort 1.4',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'GPU details added successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'GPU details already exist',
  })
  async addGpu(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateGpuDto,
  ) {
    return this.productsService.addGpu(id, dto);
  }

  @Post(':id/connectivity')
  @ApiOperation({
    summary: 'Add connectivity details',
    description: 'Add connectivity specifications to a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: CreateConnectivityDto,
    description: 'Connectivity details',
    examples: {
      example: {
        summary: 'Wi-Fi 6E, Bluetooth 5.3',
        value: {
          wifi: 'Wi-Fi 6E',
          bluetooth: 'Bluetooth 5.3',
          ethernet: 'Gigabit Ethernet',
          usbPorts: '2x USB-A 3.2, 2x USB-C',
          hdmiPorts: 2,
          displayPorts: 2,
          audioJack: true,
          sdCardSlot: false,
          thunderbolt: 2,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Connectivity details added successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Connectivity details already exist',
  })
  async addConnectivity(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateConnectivityDto,
  ) {
    return this.productsService.addConnectivity(id, dto);
  }

  @Post(':id/battery')
  @ApiOperation({
    summary: 'Add battery details',
    description: 'Add battery specifications to a product.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: CreateBatteryDto,
    description: 'Battery details',
    examples: {
      example: {
        summary: '90Wh Li-Ion Battery',
        value: {
          capacity: 90,
          type: 'Li-Ion',
          cells: 6,
          voltage: 11.4,
          removable: false,
          fastCharging: true,
          chargingWatts: 100,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Battery details added successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Battery details already exist',
  })
  async addBattery(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateBatteryDto,
  ) {
    return this.productsService.addBattery(id, dto);
  }

  @Post(':id/generate-summary')
  @ApiOperation({
    summary: 'Generate product summary',
    description: 'Generate a human-readable summary from detailed specifications.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Product UUID',
  })
  @ApiBody({
    type: GenerateProductSummaryDto,
    description: 'Summary generation options',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Summary generated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  async generateSummary(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto?: GenerateProductSummaryDto,
  ) {
    return this.productsService.generateProductSummary(id, dto);
  }
}
