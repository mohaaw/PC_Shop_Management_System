import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { Setting } from '@prisma/client';
import { UpdateSettingDto, SettingType, SettingCategory } from './dto/update-settings.dto';
import { SettingsBatchDto, BatchSettingUpdateDto } from './dto/settings-batch.dto';

/**
 * Default settings configuration organized by category
 * These values are used when resetting settings or initializing the system
 */
const DEFAULT_SETTINGS: Record<string, { value: string; type: SettingType; category: SettingCategory }> = {
  // General Settings
  'general.storeName': { value: 'PC Shop Management', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.address': { value: '', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.phone': { value: '', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.email': { value: '', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.taxId': { value: '', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.currency': { value: 'USD', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.timezone': { value: 'UTC', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.language': { value: 'en', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.dateFormat': { value: 'MM/DD/YYYY', type: SettingType.STRING, category: SettingCategory.GENERAL },
  'general.logoUrl': { value: '', type: SettingType.STRING, category: SettingCategory.GENERAL },

  // POS Settings
  'pos.defaultLocationId': { value: '', type: SettingType.STRING, category: SettingCategory.POS },
  'pos.taxIncluded': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.POS },
  'pos.enableBarcodeScanner': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.POS },
  'pos.receiptFooter': { value: 'Thank you for your business!', type: SettingType.STRING, category: SettingCategory.POS },
  'pos.autoCalculateChange': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.POS },
  'pos.requireCustomerForSale': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.POS },
  'pos.printReceiptAfterSale': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.POS },
  'pos.allowNegativeInventory': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.POS },
  'pos.defaultTaxRate': { value: '8.5', type: SettingType.NUMBER, category: SettingCategory.POS },

  // Inventory Settings
  'inventory.trackStockLevels': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.INVENTORY },
  'inventory.lowStockAlerts': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.INVENTORY },
  'inventory.autoGeneratePurchaseOrders': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.INVENTORY },
  'inventory.trackSerialNumbers': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.INVENTORY },
  'inventory.defaultLowStockThreshold': { value: '10', type: SettingType.NUMBER, category: SettingCategory.INVENTORY },
  'inventory.autoReorderEnabled': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.INVENTORY },
  'inventory.defaultReorderQuantity': { value: '50', type: SettingType.NUMBER, category: SettingCategory.INVENTORY },

  // Sales Settings
  'sales.defaultPaymentMethod': { value: 'cash', type: SettingType.STRING, category: SettingCategory.SALES },
  'sales.invoicePrefix': { value: 'INV-', type: SettingType.STRING, category: SettingCategory.SALES },
  'sales.invoiceSuffix': { value: '', type: SettingType.STRING, category: SettingCategory.SALES },
  'sales.termsAndConditions': { value: 'Payment is due upon receipt.', type: SettingType.STRING, category: SettingCategory.SALES },
  'sales.defaultWarrantyMonths': { value: '12', type: SettingType.NUMBER, category: SettingCategory.SALES },
  'sales.enableQuotes': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.SALES },
  'sales.enableReturns': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.SALES },
  'sales.returnWindowDays': { value: '30', type: SettingType.NUMBER, category: SettingCategory.SALES },

  // Accounting Settings
  'accounting.taxRate': { value: '8.5', type: SettingType.NUMBER, category: SettingCategory.ACCOUNTING },
  'accounting.currency': { value: 'USD', type: SettingType.STRING, category: SettingCategory.ACCOUNTING },
  'accounting.fiscalYearStart': { value: '01-01', type: SettingType.STRING, category: SettingCategory.ACCOUNTING },
  'accounting.enableTaxCalculation': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.ACCOUNTING },
  'accounting.defaultAccountingMethod': { value: 'accrual', type: SettingType.STRING, category: SettingCategory.ACCOUNTING },
  'accounting.enableMultiCurrency': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.ACCOUNTING },

  // Notifications Settings
  'notifications.emailNotifications': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.NOTIFICATIONS },
  'notifications.lowStockAlerts': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.NOTIFICATIONS },
  'notifications.dailySalesSummary': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.NOTIFICATIONS },
  'notifications.newCustomerRegistration': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.NOTIFICATIONS },
  'notifications.enablePushNotifications': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.NOTIFICATIONS },
  'notifications.adminEmail': { value: '', type: SettingType.STRING, category: SettingCategory.NOTIFICATIONS },
  'notifications.smtpHost': { value: '', type: SettingType.STRING, category: SettingCategory.NOTIFICATIONS },
  'notifications.smtpPort': { value: '587', type: SettingType.NUMBER, category: SettingCategory.NOTIFICATIONS },

  // System Settings
  'system.maintenanceMode': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.SYSTEM },
  'system.debugMode': { value: 'false', type: SettingType.BOOLEAN, category: SettingCategory.SYSTEM },
  'system.sessionTimeout': { value: '60', type: SettingType.NUMBER, category: SettingCategory.SYSTEM },
  'system.maxLoginAttempts': { value: '5', type: SettingType.NUMBER, category: SettingCategory.SYSTEM },
  'system.passwordMinLength': { value: '8', type: SettingType.NUMBER, category: SettingCategory.SYSTEM },
  'system.passwordRequireSpecialChars': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.SYSTEM },
  'system.passwordRequireNumbers': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.SYSTEM },
  'system.enableAuditLog': { value: 'true', type: SettingType.BOOLEAN, category: SettingCategory.SYSTEM },
};

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get all settings, optionally filtered by category
   */
  async findAll(category?: SettingCategory): Promise<Setting[]> {
    try {
      const whereClause = category ? { category } : {};
      const settings = await this.prisma.setting.findMany({
        where: whereClause,
        orderBy: [{ category: 'asc' }, { key: 'asc' }],
      });
      return settings;
    } catch (error) {
      throw new InternalServerErrorException(`Failed to fetch settings: ${error.message}`);
    }
  }

  /**
   * Get a single setting by key
   */
  async findOne(key: string): Promise<Setting> {
    try {
      const setting = await this.prisma.setting.findUnique({
        where: { key },
      });

      if (!setting) {
        throw new NotFoundException(`Setting with key "${key}" not found`);
      }

      return setting;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(`Failed to fetch setting: ${error.message}`);
    }
  }

  /**
   * Get settings by category
   */
  async findByCategory(category: SettingCategory): Promise<Setting[]> {
    try {
      const settings = await this.prisma.setting.findMany({
        where: { category },
        orderBy: { key: 'asc' },
      });
      return settings;
    } catch (error) {
      throw new InternalServerErrorException(`Failed to fetch settings by category: ${error.message}`);
    }
  }

  /**
   * Get settings as a key-value map for a specific category
   */
  async getCategoryAsMap(category: SettingCategory): Promise<Record<string, any>> {
    const settings = await this.findByCategory(category);
    return settings.reduce((acc, setting) => {
      acc[setting.key] = this.parseValue(setting.value, setting.type as SettingType);
      return acc;
    }, {} as Record<string, any>);
  }

  /**
   * Update a single setting
   */
  async update(key: string, updateDto: UpdateSettingDto): Promise<Setting> {
    try {
      // Check if setting exists
      const existingSetting = await this.prisma.setting.findUnique({
        where: { key },
      });

      if (!existingSetting) {
        // Create new setting if it doesn't exist
        return this.create(key, updateDto);
      }

      // Update existing setting
      const updated = await this.prisma.setting.update({
        where: { key },
        data: {
          value: updateDto.value,
          type: updateDto.type || existingSetting.type,
          category: updateDto.category || existingSetting.category,
        },
      });

      return updated;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(`Failed to update setting: ${error.message}`);
    }
  }

  /**
   * Create a new setting
   * SIMPLIFIED FOR PERSONAL USE - All fields optional with defaults
   */
  async create(key: string, createDto: UpdateSettingDto): Promise<Setting> {
    try {
      const setting = await this.prisma.setting.create({
        data: {
          key,
          value: createDto.value || '',
          type: createDto.type || SettingType.STRING,
          category: createDto.category || this.extractCategoryFromKey(key),
        },
      });
      return setting;
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException(`Setting with key "${key}" already exists`);
      }
      throw new InternalServerErrorException(`Failed to create setting: ${error.message}`);
    }
  }

  /**
   * Batch update multiple settings
   * SIMPLIFIED FOR PERSONAL USE - Handle optional settings array
   */
  async batchUpdate(batchDto: SettingsBatchDto): Promise<Setting[]> {
    try {
      const results: Setting[] = [];

      // Skip if no settings provided
      if (!batchDto.settings || batchDto.settings.length === 0) {
        return results;
      }

      for (const settingUpdate of batchDto.settings) {
        // Skip if key not provided
        if (!settingUpdate.key) continue;
        
        const result = await this.update(settingUpdate.key, {
          value: settingUpdate.value,
          type: settingUpdate.type,
          category: settingUpdate.category,
        });
        results.push(result);
      }

      return results;
    } catch (error) {
      throw new InternalServerErrorException(`Failed to batch update settings: ${error.message}`);
    }
  }

  /**
   * Get all available categories
   */
  getCategories(): SettingCategory[] {
    return Object.values(SettingCategory);
  }

  /**
   * Get all default settings
   */
  getDefaultSettings(): Record<string, { value: string; type: SettingType; category: SettingCategory }> {
    return { ...DEFAULT_SETTINGS };
  }

  /**
   * Reset settings to defaults
   * If category is provided, only reset that category
   */
  async resetToDefaults(category?: SettingCategory): Promise<Setting[]> {
    try {
      const results: Setting[] = [];

      // Get all default settings that match the category (if provided)
      const settingsToReset = Object.entries(DEFAULT_SETTINGS).filter(
        ([, config]) => !category || config.category === category,
      );

      for (const [key, config] of settingsToReset) {
        const setting = await this.prisma.setting.upsert({
          where: { key },
          update: {
            value: config.value,
            type: config.type,
            category: config.category,
          },
          create: {
            key,
            value: config.value,
            type: config.type,
            category: config.category,
          },
        });
        results.push(setting);
      }

      return results;
    } catch (error) {
      throw new InternalServerErrorException(`Failed to reset settings: ${error.message}`);
    }
  }

  /**
   * Delete a setting by key
   */
  async delete(key: string): Promise<Setting> {
    try {
      const setting = await this.prisma.setting.delete({
        where: { key },
      });
      return setting;
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Setting with key "${key}" not found`);
      }
      throw new InternalServerErrorException(`Failed to delete setting: ${error.message}`);
    }
  }

  /**
   * Get a typed value from a setting
   */
  async getTypedValue<T>(key: string): Promise<T> {
    const setting = await this.findOne(key);
    return this.parseValue(setting.value, setting.type as SettingType) as T;
  }

  /**
   * Get a boolean setting value
   */
  async getBoolean(key: string): Promise<boolean> {
    return this.getTypedValue<boolean>(key);
  }

  /**
   * Get a number setting value
   */
  async getNumber(key: string): Promise<number> {
    return this.getTypedValue<number>(key);
  }

  /**
   * Get a string setting value
   */
  async getString(key: string): Promise<string> {
    return this.getTypedValue<string>(key);
  }

  /**
   * Get a JSON setting value
   */
  async getJson<T>(key: string): Promise<T> {
    return this.getTypedValue<T>(key);
  }

  /**
   * Parse a string value to its typed representation
   */
  private parseValue(value: string, type: SettingType): any {
    switch (type) {
      case SettingType.BOOLEAN:
        return value.toLowerCase() === 'true';
      case SettingType.NUMBER:
        return parseFloat(value);
      case SettingType.JSON:
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      case SettingType.STRING:
      default:
        return value;
    }
  }

  /**
   * Extract category from key (e.g., "general.storeName" -> "general")
   */
  private extractCategoryFromKey(key: string): SettingCategory | undefined {
    const parts = key.split('.');
    if (parts.length >= 1) {
      const potentialCategory = parts[0].toLowerCase();
      const validCategories = Object.values(SettingCategory).map((c) => c.toLowerCase());
      if (validCategories.includes(potentialCategory)) {
        return potentialCategory as SettingCategory;
      }
    }
    return undefined;
  }

  /**
   * Initialize default settings if they don't exist
   * This should be called on application startup
   */
  async initializeDefaults(): Promise<void> {
    try {
      const existingKeys = await this.prisma.setting.findMany({
        select: { key: true },
      });

      const existingKeySet = new Set(existingKeys.map((s) => s.key));

      for (const [key, config] of Object.entries(DEFAULT_SETTINGS)) {
        if (!existingKeySet.has(key)) {
          await this.prisma.setting.create({
            data: {
              key,
              value: config.value,
              type: config.type,
              category: config.category,
            },
          });
        }
      }
    } catch (error) {
      // Log error but don't throw - app should still start
      console.error('Failed to initialize default settings:', error.message);
    }
  }

  /**
   * Get settings grouped by category
   */
  async getGroupedByCategory(): Promise<Record<string, Setting[]>> {
    const settings = await this.findAll();
    return settings.reduce((acc, setting) => {
      const category = setting.category || 'uncategorized';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(setting);
      return acc;
    }, {} as Record<string, Setting[]>);
  }
}
