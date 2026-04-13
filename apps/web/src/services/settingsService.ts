import api from './api';

/**
 * Setting categories supported by the system
 */
export type SettingCategory =
  | 'general'
  | 'appearance'
  | 'pos'
  | 'inventory'
  | 'sales'
  | 'accounting'
  | 'notifications'
  | 'system';

/**
 * Setting value types
 */
export type SettingType = 'string' | 'number' | 'boolean' | 'json';

/**
 * Setting entity from Prisma
 */
export interface Setting {
  id: string;
  key: string;
  value: string;
  type: SettingType;
  category: SettingCategory | null;
  updatedAt: string;
}

/**
 * Settings grouped by category
 */
export interface GroupedSettings {
  [category: string]: Setting[];
}

/**
 * Settings as a key-value map
 */
export interface SettingsMap {
  [key: string]: any;
}

/**
 * DTO for updating a single setting
 */
export interface UpdateSettingDto {
  value: string;
  type?: SettingType;
  category?: SettingCategory;
}

/**
 * DTO for batch setting update
 */
export interface BatchSettingUpdate {
  key: string;
  value: string;
  type?: SettingType;
  category?: SettingCategory;
}

/**
 * DTO for batch settings request
 */
export interface SettingsBatchDto {
  settings: BatchSettingUpdate[];
}

/**
 * DTO for resetting settings
 */
export interface ResetSettingsDto {
  category?: SettingCategory;
}

/**
 * General settings structure
 */
export interface GeneralSettings {
  storeName: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  currency: string;
  timezone: string;
  language: string;
  dateFormat: string;
  logoUrl: string;
}

/**
 * POS settings structure
 */
export interface PosSettings {
  defaultLocationId: string;
  taxIncluded: boolean;
  enableBarcodeScanner: boolean;
  receiptFooter: string;
  autoCalculateChange: boolean;
  requireCustomerForSale: boolean;
  printReceiptAfterSale: boolean;
  allowNegativeInventory: boolean;
  defaultTaxRate: number;
}

/**
 * Inventory settings structure
 */
export interface InventorySettings {
  trackStockLevels: boolean;
  lowStockAlerts: boolean;
  autoGeneratePurchaseOrders: boolean;
  trackSerialNumbers: boolean;
  defaultLowStockThreshold: number;
  autoReorderEnabled: boolean;
  defaultReorderQuantity: number;
}

/**
 * Sales settings structure
 */
export interface SalesSettings {
  defaultPaymentMethod: string;
  invoicePrefix: string;
  invoiceSuffix: string;
  termsAndConditions: string;
  defaultWarrantyMonths: number;
  enableQuotes: boolean;
  enableReturns: boolean;
  returnWindowDays: number;
}

/**
 * Accounting settings structure
 */
export interface AccountingSettings {
  taxRate: number;
  currency: string;
  fiscalYearStart: string;
  enableTaxCalculation: boolean;
  defaultAccountingMethod: string;
  enableMultiCurrency: boolean;
}

/**
 * Notifications settings structure
 */
export interface NotificationsSettings {
  emailNotifications: boolean;
  lowStockAlerts: boolean;
  dailySalesSummary: boolean;
  newCustomerRegistration: boolean;
  enablePushNotifications: boolean;
  adminEmail: string;
  smtpHost: string;
  smtpPort: number;
}

/**
 * System settings structure
 */
export interface SystemSettings {
  maintenanceMode: boolean;
  debugMode: boolean;
  sessionTimeout: number;
  maxLoginAttempts: number;
  passwordMinLength: number;
  passwordRequireSpecialChars: boolean;
  passwordRequireNumbers: boolean;
  enableAuditLog: boolean;
}

/**
 * Appearance settings (client-side only, not persisted to backend)
 */
export interface AppearanceSettings {
  themeMode: 'light' | 'dark';
  language: 'en' | 'ar';
}

/**
 * All settings combining all categories
 */
export interface AllSettings {
  general: GeneralSettings;
  appearance: AppearanceSettings;
  pos: PosSettings;
  inventory: InventorySettings;
  sales: SalesSettings;
  accounting: AccountingSettings;
  notifications: NotificationsSettings;
  system: SystemSettings;
}

/**
 * Helper function to convert settings array to key-value map
 */
function settingsArrayToMap(settings: Setting[]): SettingsMap {
  return settings.reduce((acc, setting) => {
    let value: any = setting.value;

    // Parse value based on type
    switch (setting.type) {
      case 'boolean':
        value = setting.value.toLowerCase() === 'true';
        break;
      case 'number':
        value = parseFloat(setting.value);
        break;
      case 'json':
        try {
          value = JSON.parse(setting.value);
        } catch {
          // Keep as string if parsing fails
        }
        break;
      case 'string':
      default:
        value = setting.value;
    }

    // Extract the key part after the category (e.g., "general.storeName" -> "storeName")
    const keyParts = setting.key.split('.');
    const shortKey = keyParts.length > 1 ? keyParts.slice(1).join('.') : setting.key;
    acc[shortKey] = value;

    return acc;
  }, {} as SettingsMap);
}

