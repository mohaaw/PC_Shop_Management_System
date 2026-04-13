import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
  ProductCondition,
  SearchField,
  ProductSortField,
  SortOrder,
} from './dto';

/**
 * Exception thrown when a product is not found
 */
export class ProductNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Product with ID "${id}" not found`);
  }
}

/**
 * Exception thrown when a product SKU already exists
 */
export class ProductSkuExistsException extends ConflictException {
  constructor(sku: string) {
    super(`Product with SKU "${sku}" already exists`);
  }
}

/**
 * Exception thrown when a product barcode already exists
 */
export class ProductBarcodeExistsException extends ConflictException {
  constructor(barcode: string) {
    super(`Product with barcode "${barcode}" already exists`);
  }
}

/**
 * Exception thrown when a specification key already exists
 */
export class SpecificationExistsException extends ConflictException {
  constructor(key: string) {
    super(`Specification with key "${key}" already exists for this product`);
  }
}

/**
 * Exception thrown when an image is not found
 */
export class ProductImageNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Product image with ID "${id}" not found`);
  }
}

@Injectable()
export class ProductsService {
  private readonly DEFAULT_PAGE = 1;
  private readonly DEFAULT_LIMIT = 20;

  constructor(private prisma: PrismaService) {}

  // ==========================================================================
  // FIND ALL PRODUCTS
  // ==========================================================================

  /**
   * Get all products with pagination, filtering, and sorting
   */
  async findAll(query: ProductQueryDto) {
    const {
      page = this.DEFAULT_PAGE,
      limit = this.DEFAULT_LIMIT,
      category,
      brand,
      condition,
      minPrice,
      maxPrice,
      query: searchQuery,
      searchFields,
      sortBy = ProductSortField.CREATED_AT,
      sortOrder = SortOrder.DESC,
      isActive = true,
      lowStock,
      outOfStock,
      includeSpecs = true,
      includeImages = true,
    } = query;

    const skip = (page - 1) * limit;
    const where: any = {};

    // Active status filter
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    // Category filter
    if (category) {
      where.categoryId = category;
    }

    // Brand filter
    if (brand) {
      where.brandId = brand;
    }

    // Condition filter
    if (condition) {
      where.condition = condition;
    }

    // Price range filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.sellingPrice = {};
      if (minPrice !== undefined) {
        where.sellingPrice.gte = minPrice;
      }
      if (maxPrice !== undefined) {
        where.sellingPrice.lte = maxPrice;
      }
    }

    // Search query
    if (searchQuery) {
      const fields = searchFields || [
        SearchField.NAME,
        SearchField.SKU,
        SearchField.BARCODE,
        SearchField.DESCRIPTION,
      ];

      const searchConditions: any[] = [];

      if (fields.includes(SearchField.NAME)) {
        searchConditions.push({ name: { contains: searchQuery } });
      }
      if (fields.includes(SearchField.SKU)) {
        searchConditions.push({ sku: { contains: searchQuery } });
      }
      if (fields.includes(SearchField.BARCODE)) {
        searchConditions.push({ barcode: { contains: searchQuery } });
      }
      if (fields.includes(SearchField.DESCRIPTION)) {
        searchConditions.push({ description: { contains: searchQuery } });
      }

      where.OR = searchConditions;
    }

    // Low stock filter - requires inventory join
    if (lowStock) {
      where.inventory = {
        some: {
          quantity: {
            lte: this.prisma.product.fields.minStockLevel,
          },
        },
      };
    }

    // Out of stock filter
    if (outOfStock) {
      where.inventory = {
        some: {
          quantity: 0,
        },
      };
    }

    // Build include object
    const include: any = {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      brand: {
        select: {
          id: true,
          name: true,
          slug: true,
          logoUrl: true,
        },
      },
      _count: {
        select: {
          saleItems: true,
        },
      },
    };

    // Conditionally include specs and images
    if (includeSpecs) {
      include.specifications = {
        select: {
          id: true,
          key: true,
          value: true,
        },
      };
    }

    if (includeImages) {
      include.images = {
        select: {
          id: true,
          url: true,
          altText: true,
          position: true,
        },
        orderBy: {
          position: 'asc',
        },
      };
    }

