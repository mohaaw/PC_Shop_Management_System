import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create default location
  const location = await prisma.location.upsert({
    where: { code: 'MAIN' },
    update: {},
    create: {
      name: 'Main Store',
      code: 'MAIN',
      address: '123 Main Street',
      city: 'New York',
      country: 'USA',
      phone: '+1-555-0100',
      isActive: true,
    },
  });

  console.log(`✅ Created location: ${location.name}`);

  // Create default warehouse
  const warehouse = await prisma.warehouse.upsert({
    where: { code: 'MAIN-WH' },
    update: {},
    create: {
      locationId: location.id,
      name: 'Main Warehouse',
      code: 'MAIN-WH',
      address: '123 Main Street - Backend',
      isActive: true,
    },
  });

  console.log(`✅ Created warehouse: ${warehouse.name}`);

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'laptops' },
      update: {},
      create: {
        name: 'Laptops',
        slug: 'laptops',
        description: 'Laptop computers and notebooks',
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'desktops' },
      update: {},
      create: {
        name: 'Desktops',
        slug: 'desktops',
        description: 'Desktop computers and workstations',
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'components' },
      update: {},
      create: {
        name: 'Components',
        slug: 'components',
        description: 'PC components and parts',
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'accessories' },
      update: {},
      create: {
        name: 'Accessories',
        slug: 'accessories',
        description: 'PC accessories and peripherals',
        isActive: true,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'monitors' },
      update: {},
      create: {
        name: 'Monitors',
        slug: 'monitors',
        description: 'Computer monitors and displays',
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${categories.length} categories`);

  // Create brands
  const brands = await Promise.all([
    prisma.brand.upsert({
      where: { slug: 'dell' },
      update: {},
      create: {
        name: 'Dell',
        slug: 'dell',
        isActive: true,
      },
    }),
    prisma.brand.upsert({
      where: { slug: 'hp' },
      update: {},
      create: {
        name: 'HP',
        slug: 'hp',
        isActive: true,
      },
    }),
    prisma.brand.upsert({
      where: { slug: 'lenovo' },
      update: {},
      create: {
        name: 'Lenovo',
        slug: 'lenovo',
        isActive: true,
      },
    }),
    prisma.brand.upsert({
      where: { slug: 'asus' },
      update: {},
      create: {
        name: 'ASUS',
        slug: 'asus',
        isActive: true,
      },
    }),
    prisma.brand.upsert({
      where: { slug: 'logitech' },
      update: {},
      create: {
        name: 'Logitech',
        slug: 'logitech',
        isActive: true,
      },
    }),
    prisma.brand.upsert({
      where: { slug: 'corsair' },
      update: {},
      create: {
        name: 'Corsair',
        slug: 'corsair',
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${brands.length} brands`);

  // Create sample products
  const products = await Promise.all([
    prisma.product.upsert({
      where: { sku: 'LAPTOP-001' },
      update: {},
      create: {
        sku: 'LAPTOP-001',
        barcode: '1234567890123',
        name: 'Dell XPS 15 - Intel i7, 16GB RAM, 512GB SSD',
        description: 'High-performance laptop for professionals',
        categoryId: categories.find((c) => c.slug === 'laptops')?.id,
        brandId: brands.find((b) => b.slug === 'dell')?.id,
        costPrice: 999.99,
        sellingPrice: 1299.99,
        taxRate: 10,
        trackSerial: true,
        trackWarranty: true,
        warrantyMonths: 24,
        minStockLevel: 5,
        reorderQuantity: 10,
        condition: 'new',
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'LAPTOP-002' },
      update: {},
      create: {
        sku: 'LAPTOP-002',
        barcode: '1234567890124',
        name: 'HP Pavilion 14 - Intel i5, 8GB RAM, 256GB SSD',
        description: 'Affordable laptop for everyday use',
        categoryId: categories.find((c) => c.slug === 'laptops')?.id,
        brandId: brands.find((b) => b.slug === 'hp')?.id,
        costPrice: 499.99,
        sellingPrice: 699.99,
        taxRate: 10,
        trackSerial: true,
        trackWarranty: true,
        warrantyMonths: 12,
        minStockLevel: 10,
        reorderQuantity: 20,
        condition: 'new',
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'KB-001' },
      update: {},
      create: {
        sku: 'KB-001',
        barcode: '1234567890125',
        name: 'Logitech Mechanical Keyboard K845',
        description: 'RGB mechanical gaming keyboard',
        categoryId: categories.find((c) => c.slug === 'accessories')?.id,
        brandId: brands.find((b) => b.slug === 'logitech')?.id,
        costPrice: 49.99,
        sellingPrice: 79.99,
        taxRate: 10,
        trackSerial: false,
        trackWarranty: true,
        warrantyMonths: 12,
        minStockLevel: 20,
        reorderQuantity: 50,
        condition: 'new',
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'MOUSE-001' },
      update: {},
      create: {
        sku: 'MOUSE-001',
        barcode: '1234567890126',
        name: 'Logitech G502 Gaming Mouse',
        description: 'High-precision gaming mouse',
        categoryId: categories.find((c) => c.slug === 'accessories')?.id,
        brandId: brands.find((b) => b.slug === 'logitech')?.id,
        costPrice: 39.99,
        sellingPrice: 59.99,
        taxRate: 10,
        trackSerial: false,
        trackWarranty: true,
        warrantyMonths: 12,
        minStockLevel: 25,
        reorderQuantity: 50,
        condition: 'new',
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'MON-001' },
      update: {},
      create: {
        sku: 'MON-001',
        barcode: '1234567890127',
        name: 'Dell UltraSharp 27" 4K Monitor',
        description: 'Professional 4K IPS monitor',
        categoryId: categories.find((c) => c.slug === 'monitors')?.id,
        brandId: brands.find((b) => b.slug === 'dell')?.id,
        costPrice: 349.99,
        sellingPrice: 499.99,
        taxRate: 10,
        trackSerial: true,
        trackWarranty: true,
        warrantyMonths: 36,
        minStockLevel: 8,
        reorderQuantity: 15,
        condition: 'new',
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { sku: 'RAM-001' },
      update: {},
      create: {
        sku: 'RAM-001',
        barcode: '1234567890128',
        name: 'Corsair Vengeance 16GB DDR4 3200MHz',
        description: 'High-performance DDR4 RAM',
        categoryId: categories.find((c) => c.slug === 'components')?.id,
        brandId: brands.find((b) => b.slug === 'corsair')?.id,
        costPrice: 59.99,
        sellingPrice: 89.99,
        taxRate: 10,
        trackSerial: false,
        trackWarranty: true,
        warrantyMonths: 60,
        minStockLevel: 30,
        reorderQuantity: 60,
        condition: 'new',
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${products.length} products`);

  // Create inventory for products
  for (const product of products) {
    await prisma.inventory.upsert({
      where: {
        productId_locationId: {
          productId: product.id,
          locationId: location.id,
        },
      },
      update: {},
      create: {
        productId: product.id,
        locationId: location.id,
        quantity: product.sku.startsWith('LAPTOP') ? 20 : 50,
        reservedQuantity: 0,
      },
    });
  }

  console.log('✅ Created inventory records');

  // Create default admin user
  const bcrypt = require('bcrypt');
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@pcshop.com' },
    update: {},
    create: {
      email: 'admin@pcshop.com',
      password: hashedPassword,
      role: 'owner',
      isActive: true,
    },
  });

  console.log('✅ Created admin user (admin@pcshop.com / admin123)');

  // Create employee for admin
  await prisma.employee.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      userId: adminUser.id,
      employeeCode: 'EMP001',
      firstName: 'System',
      lastName: 'Administrator',
      email: adminUser.email,
      position: 'Owner',
      department: 'Management',
      status: 'active',
    },
  });

  console.log('✅ Created admin employee record');

  // Create sample customer
  const existingCustomer = await prisma.customer.findFirst({
    where: { email: 'john.doe@example.com' }
  });
  
  if (!existingCustomer) {
    await prisma.customer.create({
      data: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1-555-0123',
        address: '456 Customer Lane',
        city: 'New York',
        country: 'USA',
        postalCode: '10001',
        loyaltyPoints: 100,
        loyaltyTier: 'silver',
        isActive: true,
      },
    });
    console.log('✅ Created sample customer');
  } else {
    console.log('✅ Sample customer already exists');
  }

  // Create settings
  const settings = await Promise.all([
    prisma.setting.upsert({
      where: { key: 'pos.taxIncluded' },
      update: {},
      create: {
        key: 'pos.taxIncluded',
        value: 'false',
        type: 'boolean',
        category: 'pos',
      },
    }),
    prisma.setting.upsert({
      where: { key: 'pos.defaultTaxRate' },
      update: {},
      create: {
        key: 'pos.defaultTaxRate',
        value: '10',
        type: 'number',
        category: 'pos',
      },
    }),
    prisma.setting.upsert({
      where: { key: 'pos.receiptFooter' },
      update: {},
      create: {
        key: 'pos.receiptFooter',
        value: 'Thank you for your business!',
        type: 'string',
        category: 'pos',
      },
    }),
    prisma.setting.upsert({
      where: { key: 'inventory.lowStockThreshold' },
      update: {},
      create: {
        key: 'inventory.lowStockThreshold',
        value: '10',
        type: 'number',
        category: 'inventory',
      },
    }),
  ]);

  console.log('✅ Created settings');

  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