/**
 * Helper function to convert category settings to batch update format
 */
function categoryToBatchUpdates(
  category: SettingCategory,
  settings: Record<string, any>,
): BatchSettingUpdate[] {
  return Object.entries(settings).map(([key, value]) => ({
    key: `${category}.${key}`,
    value: typeof value === 'boolean' ? String(value) : String(value),
    category,
  }));
}

class SettingsService {
  /**
   * Get all settings (grouped by category)
   */
  async getAllSettings(): Promise<GroupedSettings> {
    const response = await api.get('/settings');
    return response.data;
  }

  /**
   * Get all settings as a flat key-value map
   */
  async getAllSettingsAsMap(): Promise<SettingsMap> {
    const response = await api.get<Record<string, Setting[]>>('/settings/grouped');
    const grouped = response.data;
    const allSettings: Setting[] = [];

    // Flatten grouped settings
    Object.values(grouped).forEach((settings) => {
      allSettings.push(...settings);
    });

    return settingsArrayToMap(allSettings);
  }

  /**
   * Get settings by category
   */
  async getSettingsByCategory(category: SettingCategory): Promise<Setting[]> {
    const response = await api.get(`/settings/${category}`);
    return response.data;
  }

  /**
   * Get settings by category as a key-value map
   */
  async getCategorySettingsAsMap(category: SettingCategory): Promise<SettingsMap> {
    const response = await api.get(`/settings/${category}/all`);
    return response.data;
  }

  /**
   * Get a single setting by key
   */
  async getSetting(key: string): Promise<Setting> {
    const response = await api.get(`/settings/key/${key}`);
    return response.data;
  }

  /**
   * Get the typed value of a setting
   */
  async getSettingValue(key: string): Promise<any> {
    const response = await api.get(`/settings/key/${key}/value`);
    return response.data;
  }

  /**
   * Update a single setting
   */
  async updateSetting(key: string, updateDto: UpdateSettingDto): Promise<Setting> {
    const response = await api.put(`/settings/${key}`, updateDto);
    return response.data;
  }

  /**
   * Update multiple settings in a batch
   */
  async updateBatch(batchDto: SettingsBatchDto): Promise<Setting[]> {
    const response = await api.put('/settings/batch', batchDto);
    return response.data;
  }

  /**
   * Update settings for a specific category
   */
  async updateCategorySettings(
    category: SettingCategory,
    settings: Record<string, any>,
  ): Promise<Setting[]> {
    const batchUpdates = categoryToBatchUpdates(category, settings);
    return this.updateBatch({ settings: batchUpdates });
  }

  /**
   * Update all settings at once
   */
  async updateAllSettings(allSettings: Partial<AllSettings>): Promise<Setting[]> {
    const batchUpdates: BatchSettingUpdate[] = [];

    const categories: SettingCategory[] = [
      'general',
      'pos',
      'inventory',
      'sales',
      'accounting',
      'notifications',
      'system',
    ];

    for (const category of categories) {
      const categorySettings = allSettings[category] as Record<string, any>;
      if (categorySettings) {
        const updates = categoryToBatchUpdates(category, categorySettings);
        batchUpdates.push(...updates);
      }
    }

    return this.updateBatch({ settings: batchUpdates });
  }

  /**
   * Reset settings to defaults
   */
  async resetSettings(category?: SettingCategory): Promise<Setting[]> {
    const response = await api.post('/settings/reset', category ? { category } : {});
    return response.data;
  }

  /**
   * Get all available categories
   */
  async getCategories(): Promise<SettingCategory[]> {
    const response = await api.get('/settings/categories');
    return response.data;
  }

  /**
   * Get general settings
   */
  async getGeneralSettings(): Promise<GeneralSettings> {
    const response = await api.get('/settings/general/all');
    return response.data as GeneralSettings;
  }

  /**
   * Get POS settings
   */
  async getPosSettings(): Promise<PosSettings> {
    const response = await api.get('/settings/pos/all');
    return response.data as PosSettings;
  }

  /**
   * Get inventory settings
   */
  async getInventorySettings(): Promise<InventorySettings> {
    const response = await api.get('/settings/inventory/all');
    return response.data as InventorySettings;
  }

  /**
   * Get sales settings
   */
  async getSalesSettings(): Promise<SalesSettings> {
    const response = await api.get('/settings/sales/all');
    return response.data as SalesSettings;
  }

  /**
   * Get accounting settings
   */
  async getAccountingSettings(): Promise<AccountingSettings> {
    const response = await api.get('/settings/accounting/all');
    return response.data as AccountingSettings;
  }

  /**
   * Get notification settings
   */
  async getNotificationSettings(): Promise<NotificationsSettings> {
    const response = await api.get('/settings/notifications/all');
    return response.data as NotificationsSettings;
  }

  /**
   * Get system settings
   */
  async getSystemSettings(): Promise<SystemSettings> {
    const response = await api.get('/settings/system/all');
    return response.data as SystemSettings;
  }
}

export const settingsService = new SettingsService();