    // Execute queries in parallel
    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include,
        orderBy: {
          [sortBy]: sortOrder,
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    // Transform products to include inventory quantity
    const productsWithInventory = await Promise.all(
      products.map(async (product) => {
        const inventory = await this.prisma.inventory.findMany({
          where: { productId: product.id },
          select: {
            locationId: true,
            quantity: true,
            reservedQuantity: true,
            location: {
              select: {
                name: true,
                code: true,
              },
            },
          },
        });

        const totalQuantity = inventory.reduce((sum, inv) => sum + inv.quantity, 0);
        const totalReserved = inventory.reduce((sum, inv) => sum + inv.reservedQuantity, 0);

        return {
          ...product,
          inventory: {
            totalQuantity,
            totalReserved,
            availableQuantity: totalQuantity - totalReserved,
            locations: inventory,
          },
        };
      }),
    );

    return {
      data: productsWithInventory,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  // ==========================================================================
  // FIND ONE PRODUCT
  // ==========================================================================

  /**
   * Get a single product by ID with all relations
   */
  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            isActive: true,
          },
        },
        brand: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            logoUrl: true,
            website: true,
            isActive: true,
          },
        },
        specifications: {
          select: {
            id: true,
            key: true,
            value: true,
          },
          orderBy: {
            key: 'asc',
          },
        },
        images: {
          select: {
            id: true,
            url: true,
            altText: true,
            position: true,
          },
          orderBy: {
            position: 'asc',
          },
        },
        serialNumbers: {
          select: {
            id: true,
            serialNumber: true,
            status: true,
            warrantyStart: true,
            warrantyEnd: true,
          },
        },
        inventory: {
          include: {
            location: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
            bin: {
              select: {
                id: true,
                code: true,
              },
            },
          },
        },
        discountProducts: {
          include: {
            discount: {
              select: {
                id: true,
                name: true,
                code: true,
                type: true,
                value: true,
                isActive: true,
                startDate: true,
                endDate: true,
              },
            },
          },
        },
      },
    });

    if (!product) {
      throw new ProductNotFoundException(id);
    }

    // Calculate total inventory
    const totalQuantity = product.inventory.reduce((sum, inv) => sum + inv.quantity, 0);
    const totalReserved = product.inventory.reduce((sum, inv) => sum + inv.reservedQuantity, 0);

    return {
      ...product,
      inventory: {
        totalQuantity,
        totalReserved,
        availableQuantity: totalQuantity - totalReserved,
        locations: product.inventory,
      },
      isLowStock: totalQuantity <= product.minStockLevel,
      isOutOfStock: totalQuantity === 0,
    };
  }

  // ==========================================================================
  // CREATE PRODUCT
  // ==========================================================================

  /**
   * Create a new product with specifications and images
   */
  async create(createProductDto: CreateProductDto) {
    const {
      specifications,
      images,
      ...productData
    } = createProductDto;

    // Check for duplicate SKU
    const existingSku = await this.prisma.product.findUnique({
      where: { sku: productData.sku || '' },
    });

    if (existingSku && productData.sku) {
      throw new ProductSkuExistsException(productData.sku);
    }

    // Check for duplicate barcode if provided
    if (productData.barcode) {
      const existingBarcode = await this.prisma.product.findUnique({
        where: { barcode: productData.barcode },
      });

      if (existingBarcode) {
        throw new ProductBarcodeExistsException(productData.barcode);
      }
    }

    // Verify category exists if provided
    if (productData.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: productData.categoryId },
      });

      if (!category) {
        throw new BadRequestException(`Category with ID "${productData.categoryId}" not found`);
      }
    }

    // Verify brand exists if provided
    if (productData.brandId) {
      const brand = await this.prisma.brand.findUnique({
        where: { id: productData.brandId },
      });

      if (!brand) {
        throw new BadRequestException(`Brand with ID "${productData.brandId}" not found`);
      }
    }

    // Create product with transaction
    return this.prisma.$transaction(async (tx) => {
      // Create the product
      const product = await tx.product.create({
        data: {
          name: productData.name ?? 'Unnamed Product',
          description: productData.description,
          sku: productData.sku ?? `SKU-${Date.now()}`,
          barcode: productData.barcode,
          categoryId: productData.categoryId,
          brandId: productData.brandId,
          costPrice: productData.costPrice ?? 0,
          sellingPrice: productData.sellingPrice ?? 0,
          taxRate: productData.taxRate ?? 0,
          trackSerial: productData.trackSerial ?? false,
          trackWarranty: productData.trackWarranty ?? false,
          warrantyMonths: productData.warrantyMonths ?? 0,
          minStockLevel: productData.minStockLevel ?? 0,
          reorderQuantity: productData.reorderQuantity ?? 0,
          condition: productData.condition ?? ProductCondition.NEW,
        },
        include: {
          category: true,
          brand: true,
        },
      });

      // Create specifications if provided
      if (specifications && specifications.length > 0) {
        await tx.productSpecification.createMany({
          data: specifications.map((spec) => ({
            productId: product.id,
            key: spec.key ?? '',
            value: spec.value ?? '',
          })),
        });
      }

      // Create images if provided
      if (images && images.length > 0) {
        await tx.productImage.createMany({
          data: images.map((img, index) => ({
            productId: product.id,
            url: img.url ?? '',
            altText: img.altText,
            position: img.position ?? index,
          })),
        });
      }

      // Create default inventory record (for default location)
      // Get or create default location
      let defaultLocation = await tx.location.findFirst({
        where: { code: 'DEFAULT' },
      });

      if (!defaultLocation) {
        defaultLocation = await tx.location.create({
          data: {
            name: 'Default Location',
            code: 'DEFAULT',
            isActive: true,
          },
        });
      }

      // Create inventory record with 0 initial quantity
      await tx.inventory.create({
        data: {
          productId: product.id,
          locationId: defaultLocation.id,
          quantity: 0,
          reservedQuantity: 0,
        },
      });

      return product;
    });
  }

  // ==========================================================================
  // UPDATE PRODUCT
  // ==========================================================================

  /**
   * Update an existing product
   */
  async update(id: string, updateProductDto: UpdateProductDto) {
    const {
      specifications,
      images,
      ...productData
    } = updateProductDto;

    // Verify product exists
    const existingProduct = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      throw new ProductNotFoundException(id);
    }

    // Check for duplicate SKU if changing
    if (productData.sku && productData.sku !== existingProduct.sku) {
      const existingSku = await this.prisma.product.findUnique({
        where: { sku: productData.sku },
      });

      if (existingSku) {
        throw new ProductSkuExistsException(productData.sku);
      }
    }

    // Check for duplicate barcode if changing
    if (productData.barcode && productData.barcode !== existingProduct.barcode) {
      const existingBarcode = await this.prisma.product.findUnique({
        where: { barcode: productData.barcode },
      });

      if (existingBarcode) {
        throw new ProductBarcodeExistsException(productData.barcode);
      }
    }

    // Verify category exists if changing
    if (productData.categoryId && productData.categoryId !== existingProduct.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: productData.categoryId },
      });

      if (!category) {
        throw new BadRequestException(`Category with ID "${productData.categoryId}" not found`);
      }
    }

    // Verify brand exists if changing
    if (productData.brandId && productData.brandId !== existingProduct.brandId) {
      const brand = await this.prisma.brand.findUnique({
        where: { id: productData.brandId },
      });

      if (!brand) {
        throw new BadRequestException(`Brand with ID "${productData.brandId}" not found`);
      }
    }

    // Update product with transaction
    return this.prisma.$transaction(async (tx) => {
      // Update the product
      const product = await tx.product.update({
        where: { id },
        data: productData,
        include: {
          category: true,
          brand: true,
        },
      });

      // Update specifications if provided
      if (specifications && specifications.length > 0) {
        // Delete existing specifications
        await tx.productSpecification.deleteMany({
          where: { productId: id },
        });

        // Create new specifications
        await tx.productSpecification.createMany({
          data: specifications.map((spec) => ({
            productId: id,
            key: spec.key ?? '',
            value: spec.value ?? '',
          })),
        });
      }

      // Update images if provided
      if (images && images.length > 0) {
        // Delete existing images
        await tx.productImage.deleteMany({
          where: { productId: id },
        });

        // Create new images
        await tx.productImage.createMany({
          data: images.map((img, index) => ({
            productId: id,
            url: img.url ?? '',
            altText: img.altText,
            position: img.position ?? index,
          })),
        });
      }

      return product;
    });
  }

  // ==========================================================================
  // REMOVE PRODUCT (SOFT DELETE)
  // ==========================================================================

  /**
   * Soft delete a product (set isActive to false)
   */
  async remove(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new ProductNotFoundException(id);
    }

    // Check if product has been sold
    const salesCount = await this.prisma.saleItem.count({
      where: { productId: id },
    });

    if (salesCount > 0) {
      // Product has sales history - soft delete only
      return this.prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
    }

    // No sales history - can hard delete
    // But we'll still soft delete for audit purposes
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // ==========================================================================
  // FIND BY CATEGORY
  // ==========================================================================

  /**
   * Get all products in a category
   */
  async findByCategory(categoryId: string, page: number = 1, limit: number = 20) {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new BadRequestException(`Category with ID "${categoryId}" not found`);
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where: {
          categoryId,
          isActive: true,
        },
        skip,
        take: limit,
        include: {
          brand: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          specifications: {
            select: {
              key: true,
              value: true,
            },
            take: 5,
          },
          images: {
            select: {
              url: true,
              position: true,
            },
            orderBy: { position: 'asc' },
            take: 1,
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.product.count({
        where: {
          categoryId,
          isActive: true,
        },
      }),
    ]);

    return {
      category: {
        id: category.id,
        name: category.name,
        slug: category.slug,
      },
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ==========================================================================
  // FIND BY BRAND
  // ==========================================================================

  /**
   * Get all products from a brand
   */
  async findByBrand(brandId: string, page: number = 1, limit: number = 20) {
    const brand = await this.prisma.brand.findUnique({
      where: { id: brandId },
    });

    if (!brand) {
      throw new BadRequestException(`Brand with ID "${brandId}" not found`);
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where: {
          brandId,
          isActive: true,
        },
        skip,
        take: limit,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          specifications: {
            select: {
              key: true,
              value: true,
            },
            take: 5,
          },
          images: {
            select: {
              url: true,
              position: true,
            },
            orderBy: { position: 'asc' },
            take: 1,
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.product.count({
        where: {
          brandId,
          isActive: true,
        },
      }),
    ]);

    return {
      brand: {
        id: brand.id,
        name: brand.name,
        slug: brand.slug,
      },
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ==========================================================================
  // SEARCH PRODUCTS
  // ==========================================================================

  /**
   * Search products by name, SKU, or barcode
   */
  async search(query: string, limit: number = 20) {
    if (!query || query.trim().length === 0) {
      throw new BadRequestException('Search query cannot be empty');
    }

    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: query } },
          { sku: { contains: query } },
          { barcode: { contains: query } },
          { description: { contains: query } },
        ],
      },
      take: limit,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        brand: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        images: {
          select: {
            url: true,
            position: true,
          },
          orderBy: { position: 'asc' },
          take: 1,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return products.map((product) => ({
      id: product.id,
      name: product.name,
      sku: product.sku,
      barcode: product.barcode,
      sellingPrice: product.sellingPrice,
      condition: product.condition,
      category: product.category,
      brand: product.brand,
      image: product.images[0]?.url || null,
    }));
  }

  // ==========================================================================
  // LOW STOCK PRODUCTS
  // ==========================================================================

  /**
   * Get products below minimum stock level
   */
  async getLowStock() {
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        brand: {
          select: {
            id: true,
            name: true,
          },
        },
        inventory: {
          include: {
            location: {
              select: {
                name: true,
                code: true,
              },
            },
          },
        },
      },
    });

    const lowStockProducts = products.filter((product) => {
      const totalQuantity = product.inventory.reduce((sum, inv) => sum + inv.quantity, 0);
      return totalQuantity <= product.minStockLevel && totalQuantity > 0;
    });

    return lowStockProducts.map((product) => {
      const totalQuantity = product.inventory.reduce((sum, inv) => sum + inv.quantity, 0);
      return {
        ...product,
        inventory: {
          totalQuantity,
          minStockLevel: product.minStockLevel,
          reorderQuantity: product.reorderQuantity,
          shortage: product.minStockLevel - totalQuantity,
        },
      };
    });
  }

  // ==========================================================================
  // OUT OF STOCK PRODUCTS
  // ==========================================================================

  /**
   * Get products with zero inventory
   */
  async getOutOfStock() {
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        brand: {
          select: {
            id: true,
            name: true,
          },
        },
        inventory: {
          include: {
            location: {
              select: {
                name: true,
                code: true,
              },
            },
          },
        },
      },
    });

    const outOfStockProducts = products.filter((product) => {
      const totalQuantity = product.inventory.reduce((sum, inv) => sum + inv.quantity, 0);
      return totalQuantity === 0;
    });

    return outOfStockProducts.map((product) => ({
      ...product,
      inventory: {
        totalQuantity: 0,
        minStockLevel: product.minStockLevel,
        reorderQuantity: product.reorderQuantity,
      },
    }));
  }

  // ==========================================================================
  // SPECIFICATION MANAGEMENT
  // ==========================================================================

  /**
   * Get all specifications for a product
   */
  async getSpecifications(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        sku: true,
        specifications: {
          select: {
            id: true,
            key: true,
            value: true,
          },
          orderBy: { key: 'asc' },
        },
      },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    return {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      specifications: product.specifications,
    };
  }

  /**
   * Add a specification to a product
   */
  async addSpecification(productId: string, key: string, value: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // Check if specification key already exists
    const existingSpec = await this.prisma.productSpecification.findUnique({
      where: {
        productId_key: {
          productId,
          key,
        },
      },
    });

    if (existingSpec) {
      throw new SpecificationExistsException(key);
    }

    const specification = await this.prisma.productSpecification.create({
      data: {
        productId,
        key,
        value,
      },
    });

    return specification;
  }

  /**
   * Remove a specification from a product
   */
  async removeSpecification(productId: string, key: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const specification = await this.prisma.productSpecification.findUnique({
      where: {
        productId_key: {
          productId,
          key,
        },
      },
    });

    if (!specification) {
      throw new NotFoundException(`Specification "${key}" not found for this product`);
    }

    await this.prisma.productSpecification.delete({
      where: {
        id: specification.id,
      },
    });

    return { message: `Specification "${key}" removed successfully` };
  }

  // ==========================================================================
  // DETAILED SPECIFICATIONS MANAGEMENT
  // ==========================================================================

  /**
   * Get detailed specifications for a product
   */
  async getDetailedSpecs(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        ramSlots: {
          orderBy: { slotNumber: 'asc' },
        },
        storageSlots: {
          orderBy: { slotNumber: 'asc' },
        },
        cpu: true,
        display: true,
        gpu: true,
        connectivity: true,
        battery: true,
        specifications: {
          select: {
            key: true,
            value: true,
          },
        },
      },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    return {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      basicSpecs: product.specifications,
      ramSlots: product.ramSlots,
      storageSlots: product.storageSlots,
      cpu: product.cpu,
      display: product.display,
      gpu: product.gpu,
      connectivity: product.connectivity,
      battery: product.battery,
      totalRam: product.ramSlots.reduce((sum, slot) => sum + slot.capacity, 0),
      totalStorage: product.storageSlots.reduce((sum, slot) => sum + slot.capacity, 0),
    };
  }

  /**
   * Add a RAM slot to a product
   */
  async addRamSlot(productId: string, data: {
    slotNumber: number;
    capacity: number;
    type: string;
    speed?: number;
    brand?: string;
    model?: string;
    isInstalled?: boolean;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // Check if slot already exists
    const existingSlot = await this.prisma.productRamSlot.findUnique({
      where: {
        productId_slotNumber: {
          productId,
          slotNumber: data.slotNumber,
        },
      },
    });

    if (existingSlot) {
      throw new ConflictException(`RAM slot ${data.slotNumber} already exists for this product`);
    }

    return this.prisma.productRamSlot.create({
      data: {
        productId,
        ...data,
      },
    });
  }

  /**
   * Update a RAM slot
   */
  async updateRamSlot(
    productId: string,
    slotNumber: number,
    data: {
      capacity?: number;
      type?: string;
      speed?: number;
      brand?: string;
      model?: string;
      isInstalled?: boolean;
    },
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const existingSlot = await this.prisma.productRamSlot.findUnique({
      where: {
        productId_slotNumber: {
          productId,
          slotNumber,
        },
      },
    });

    if (!existingSlot) {
      throw new NotFoundException(`RAM slot ${slotNumber} not found for this product`);
    }

    return this.prisma.productRamSlot.update({
      where: {
        productId_slotNumber: {
          productId,
          slotNumber,
        },
      },
      data,
    });
  }

  /**
   * Add a storage slot to a product
   */
  async addStorageSlot(productId: string, data: {
    slotNumber: number;
    type: string;
    capacity: number;
    brand?: string;
    model?: string;
    speed?: number;
    interface?: string;
    isInstalled?: boolean;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // Check if slot already exists
    const existingSlot = await this.prisma.productStorageSlot.findUnique({
      where: {
        productId_slotNumber: {
          productId,
          slotNumber: data.slotNumber,
        },
      },
    });

    if (existingSlot) {
      throw new ConflictException(`Storage slot ${data.slotNumber} already exists for this product`);
    }

    return this.prisma.productStorageSlot.create({
      data: {
        productId,
        ...data,
      },
    });
  }

  /**
   * Update a storage slot
   */
  async updateStorageSlot(
    productId: string,
    slotNumber: number,
    data: {
      type?: string;
      capacity?: number;
      brand?: string;
      model?: string;
      speed?: number;
      interface?: string;
      isInstalled?: boolean;
    },
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const existingSlot = await this.prisma.productStorageSlot.findUnique({
      where: {
        productId_slotNumber: {
          productId,
          slotNumber,
        },
      },
    });

    if (!existingSlot) {
      throw new NotFoundException(`Storage slot ${slotNumber} not found for this product`);
    }

    return this.prisma.productStorageSlot.update({
      where: {
        productId_slotNumber: {
          productId,
          slotNumber,
        },
      },
      data,
    });
  }

  /**
   * Add CPU details to a product
   */
  async addCpu(productId: string, data: {
    brand: string;
    model: string;
    generation?: string;
    cores?: number;
    threads?: number;
    baseClock?: number;
    boostClock?: number;
    cache?: number;
    tdp?: number;
    socket?: string;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // Check if CPU already exists
    const existingCpu = await this.prisma.productCpu.findUnique({
      where: { productId },
    });

    if (existingCpu) {
      throw new ConflictException('CPU details already exist for this product. Use update instead.');
    }

    return this.prisma.productCpu.create({
      data: {
        productId,
        ...data,
      },
    });
  }

  /**
   * Update CPU details
   */
  async updateCpu(productId: string, data: {
    brand?: string;
    model?: string;
    generation?: string;
    cores?: number;
    threads?: number;
    baseClock?: number;
    boostClock?: number;
    cache?: number;
    tdp?: number;
    socket?: string;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const existingCpu = await this.prisma.productCpu.findUnique({
      where: { productId },
    });

    if (!existingCpu) {
      throw new NotFoundException('CPU details not found for this product');
    }

    return this.prisma.productCpu.update({
      where: { productId },
      data,
    });
  }

  /**
   * Add display details to a product
   */
  async addDisplay(productId: string, data: {
    size: number;
    resolution: string;
    type?: string;
    refreshRate?: number;
    brightness?: number;
    colorGamut?: string;
    touchScreen?: boolean;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // Check if display already exists
    const existingDisplay = await this.prisma.productDisplay.findUnique({
      where: { productId },
    });

    if (existingDisplay) {
      throw new ConflictException('Display details already exist for this product. Use update instead.');
    }

    return this.prisma.productDisplay.create({
      data: {
        productId,
        ...data,
      },
    });
  }

  /**
   * Update display details
   */
  async updateDisplay(productId: string, data: {
    size?: number;
    resolution?: string;
    type?: string;
    refreshRate?: number;
    brightness?: number;
    colorGamut?: string;
    touchScreen?: boolean;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const existingDisplay = await this.prisma.productDisplay.findUnique({
      where: { productId },
    });

    if (!existingDisplay) {
      throw new NotFoundException('Display details not found for this product');
    }

    return this.prisma.productDisplay.update({
      where: { productId },
      data,
    });
  }

  /**
   * Add GPU details to a product
   */
  async addGpu(productId: string, data: {
    brand: string;
    model: string;
    vram?: number;
    vramType?: string;
    busWidth?: number;
    baseClock?: number;
    boostClock?: number;
    cudaCores?: number;
    streamProc?: number;
    tdp?: number;
    outputs?: string;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // Check if GPU already exists
    const existingGpu = await this.prisma.productGpu.findUnique({
      where: { productId },
    });

    if (existingGpu) {
      throw new ConflictException('GPU details already exist for this product. Use update instead.');
    }

    return this.prisma.productGpu.create({
      data: {
        productId,
        ...data,
      },
    });
  }

  /**
   * Update GPU details
   */
  async updateGpu(productId: string, data: {
    brand?: string;
    model?: string;
    vram?: number;
    vramType?: string;
    busWidth?: number;
    baseClock?: number;
    boostClock?: number;
    cudaCores?: number;
    streamProc?: number;
    tdp?: number;
    outputs?: string;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const existingGpu = await this.prisma.productGpu.findUnique({
      where: { productId },
    });

    if (!existingGpu) {
      throw new NotFoundException('GPU details not found for this product');
    }

    return this.prisma.productGpu.update({
      where: { productId },
      data,
    });
  }

  /**
   * Add connectivity details to a product
   */
  async addConnectivity(productId: string, data: {
    wifi?: string;
    bluetooth?: string;
    ethernet?: string;
    usbPorts?: string;
    hdmiPorts?: number;
    displayPorts?: number;
    audioJack?: boolean;
    sdCardSlot?: boolean;
    thunderbolt?: number;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // Check if connectivity already exists
    const existingConnectivity = await this.prisma.productConnectivity.findUnique({
      where: { productId },
    });

    if (existingConnectivity) {
      throw new ConflictException('Connectivity details already exist for this product. Use update instead.');
    }

    return this.prisma.productConnectivity.create({
      data: {
        productId,
        ...data,
      },
    });
  }

  /**
   * Update connectivity details
   */
  async updateConnectivity(productId: string, data: {
    wifi?: string;
    bluetooth?: string;
    ethernet?: string;
    usbPorts?: string;
    hdmiPorts?: number;
    displayPorts?: number;
    audioJack?: boolean;
    sdCardSlot?: boolean;
    thunderbolt?: number;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const existingConnectivity = await this.prisma.productConnectivity.findUnique({
      where: { productId },
    });

    if (!existingConnectivity) {
      throw new NotFoundException('Connectivity details not found for this product');
    }

    return this.prisma.productConnectivity.update({
      where: { productId },
      data,
    });
  }

  /**
   * Add battery details to a product
   */
  async addBattery(productId: string, data: {
    capacity: number;
    type?: string;
    cells?: number;
    voltage?: number;
    removable?: boolean;
    fastCharging?: boolean;
    chargingWatts?: number;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // Check if battery already exists
    const existingBattery = await this.prisma.productBattery.findUnique({
      where: { productId },
    });

    if (existingBattery) {
      throw new ConflictException('Battery details already exist for this product. Use update instead.');
    }

    return this.prisma.productBattery.create({
      data: {
        productId,
        ...data,
      },
    });
  }

  /**
   * Update battery details
   */
  async updateBattery(productId: string, data: {
    capacity?: number;
    type?: string;
    cells?: number;
    voltage?: number;
    removable?: boolean;
    fastCharging?: boolean;
    chargingWatts?: number;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const existingBattery = await this.prisma.productBattery.findUnique({
      where: { productId },
    });

    if (!existingBattery) {
      throw new NotFoundException('Battery details not found for this product');
    }

    return this.prisma.productBattery.update({
      where: { productId },
      data,
    });
  }

  /**
   * Generate a product summary from detailed specs
   */
  async generateProductSummary(productId: string, options?: {
    includeRam?: boolean;
    includeStorage?: boolean;
    includeCpu?: boolean;
    includeDisplay?: boolean;
    includeGpu?: boolean;
    includeConnectivity?: boolean;
    includeBattery?: boolean;
    updateDescription?: boolean;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        ramSlots: { orderBy: { slotNumber: 'asc' } },
        storageSlots: { orderBy: { slotNumber: 'asc' } },
        cpu: true,
        display: true,
        gpu: true,
        connectivity: true,
        battery: true,
      },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    const opts = {
      includeRam: options?.includeRam ?? true,
      includeStorage: options?.includeStorage ?? true,
      includeCpu: options?.includeCpu ?? true,
      includeDisplay: options?.includeDisplay ?? true,
      includeGpu: options?.includeGpu ?? true,
      includeConnectivity: options?.includeConnectivity ?? true,
      includeBattery: options?.includeBattery ?? true,
      updateDescription: options?.updateDescription ?? false,
    };

    const summaryParts: string[] = [];

    // CPU summary
    if (opts.includeCpu && product.cpu) {
      const cpu = product.cpu;
      let cpuStr = `${cpu.brand} ${cpu.model}`;
      if (cpu.cores) cpuStr += ` (${cpu.cores}C/${cpu.threads || '?'}T`;
      if (cpu.baseClock) cpuStr += `, ${cpu.baseClock}GHz`;
      if (cpu.boostClock) cpuStr += `/${cpu.boostClock}GHz`;
      if (cpu.cores) cpuStr += ')';
      summaryParts.push(cpuStr);
    }

    // RAM summary
    if (opts.includeRam && product.ramSlots.length > 0) {
      const totalRam = product.ramSlots.reduce((sum, slot) => sum + slot.capacity, 0);
      const ramTypes = [...new Set(product.ramSlots.map(s => s.type))];
      summaryParts.push(`${totalRam}GB ${ramTypes.join('/')}`);
    }

    // Storage summary
    if (opts.includeStorage && product.storageSlots.length > 0) {
      const totalStorage = product.storageSlots.reduce((sum, slot) => sum + slot.capacity, 0);
      const storageTypes = [...new Set(product.storageSlots.map(s => s.type))];
      const storageStr = totalStorage >= 1000 ? `${totalStorage / 1000}TB` : `${totalStorage}GB`;
      summaryParts.push(`${storageStr} ${storageTypes.join('/')}`);
    }

    // GPU summary
    if (opts.includeGpu && product.gpu) {
      const gpu = product.gpu;
      let gpuStr = `${gpu.brand} ${gpu.model}`;
      if (gpu.vram) gpuStr += ` (${gpu.vram}GB`;
      if (gpu.vramType) gpuStr += ` ${gpu.vramType}`;
      if (gpu.vram) gpuStr += ')';
      summaryParts.push(gpuStr);
    }

    // Display summary
    if (opts.includeDisplay && product.display) {
      const display = product.display;
      let displayStr = `${display.size}" ${display.resolution}`;
      if (display.refreshRate) displayStr += ` @ ${display.refreshRate}Hz`;
      if (display.type) displayStr += ` ${display.type}`;
      summaryParts.push(displayStr);
    }

    // Battery summary
    if (opts.includeBattery && product.battery) {
      const battery = product.battery;
      const batteryStr = `${battery.capacity}${battery.capacity > 1000 ? 'mAh' : 'Wh'} Battery`;
      summaryParts.push(batteryStr);
    }

    // Connectivity summary
    if (opts.includeConnectivity && product.connectivity) {
      const conn = product.connectivity;
      const connParts: string[] = [];
      if (conn.wifi) connParts.push(conn.wifi);
      if (conn.bluetooth) connParts.push(conn.bluetooth);
      if (connParts.length > 0) summaryParts.push(connParts.join(', '));
    }

    const summary = summaryParts.join(' | ');

    // Optionally update the product description
    if (opts.updateDescription && summary) {
      await this.prisma.product.update({
        where: { id: productId },
        data: { description: summary },
      });
    }

    return {
      productId,
      summary,
      components: {
        cpu: product.cpu,
        ram: product.ramSlots,
        storage: product.storageSlots,
        gpu: product.gpu,
        display: product.display,
        battery: product.battery,
        connectivity: product.connectivity,
      },
    };
  }

  // ==========================================================================
  // IMAGE MANAGEMENT
  // ==========================================================================

  /**
   * Get all images for a product
   */
  async getImages(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        images: {
          select: {
            id: true,
            url: true,
            altText: true,
            position: true,
          },
          orderBy: { position: 'asc' },
        },
      },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    return {
      productId: product.id,
      productName: product.name,
      images: product.images,
    };
  }

  /**
   * Add an image to a product
   */
  async addImage(productId: string, url: string, position?: number, altText?: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ProductNotFoundException(productId);
    }

    // If no position provided, add to the end
    let finalPosition = position;
    if (finalPosition === undefined) {
      const maxPosition = await this.prisma.productImage.aggregate({
        where: { productId },
        _max: { position: true },
      });
      finalPosition = (maxPosition._max.position ?? -1) + 1;
    }

    const image = await this.prisma.productImage.create({
      data: {
        productId,
        url,
        altText,
        position: finalPosition,
      },
    });

    return image;
  }

  /**
   * Remove an image from a product
   */
  async removeImage(imageId: string) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!image) {
      throw new ProductImageNotFoundException(imageId);
    }

    await this.prisma.productImage.delete({
      where: { id: imageId },
    });

    // Reorder remaining images
    const remainingImages = await this.prisma.productImage.findMany({
      where: { productId: image.productId },
      orderBy: { position: 'asc' },
    });

    // Update positions to be sequential
    await this.prisma.$transaction(
      remainingImages.map((img, index) =>
        this.prisma.productImage.update({
          where: { id: img.id },
          data: { position: index },
        }),
      ),
    );

    return { message: 'Image removed successfully' };
  }

  // ==========================================================================
  // UTILITY METHODS
  // ==========================================================================

  /**
   * Get product statistics
   */
  async getStatistics() {
    const [
      totalProducts,
      activeProducts,
      lowStockCount,
      outOfStockCount,
      totalValue,
      productsByCategory,
      productsByBrand,
      productsByCondition,
    ] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { isActive: true } }),
      this.prisma.product.count({ where: { isActive: true } }),
      this.prisma.product.count({ where: { isActive: true } }),
      this.prisma.product.aggregate({
        _sum: { costPrice: true, sellingPrice: true },
      }),
      this.prisma.product.groupBy({
        by: ['categoryId'],
        _count: { id: true },
        where: { isActive: true },
      }),
      this.prisma.product.groupBy({
        by: ['brandId'],
        _count: { id: true },
        where: { isActive: true },
      }),
      this.prisma.product.groupBy({
        by: ['condition'],
        _count: { id: true },
        where: { isActive: true },
      }),
    ]);

    // Get low stock and out of stock counts
    const allProducts = await this.prisma.product.findMany({
      where: { isActive: true },
      include: {
        inventory: true,
      },
    });

    const lowStock = allProducts.filter((p) => {
      const qty = p.inventory.reduce((sum, i) => sum + i.quantity, 0);
      return qty <= p.minStockLevel && qty > 0;
    }).length;

    const outOfStock = allProducts.filter((p) => {
      const qty = p.inventory.reduce((sum, i) => sum + i.quantity, 0);
      return qty === 0;
    }).length;

    return {
      total: totalProducts,
      active: activeProducts,
      inactive: totalProducts - activeProducts,
      lowStockCount: lowStock,
      outOfStockCount: outOfStock,
      inventoryValue: totalValue._sum.costPrice?.toNumber() || 0,
      retailValue: totalValue._sum.sellingPrice?.toNumber() || 0,
      byCategory: productsByCategory.map((p) => ({
        categoryId: p.categoryId,
        count: p._count.id,
      })),
      byBrand: productsByBrand.map((p) => ({
        brandId: p.brandId,
        count: p._count.id,
      })),
      byCondition: productsByCondition.map((p) => ({
        condition: p.condition,
        count: p._count.id,
      })),
    };
  }

  /**
   * Bulk update product prices
   */
  async bulkUpdatePrices(
    productIds: string[],
    updateData: {
      costPrice?: number;
      sellingPrice?: number;
      taxRate?: number;
      percentageIncrease?: number;
    },
  ) {
    if (productIds.length === 0) {
      throw new BadRequestException('No product IDs provided');
    }

    return this.prisma.$transaction(async (tx) => {
      for (const productId of productIds) {
        const product = await tx.product.findUnique({
          where: { id: productId },
        });

        if (!product) {
          throw new ProductNotFoundException(productId);
        }

        const updateDataLocal: any = {};

        if (updateData.costPrice !== undefined) {
          updateDataLocal.costPrice = updateData.costPrice;
        }

        if (updateData.sellingPrice !== undefined) {
          updateDataLocal.sellingPrice = updateData.sellingPrice;
        } else if (updateData.percentageIncrease !== undefined) {
          updateDataLocal.sellingPrice = product.sellingPrice.toNumber() *
            (1 + updateData.percentageIncrease / 100);
        }

        if (updateData.taxRate !== undefined) {
          updateDataLocal.taxRate = updateData.taxRate;
        }

        if (Object.keys(updateDataLocal).length > 0) {
          await tx.product.update({
            where: { id: productId },
            data: updateDataLocal,
          });
        }
      }

      return { success: true, updated: productIds.length };
    });
  }

  /**
   * Compare multiple products side by side
   */
  async compareProducts(productIds: string[]) {
    if (!productIds || productIds.length < 2) {
      throw new BadRequestException('Please provide at least 2 product IDs to compare');
    }

    if (productIds.length > 5) {
      throw new BadRequestException('Maximum 5 products can be compared at once');
    }

    // Fetch all products with their details
    const products = await Promise.all(
      productIds.map(async (id) => {
        const product = await this.prisma.product.findUnique({
          where: { id },
          include: {
            category: { select: { id: true, name: true } },
            brand: { select: { id: true, name: true } },
            inventory: {
              include: {
                location: { select: { id: true, name: true, code: true } },
              },
            },
            specifications: true,
            images: true,
            ramSlots: true,
            storageSlots: true,
            cpu: true,
            display: true,
            gpu: true,
            connectivity: true,
            battery: true,
          },
        });

        if (!product) {
          throw new ProductNotFoundException(id);
        }

        return product;
      }),
    );

    // Build comparison data
    const comparisonData = {
      products: products.map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        brand: product.brand?.name || 'N/A',
        category: product.category?.name || 'N/A',
        condition: product.condition,
        pricing: {
          costPrice: product.costPrice?.toNumber() || 0,
          sellingPrice: product.sellingPrice?.toNumber() || 0,
          taxRate: product.taxRate || 0,
        },
        stock: {
          totalQuantity: product.inventory?.reduce((sum, inv) => sum + inv.quantity, 0) || 0,
          minStockLevel: product.minStockLevel || 0,
          isInStock: (product.inventory?.reduce((sum, inv) => sum + inv.quantity, 0) || 0) > 0,
        },
        specifications: {
          cpu: product.specifications?.find((s) => s.key === 'CPU')?.value || 'N/A',
          ram: product.specifications?.find((s) => s.key === 'RAM')?.value || 'N/A',
          storage: product.specifications?.find((s) => s.key === 'Storage')?.value || 'N/A',
          display: product.specifications?.find((s) => s.key === 'Display')?.value || 'N/A',
          gpu: product.specifications?.find((s) => s.key === 'GPU')?.value || 'N/A',
        },
        detailedSpecs: {
          cpu: product.cpu ? {
            brand: product.cpu.brand,
            model: product.cpu.model,
            cores: product.cpu.cores,
            threads: product.cpu.threads,
            baseClock: product.cpu.baseClock,
            boostClock: product.cpu.boostClock,
          } : null,
          display: product.display ? {
            size: product.display.size,
            resolution: product.display.resolution,
            type: product.display.type,
            refreshRate: product.display.refreshRate,
          } : null,
          gpu: product.gpu ? {
            brand: product.gpu.brand,
            model: product.gpu.model,
            vram: product.gpu.vram,
          } : null,
        },
        features: {
          trackSerial: product.trackSerial,
          trackWarranty: product.trackWarranty,
          warrantyMonths: product.warrantyMonths || 0,
        },
        images: product.images?.slice(0, 3) || [],
        isActive: product.isActive,
        createdAt: product.createdAt,
      })),
      comparisonSummary: {
        totalProducts: products.length,
        priceRange: {
          min: Math.min(...products.map((p) => p.sellingPrice?.toNumber() || 0)),
          max: Math.max(...products.map((p) => p.sellingPrice?.toNumber() || 0)),
        },
        commonFeatures: this.findCommonFeatures(products),
        differences: this.findDifferences(products),
      },
    };

    return comparisonData;
  }

  /**
   * Find common features across products
   */
  private findCommonFeatures(products: any[]) {
    const common: string[] = [];

    // Check for common features
    const allHaveCpu = products.every((p) => p.cpu);
    const allHaveDisplay = products.every((p) => p.display);
    const allHaveGpu = products.every((p) => p.gpu);
    const allHaveWarranty = products.every((p) => p.warrantyMonths > 0);

    if (allHaveCpu) common.push('CPU Details Available');
    if (allHaveDisplay) common.push('Display Details Available');
    if (allHaveGpu) common.push('GPU Details Available');
    if (allHaveWarranty) common.push('Warranty Coverage');

    return common;
  }

  /**
   * Find key differences between products
   */
  private findDifferences(products: any[]) {
    const differences: any = {};

    // Price difference
    const prices = products.map((p) => p.sellingPrice?.toNumber() || 0);
    differences.price = {
      min: Math.min(...prices),
      max: Math.max(...prices),
      difference: Math.max(...prices) - Math.min(...prices),
    };

    // Stock difference
    const stock = products.map((p) =>
      p.inventory?.reduce((sum: number, inv: any) => sum + inv.quantity, 0) || 0,
    );
    differences.stock = {
      min: Math.min(...stock),
      max: Math.max(...stock),
    };

    return differences;
  }
}
