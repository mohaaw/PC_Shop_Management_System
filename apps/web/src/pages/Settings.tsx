import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Snackbar,
  CircularProgress,
  Tab,
  Tabs,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  PointOfSale,
  Inventory as InventoryIcon,
  ReceiptLong,
  AccountBalance,
  Notifications,
  Build,
  Save,
  Refresh,
  CheckCircle,
  Error as ErrorIcon,
  SettingsSuggest,
  Palette,
  Language,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService, SettingCategory, AllSettings } from '../services/settingsService';
import ThemeToggle from '../components/ThemeToggle';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useAppTranslation } from '../contexts/LocaleContext';

// ============================================================================
// Types & Interfaces
// ============================================================================

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

interface SettingsSection {
  id: SettingCategory;
  label: string;
  icon: React.ElementType;
}

// ============================================================================
// Constants
// ============================================================================

const SETTINGS_SECTIONS: SettingsSection[] = [
  { id: 'general', label: 'tabs.general', icon: SettingsIcon },
  { id: 'appearance', label: 'tabs.appearance', icon: Palette },
  { id: 'pos', label: 'tabs.pos', icon: PointOfSale },
  { id: 'inventory', label: 'tabs.inventory', icon: InventoryIcon },
  { id: 'sales', label: 'tabs.sales', icon: ReceiptLong },
  { id: 'accounting', label: 'tabs.accounting', icon: AccountBalance },
  { id: 'notifications', label: 'tabs.notifications', icon: Notifications },
  { id: 'system', label: 'tabs.system', icon: Build },
];

// ============================================================================
// Helper Components
// ============================================================================

function TabPanel({ children, value, index, ...other }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

interface SettingSwitchProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  helperText?: string;
}

function SettingSwitch({ label, value, onChange, disabled, helperText }: SettingSwitchProps) {
  return (
    <Box sx={{ mb: 2 }}>
      <FormControlLabel
        control={
          <Switch
            checked={value}
            onChange={(e) => onChange(e.target.checked)}
            disabled={disabled}
            color="primary"
          />
        }
        label={
          <Box>
            <Typography variant="body1">{label}</Typography>
            {helperText && (
              <Typography variant="caption" color="text.secondary">
                {helperText}
              </Typography>
            )}
          </Box>
        }
        disabled={disabled}
        sx={{ display: 'block', mb: 1 }}
      />
    </Box>
  );
}

interface SettingTextFieldProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  multiline?: boolean;
  rows?: number;
  disabled?: boolean;
  helperText?: string;
  required?: boolean;
  error?: boolean;
  fullWidth?: boolean;
}

function SettingTextField({
  label,
  value,
  onChange,
  type = 'text',
  multiline = false,
  rows = 2,
  disabled = false,
  helperText,
  required = false,
  error = false,
  fullWidth = true,
}: SettingTextFieldProps) {
  return (
    <TextField
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      type={type}
      multiline={multiline}
      rows={rows}
      disabled={disabled}
      helperText={helperText}
      required={required}
      error={error}
      fullWidth={fullWidth}
      sx={{ mb: 2 }}
      variant="outlined"
    />
  );
}

interface SettingSelectProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  options: { value: string | number; label: string }[];
  disabled?: boolean;
  helperText?: string;
  fullWidth?: boolean;
}

function SettingSelect({
  label,
  value,
  onChange,
  options,
  disabled = false,
  helperText,
  fullWidth = true,
}: SettingSelectProps) {
  return (
    <FormControl fullWidth={fullWidth} sx={{ mb: 2 }} disabled={disabled}>
      <InputLabel>{label}</InputLabel>
      <Select
        value={value}
        label={label}
        onChange={(e) => onChange(String(e.target.value))}
        labelId={`${label.toLowerCase()}-label`}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
      {helperText && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
          {helperText}
        </Typography>
      )}
    </FormControl>
  );
}

// ============================================================================
// Settings Category Components
// ============================================================================

function AppearanceSettings() {
  const { t, locale, direction } = useAppTranslation('settings');

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('sections.appearanceSettings')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('appearance.customizeSubtitle')}
      </Typography>

      <Grid container spacing={3}>
        {/* Theme Settings */}
        <Grid item xs={12}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight="600" gutterBottom>
              {t('sections.themeSettings')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('appearance.themeMode')}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <ThemeToggle color="primary" size="large" showTooltip={false} />
              <Box>
                <Typography variant="body1" fontWeight="500">
                  {locale === 'en' ? t('theme.light') : t('theme.dark')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {locale === 'en' ? t('theme.switchToDark') : t('theme.switchToLight')}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Language Settings */}
        <Grid item xs={12}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight="600" gutterBottom>
              {t('sections.languageSettings')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('language.selectLanguage')}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <LanguageSwitcher color="primary" size="large" variant="menu" showTooltip={false} />
              <Box>
                <Typography variant="body1" fontWeight="500">
                  {locale === 'en' ? t('language.english') : t('language.arabic')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {direction === 'ltr' ? t('language.leftToRight') : t('language.rightToLeft')}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Current Settings Display */}
        <Grid item xs={12}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight="600" gutterBottom>
              {t('appearance.currentSettings')}
            </Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('appearance.currentTheme')}
                </Typography>
                <Typography variant="body1" fontWeight="500">
                  {t('theme.light')} / {t('theme.dark')}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('appearance.currentLanguage')}
                </Typography>
                <Typography variant="body1" fontWeight="500">
                  {locale === 'en' ? t('language.english') : t('language.arabic')}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('appearance.textDirection')}
                </Typography>
                <Typography variant="body1" fontWeight="500">
                  {direction === 'ltr' ? t('appearance.leftToRight') : t('appearance.rightToLeft')}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  {t('appearance.localeCode')}
                </Typography>
                <Typography variant="body1" fontWeight="500">
                  {locale}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

interface GeneralSettingsProps {
  settings: AllSettings['general'];
  onChange: (key: keyof AllSettings['general'], value: any) => void;
  disabled?: boolean;
}

function GeneralSettings({ settings, onChange, disabled }: GeneralSettingsProps) {
  const { t } = useAppTranslation('settings');

  const currencyOptions = [
    { value: 'USD', label: t('currencies.USD') },
    { value: 'EUR', label: t('currencies.EUR') },
    { value: 'GBP', label: t('currencies.GBP') },
    { value: 'JPY', label: t('currencies.JPY') },
    { value: 'CAD', label: t('currencies.CAD') },
    { value: 'AUD', label: t('currencies.AUD') },
  ];

  const timezoneOptions = [
    { value: 'UTC', label: t('timezones.UTC') },
    { value: 'America/New_York', label: t('timezones.America/New_York') },
    { value: 'America/Chicago', label: t('timezones.America/Chicago') },
    { value: 'America/Denver', label: t('timezones.America/Denver') },
    { value: 'America/Los_Angeles', label: t('timezones.America/Los_Angeles') },
    { value: 'Europe/London', label: t('timezones.Europe/London') },
    { value: 'Europe/Paris', label: t('timezones.Europe/Paris') },
    { value: 'Europe/Berlin', label: t('timezones.Europe/Berlin') },
    { value: 'Asia/Tokyo', label: t('timezones.Asia/Tokyo') },
    { value: 'Asia/Shanghai', label: t('timezones.Asia/Shanghai') },
  ];

  const languageOptions = [
    { value: 'en', label: t('languages.en') },
    { value: 'es', label: t('languages.es') },
    { value: 'fr', label: t('languages.fr') },
    { value: 'de', label: t('languages.de') },
    { value: 'it', label: t('languages.it') },
    { value: 'pt', label: t('languages.pt') },
    { value: 'zh', label: t('languages.zh') },
    { value: 'ja', label: t('languages.ja') },
  ];

  const dateFormatOptions = [
    { value: 'MM/DD/YYYY', label: t('dateFormats.MM/DD/YYYY') },
    { value: 'DD/MM/YYYY', label: t('dateFormats.DD/MM/YYYY') },
    { value: 'YYYY-MM-DD', label: t('dateFormats.YYYY-MM-DD') },
    { value: 'DD.MM.YYYY', label: t('dateFormats.DD.MM.YYYY') },
  ];

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('sections.generalSettings')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('general.shopName')}
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('general.shopName')}
            value={settings.storeName}
            onChange={(value) => onChange('storeName', value)}
            disabled={disabled}
            required
            helperText={t('company.companyName')}
          />
          <SettingTextField
            label={t('general.address')}
            value={settings.address}
            onChange={(value) => onChange('address', value)}
            multiline
            rows={2}
            disabled={disabled}
            helperText={t('company.address')}
          />
          <SettingTextField
            label={t('general.phone')}
            value={settings.phone}
            onChange={(value) => onChange('phone', value)}
            type="tel"
            disabled={disabled}
          />
          <SettingTextField
            label={t('general.email')}
            value={settings.email}
            onChange={(value) => onChange('email', value)}
            type="email"
            disabled={disabled}
          />
          <SettingTextField
            label={t('general.taxId')}
            value={settings.taxId}
            onChange={(value) => onChange('taxId', value)}
            disabled={disabled}
            helperText={t('general.taxIdHelper')}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <SettingSelect
            label={t('general.currency')}
            value={settings.currency}
            onChange={(value) => onChange('currency', value)}
            options={currencyOptions}
            disabled={disabled}
            helperText={t('general.currencyHelper')}
          />
          <SettingSelect
            label={t('general.timezone')}
            value={settings.timezone}
            onChange={(value) => onChange('timezone', value)}
            options={timezoneOptions}
            disabled={disabled}
            helperText={t('general.timezoneHelper')}
          />
          <SettingSelect
            label={t('general.language')}
            value={settings.language}
            onChange={(value) => onChange('language', value)}
            options={languageOptions}
            disabled={disabled}
            helperText={t('general.languageHelper')}
          />
          <SettingSelect
            label={t('general.dateFormat')}
            value={settings.dateFormat}
            onChange={(value) => onChange('dateFormat', value)}
            options={dateFormatOptions}
            disabled={disabled}
            helperText={t('general.dateFormatHelper')}
          />
          <SettingTextField
            label={t('general.logoUrl')}
            value={settings.logoUrl}
            onChange={(value) => onChange('logoUrl', value)}
            disabled={disabled}
            helperText={t('general.logoUrlHelper')}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

interface PosSettingsProps {
  settings: AllSettings['pos'];
  onChange: (key: keyof AllSettings['pos'], value: any) => void;
  disabled?: boolean;
}

function PosSettings({ settings, onChange, disabled }: PosSettingsProps) {
  const { t } = useAppTranslation('settings');

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('pos.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('pos.subtitle')}
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {t('pos.behavior')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('pos.enableBarcodeScanner')}
              value={settings.enableBarcodeScanner}
              onChange={(value) => onChange('enableBarcodeScanner', value)}
              disabled={disabled}
              helperText={t('pos.enableBarcodeScannerHelper')}
            />
            <SettingSwitch
              label={t('pos.autoCalculateChange')}
              value={settings.autoCalculateChange}
              onChange={(value) => onChange('autoCalculateChange', value)}
              disabled={disabled}
              helperText={t('pos.autoCalculateChangeHelper')}
            />
            <SettingSwitch
              label={t('pos.requireCustomerForSale')}
              value={settings.requireCustomerForSale}
              onChange={(value) => onChange('requireCustomerForSale', value)}
              disabled={disabled}
              helperText={t('pos.requireCustomerForSaleHelper')}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('pos.printReceiptAfterSale')}
              value={settings.printReceiptAfterSale}
              onChange={(value) => onChange('printReceiptAfterSale', value)}
              disabled={disabled}
              helperText={t('pos.printReceiptAfterSaleHelper')}
            />
            <SettingSwitch
              label={t('pos.allowNegativeInventory')}
              value={settings.allowNegativeInventory}
              onChange={(value) => onChange('allowNegativeInventory', value)}
              disabled={disabled}
              helperText={t('pos.allowNegativeInventoryHelper')}
            />
            <SettingSwitch
              label={t('pos.taxIncluded')}
              value={settings.taxIncluded}
              onChange={(value) => onChange('taxIncluded', value)}
              disabled={disabled}
              helperText={t('pos.taxIncludedHelper')}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('pos.defaultTaxRate')}
            value={settings.defaultTaxRate}
            onChange={(value) => onChange('defaultTaxRate', value)}
            type="number"
            disabled={disabled}
            helperText={t('pos.defaultTaxRateHelper')}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('pos.receiptFooter')}
            value={settings.receiptFooter}
            onChange={(value) => onChange('receiptFooter', value)}
            multiline
            rows={2}
            disabled={disabled}
            helperText={t('pos.receiptFooterHelper')}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

interface InventorySettingsProps {
  settings: AllSettings['inventory'];
  onChange: (key: keyof AllSettings['inventory'], value: any) => void;
  disabled?: boolean;
}

function InventorySettings({ settings, onChange, disabled }: InventorySettingsProps) {
  const { t } = useAppTranslation('settings');

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('inventory.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('inventory.subtitle')}
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {t('inventory.tracking')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('inventory.trackStockLevels')}
              value={settings.trackStockLevels}
              onChange={(value) => onChange('trackStockLevels', value)}
              disabled={disabled}
              helperText={t('inventory.trackStockLevelsHelper')}
            />
            <SettingSwitch
              label={t('inventory.lowStockAlerts')}
              value={settings.lowStockAlerts}
              onChange={(value) => onChange('lowStockAlerts', value)}
              disabled={disabled}
              helperText={t('inventory.lowStockAlertsHelper')}
            />
            <SettingSwitch
              label={t('inventory.trackSerialNumbers')}
              value={settings.trackSerialNumbers}
              onChange={(value) => onChange('trackSerialNumbers', value)}
              disabled={disabled}
              helperText={t('inventory.trackSerialNumbersHelper')}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('inventory.autoGeneratePurchaseOrders')}
              value={settings.autoGeneratePurchaseOrders}
              onChange={(value) => onChange('autoGeneratePurchaseOrders', value)}
              disabled={disabled}
              helperText={t('inventory.autoGeneratePurchaseOrdersHelper')}
            />
            <SettingSwitch
              label={t('inventory.autoReorderEnabled')}
              value={settings.autoReorderEnabled}
              onChange={(value) => onChange('autoReorderEnabled', value)}
              disabled={disabled}
              helperText={t('inventory.autoReorderEnabledHelper')}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('inventory.defaultLowStockThreshold')}
            value={settings.defaultLowStockThreshold}
            onChange={(value) => onChange('defaultLowStockThreshold', value)}
            type="number"
            disabled={disabled}
            helperText={t('inventory.defaultLowStockThresholdHelper')}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('inventory.defaultReorderQuantity')}
            value={settings.defaultReorderQuantity}
            onChange={(value) => onChange('defaultReorderQuantity', value)}
            type="number"
            disabled={disabled}
            helperText={t('inventory.defaultReorderQuantityHelper')}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

interface SalesSettingsProps {
  settings: AllSettings['sales'];
  onChange: (key: keyof AllSettings['sales'], value: any) => void;
  disabled?: boolean;
}

function SalesSettings({ settings, onChange, disabled }: SalesSettingsProps) {
  const { t } = useAppTranslation('settings');

  const paymentMethodOptions = [
    { value: 'cash', label: t('paymentMethods.cash') },
    { value: 'card', label: t('paymentMethods.card') },
    { value: 'bank_transfer', label: t('paymentMethods.bank_transfer') },
    { value: 'check', label: t('paymentMethods.check') },
    { value: 'digital_wallet', label: t('paymentMethods.digital_wallet') },
  ];

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('sales.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('sales.subtitle')}
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {t('sales.options')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('sales.enableQuotes')}
              value={settings.enableQuotes}
              onChange={(value) => onChange('enableQuotes', value)}
              disabled={disabled}
              helperText={t('sales.enableQuotesHelper')}
            />
            <SettingSwitch
              label={t('sales.enableReturns')}
              value={settings.enableReturns}
              onChange={(value) => onChange('enableReturns', value)}
              disabled={disabled}
              helperText={t('sales.enableReturnsHelper')}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SettingSelect
            label={t('sales.defaultPaymentMethod')}
            value={settings.defaultPaymentMethod}
            onChange={(value) => onChange('defaultPaymentMethod', value)}
            options={paymentMethodOptions}
            disabled={disabled}
            helperText={t('sales.defaultPaymentMethodHelper')}
          />
          <SettingTextField
            label={t('sales.invoicePrefix')}
            value={settings.invoicePrefix}
            onChange={(value) => onChange('invoicePrefix', value)}
            disabled={disabled}
            helperText={t('sales.invoicePrefixHelper')}
          />
          <SettingTextField
            label={t('sales.invoiceSuffix')}
            value={settings.invoiceSuffix}
            onChange={(value) => onChange('invoiceSuffix', value)}
            disabled={disabled}
            helperText={t('sales.invoiceSuffixHelper')}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('sales.defaultWarrantyMonths')}
            value={settings.defaultWarrantyMonths}
            onChange={(value) => onChange('defaultWarrantyMonths', value)}
            type="number"
            disabled={disabled}
            helperText={t('sales.defaultWarrantyMonthsHelper')}
          />
          <SettingTextField
            label={t('sales.returnWindowDays')}
            value={settings.returnWindowDays}
            onChange={(value) => onChange('returnWindowDays', value)}
            type="number"
            disabled={disabled}
            helperText={t('sales.returnWindowDaysHelper')}
          />
          <SettingTextField
            label={t('sales.termsAndConditions')}
            value={settings.termsAndConditions}
            onChange={(value) => onChange('termsAndConditions', value)}
            multiline
            rows={4}
            disabled={disabled}
            helperText={t('sales.termsAndConditionsHelper')}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

interface AccountingSettingsProps {
  settings: AllSettings['accounting'];
  onChange: (key: keyof AllSettings['accounting'], value: any) => void;
  disabled?: boolean;
}

function AccountingSettings({ settings, onChange, disabled }: AccountingSettingsProps) {
  const { t } = useAppTranslation('settings');

  const accountingMethodOptions = [
    { value: 'accrual', label: t('accountingMethods.accrual') },
    { value: 'cash', label: t('accountingMethods.cash') },
  ];

  const fiscalYearOptions = [
    { value: '01-01', label: t('fiscalYearStart.01-01') },
    { value: '04-01', label: t('fiscalYearStart.04-01') },
    { value: '07-01', label: t('fiscalYearStart.07-01') },
    { value: '10-01', label: t('fiscalYearStart.10-01') },
  ];

  const currencyOptions = [
    { value: 'USD', label: t('currencies.USD') },
    { value: 'EUR', label: t('currencies.EUR') },
    { value: 'GBP', label: t('currencies.GBP') },
    { value: 'JPY', label: t('currencies.JPY') },
    { value: 'CAD', label: t('currencies.CAD') },
    { value: 'AUD', label: t('currencies.AUD') },
  ];

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('accounting.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('accounting.subtitle')}
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {t('accounting.options')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('accounting.enableTaxCalculation')}
              value={settings.enableTaxCalculation}
              onChange={(value) => onChange('enableTaxCalculation', value)}
              disabled={disabled}
              helperText={t('accounting.enableTaxCalculationHelper')}
            />
            <SettingSwitch
              label={t('accounting.enableMultiCurrency')}
              value={settings.enableMultiCurrency}
              onChange={(value) => onChange('enableMultiCurrency', value)}
              disabled={disabled}
              helperText={t('accounting.enableMultiCurrencyHelper')}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <SettingSelect
              label={t('accounting.accountingMethod')}
              value={settings.defaultAccountingMethod}
              onChange={(value) => onChange('defaultAccountingMethod', value)}
              options={accountingMethodOptions}
              disabled={disabled}
              helperText={t('accounting.accountingMethodHelper')}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('accounting.taxRate')}
            value={settings.taxRate}
            onChange={(value) => onChange('taxRate', value)}
            type="number"
            disabled={disabled}
            helperText={t('accounting.taxRateHelper')}
          />
          <SettingSelect
            label={t('accounting.currency')}
            value={settings.currency}
            onChange={(value) => onChange('currency', value)}
            options={currencyOptions}
            disabled={disabled}
            helperText={t('accounting.currencyHelper')}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SettingSelect
            label={t('accounting.fiscalYearStart')}
            value={settings.fiscalYearStart}
            onChange={(value) => onChange('fiscalYearStart', value)}
            options={fiscalYearOptions}
            disabled={disabled}
            helperText={t('accounting.fiscalYearStartHelper')}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

interface NotificationsSettingsProps {
  settings: AllSettings['notifications'];
  onChange: (key: keyof AllSettings['notifications'], value: any) => void;
  disabled?: boolean;
}

function NotificationsSettings({ settings, onChange, disabled }: NotificationsSettingsProps) {
  const { t } = useAppTranslation('settings');

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('notifications.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('notifications.subtitle')}
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {t('notifications.emailNotifications')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('notifications.enableEmailNotifications')}
              value={settings.emailNotifications}
              onChange={(value) => onChange('emailNotifications', value)}
              disabled={disabled}
              helperText={t('notifications.enableEmailNotificationsHelper')}
            />
            <SettingSwitch
              label={t('notifications.lowStockAlerts')}
              value={settings.lowStockAlerts}
              onChange={(value) => onChange('lowStockAlerts', value)}
              disabled={disabled}
              helperText={t('notifications.lowStockAlertsHelper')}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('notifications.dailySalesSummary')}
              value={settings.dailySalesSummary}
              onChange={(value) => onChange('dailySalesSummary', value)}
              disabled={disabled}
              helperText={t('notifications.dailySalesSummaryHelper')}
            />
            <SettingSwitch
              label={t('notifications.newCustomerRegistration')}
              value={settings.newCustomerRegistration}
              onChange={(value) => onChange('newCustomerRegistration', value)}
              disabled={disabled}
              helperText={t('notifications.newCustomerRegistrationHelper')}
            />
          </Grid>
        </Grid>
      </Paper>

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {t('notifications.pushNotifications')}
        </Typography>
        <SettingSwitch
          label={t('notifications.enablePushNotifications')}
          value={settings.enablePushNotifications}
          onChange={(value) => onChange('enablePushNotifications', value)}
          disabled={disabled}
          helperText={t('notifications.enablePushNotificationsHelper')}
        />
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('notifications.adminEmail')}
            value={settings.adminEmail}
            onChange={(value) => onChange('adminEmail', value)}
            type="email"
            disabled={disabled}
            helperText={t('notifications.adminEmailHelper')}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('notifications.smtpHost')}
            value={settings.smtpHost}
            onChange={(value) => onChange('smtpHost', value)}
            disabled={disabled}
            helperText={t('notifications.smtpHostHelper')}
          />
          <SettingTextField
            label={t('notifications.smtpPort')}
            value={settings.smtpPort}
            onChange={(value) => onChange('smtpPort', value)}
            type="number"
            disabled={disabled}
            helperText={t('notifications.smtpPortHelper')}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

interface SystemSettingsProps {
  settings: AllSettings['system'];
  onChange: (key: keyof AllSettings['system'], value: any) => void;
  disabled?: boolean;
}

function SystemSettings({ settings, onChange, disabled }: SystemSettingsProps) {
  const { t } = useAppTranslation('settings');

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3, color: 'primary.main' }}>
        {t('system.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('system.subtitle')}
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {t('system.status')}
        </Typography>
        <SettingSwitch
          label={t('system.maintenanceMode')}
          value={settings.maintenanceMode}
          onChange={(value) => onChange('maintenanceMode', value)}
          disabled={disabled}
          helperText={t('system.maintenanceModeHelper')}
        />
        <SettingSwitch
          label={t('system.debugMode')}
          value={settings.debugMode}
          onChange={(value) => onChange('debugMode', value)}
          disabled={disabled}
          helperText={t('system.debugModeHelper')}
        />
        <SettingSwitch
          label={t('system.enableAuditLog')}
          value={settings.enableAuditLog}
          onChange={(value) => onChange('enableAuditLog', value)}
          disabled={disabled}
          helperText={t('system.enableAuditLogHelper')}
        />
      </Paper>

      <Paper variant="outlined" sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {t('system.security')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <SettingSwitch
              label={t('system.requireSpecialChars')}
              value={settings.passwordRequireSpecialChars}
              onChange={(value) => onChange('passwordRequireSpecialChars', value)}
              disabled={disabled}
              helperText={t('system.requireSpecialCharsHelper')}
            />
            <SettingSwitch
              label={t('system.requireNumbers')}
              value={settings.passwordRequireNumbers}
              onChange={(value) => onChange('passwordRequireNumbers', value)}
              disabled={disabled}
              helperText={t('system.requireNumbersHelper')}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('system.sessionTimeout')}
            value={settings.sessionTimeout}
            onChange={(value) => onChange('sessionTimeout', value)}
            type="number"
            disabled={disabled}
            helperText={t('system.sessionTimeoutHelper')}
          />
          <SettingTextField
            label={t('system.maxLoginAttempts')}
            value={settings.maxLoginAttempts}
            onChange={(value) => onChange('maxLoginAttempts', value)}
            type="number"
            disabled={disabled}
            helperText={t('system.maxLoginAttemptsHelper')}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SettingTextField
            label={t('system.passwordMinLength')}
            value={settings.passwordMinLength}
            onChange={(value) => onChange('passwordMinLength', value)}
            type="number"
            disabled={disabled}
            helperText={t('system.passwordMinLengthHelper')}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

// ============================================================================
// Main Settings Component
// ============================================================================

export default function Settings() {
  const { t } = useAppTranslation('settings');
  const [activeTab, setActiveTab] = useState(0);
  const [autoSave, setAutoSave] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  const queryClient = useQueryClient();

  // Default settings structure
  const defaultSettings: AllSettings = useMemo(
    () => ({
      general: {
        storeName: '',
        address: '',
        phone: '',
        email: '',
        taxId: '',
        currency: 'USD',
        timezone: 'UTC',
        language: 'en',
        dateFormat: 'MM/DD/YYYY',
        logoUrl: '',
      },
      appearance: {
        themeMode: 'light',
        language: 'en',
      },
      pos: {
        defaultLocationId: '',
        taxIncluded: false,
        enableBarcodeScanner: true,
        receiptFooter: '',
        autoCalculateChange: true,
        requireCustomerForSale: false,
        printReceiptAfterSale: true,
        allowNegativeInventory: false,
        defaultTaxRate: 0,
      },
      inventory: {
        trackStockLevels: true,
        lowStockAlerts: true,
        autoGeneratePurchaseOrders: false,
        trackSerialNumbers: true,
        defaultLowStockThreshold: 10,
        autoReorderEnabled: false,
        defaultReorderQuantity: 50,
      },
      sales: {
        defaultPaymentMethod: 'cash',
        invoicePrefix: 'INV-',
        invoiceSuffix: '',
        termsAndConditions: '',
        defaultWarrantyMonths: 12,
        enableQuotes: true,
        enableReturns: true,
        returnWindowDays: 30,
      },
      accounting: {
        taxRate: 0,
        currency: 'USD',
        fiscalYearStart: '01-01',
        enableTaxCalculation: true,
        defaultAccountingMethod: 'accrual',
        enableMultiCurrency: false,
      },
      notifications: {
        emailNotifications: true,
        lowStockAlerts: true,
        dailySalesSummary: true,
        newCustomerRegistration: false,
        enablePushNotifications: true,
        adminEmail: '',
        smtpHost: '',
        smtpPort: 587,
      },
      system: {
        maintenanceMode: false,
        debugMode: false,
        sessionTimeout: 60,
        maxLoginAttempts: 5,
        passwordMinLength: 8,
        passwordRequireSpecialChars: true,
        passwordRequireNumbers: true,
        enableAuditLog: true,
      },
    }),
    [],
  );

  // State for each settings category
  const [generalSettings, setGeneralSettings] = useState<AllSettings['general']>(
    defaultSettings.general,
  );
  const [appearanceSettings, setAppearanceSettings] = useState<AllSettings['appearance']>({
    themeMode: 'light',
    language: 'en',
  });
  const [posSettings, setPosSettings] = useState<AllSettings['pos']>(defaultSettings.pos);
  const [inventorySettings, setInventorySettings] = useState<AllSettings['inventory']>(
    defaultSettings.inventory,
  );
  const [salesSettings, setSalesSettings] = useState<AllSettings['sales']>(defaultSettings.sales);
  const [accountingSettings, setAccountingSettings] = useState<AllSettings['accounting']>(
    defaultSettings.accounting,
  );
  const [notificationsSettings, setNotificationsSettings] = useState<AllSettings['notifications']>(
    defaultSettings.notifications,
  );
  const [systemSettings, setSystemSettings] = useState<AllSettings['system']>(
    defaultSettings.system,
  );

  // Fetch settings from API
  const { data, isLoading, error } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      await settingsService.getAllSettings();
      return settingsService.getAllSettingsAsMap();
    },
    retry: 2,
  });

  // Update settings mutation
  const updateMutation = useMutation({
    mutationFn: async (allSettings: Partial<AllSettings>) => {
      return settingsService.updateAllSettings(allSettings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      showSnackbar(t('messages.saveSuccess'), 'success');
    },
    onError: (error: any) => {
      showSnackbar(`Failed to save settings: ${error.message}`, 'error');
    },
  });

  // Reset settings mutation
  const resetMutation = useMutation({
    mutationFn: async () => {
      return settingsService.resetSettings();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      showSnackbar(t('messages.saveSuccess'), 'success');
    },
    onError: (error: any) => {
      showSnackbar(`Failed to reset settings: ${error.message}`, 'error');
    },
  });

  // Load settings when data is fetched
  useEffect(() => {
    if (data) {
      // Update each category's state with fetched data
      if (data.storeName !== undefined) setGeneralSettings((prev: AllSettings['general']) => ({ ...prev, ...data }));
      if (data.enableBarcodeScanner !== undefined)
        setPosSettings((prev: AllSettings['pos']) => ({ ...prev, ...data }));
      if (data.trackStockLevels !== undefined)
        setInventorySettings((prev: AllSettings['inventory']) => ({ ...prev, ...data }));
      if (data.defaultPaymentMethod !== undefined)
        setSalesSettings((prev: AllSettings['sales']) => ({ ...prev, ...data }));
      if (data.taxRate !== undefined)
        setAccountingSettings((prev: AllSettings['accounting']) => ({ ...prev, ...data }));
      if (data.emailNotifications !== undefined)
        setNotificationsSettings((prev: AllSettings['notifications']) => ({ ...prev, ...data }));
      if (data.maintenanceMode !== undefined)
        setSystemSettings((prev: AllSettings['system']) => ({ ...prev, ...data }));
    }
  }, [data]);

  // Check for unsaved changes
  const hasChanges = useMemo(() => {
    if (!data) return false;
    return (
      JSON.stringify(generalSettings) !== JSON.stringify(defaultSettings.general) ||
      JSON.stringify(posSettings) !== JSON.stringify(defaultSettings.pos) ||
      JSON.stringify(inventorySettings) !== JSON.stringify(defaultSettings.inventory) ||
      JSON.stringify(salesSettings) !== JSON.stringify(defaultSettings.sales) ||
      JSON.stringify(accountingSettings) !== JSON.stringify(defaultSettings.accounting) ||
      JSON.stringify(notificationsSettings) !== JSON.stringify(defaultSettings.notifications) ||
      JSON.stringify(systemSettings) !== JSON.stringify(defaultSettings.system)
    );
  }, [data, generalSettings, posSettings, inventorySettings, salesSettings, accountingSettings, notificationsSettings, systemSettings, defaultSettings]);

  // Auto-save effect
  useEffect(() => {
    if (autoSave && hasChanges && !isLoading) {
      const timer = setTimeout(() => {
        handleSave();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [autoSave, hasChanges, isLoading]);

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSave = () => {
    updateMutation.mutate({
      general: generalSettings,
      pos: posSettings,
      inventory: inventorySettings,
      sales: salesSettings,
      accounting: accountingSettings,
      notifications: notificationsSettings,
      system: systemSettings,
    });
  };

  const handleReset = () => {
    if (window.confirm(t('messages.confirmReset'))) {
      resetMutation.mutate();
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Render loading state
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '80vh',
        }}
      >
        <CircularProgress size={60} />
        <Typography sx={{ ml: 2 }}>{t('messages.loading')}</Typography>
      </Box>
    );
  }

  // Render error state
  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {t('messages.loadError')}
        </Alert>
        <Button variant="contained" onClick={() => queryClient.invalidateQueries({ queryKey: ['settings'] })}>
          {t('messages.retry')}
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {t('title')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('subtitle')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
                color="primary"
              />
            }
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SettingsSuggest fontSize="small" />
                <span>{t('messages.autoSave')}</span>
              </Box>
            }
          />
          <Tooltip title={hasChanges ? t('messages.unsavedChanges') : t('messages.allChangesSaved')}>
            <IconButton color={hasChanges ? 'warning' : 'success'}>
              {hasChanges ? <ErrorIcon /> : <CheckCircle />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Tabs Navigation */}
        <Grid item xs={12} md={3}>
          <Paper variant="outlined">
            <Tabs
              orientation="vertical"
              value={activeTab}
              onChange={handleTabChange}
              aria-label={t('ariaLabel')}
              sx={{ borderRight: 1, borderColor: 'divider' }}
            >
              {SETTINGS_SECTIONS.map((section) => (
                <Tab
                  key={section.id}
                  icon={<section.icon />}
                  iconPosition="start"
                  label={t(section.label)}
                  id={`settings-tab-${section.id}`}
                  aria-controls={`settings-tabpanel-${section.id}`}
                  sx={{
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    minHeight: 56,
                  }}
                />
              ))}
            </Tabs>
          </Paper>
        </Grid>

        {/* Tab Panels */}
        <Grid item xs={12} md={9}>
          <Paper variant="outlined" sx={{ p: 3, minHeight: 500 }}>
            <TabPanel value={activeTab} index={0}>
              <GeneralSettings
                settings={generalSettings}
                onChange={(key, value) => {
                  setGeneralSettings((prev: AllSettings['general']) => ({ ...prev, [key]: value }));
                }}
                disabled={updateMutation.isPending}
              />
            </TabPanel>
            <TabPanel value={activeTab} index={1}>
              <AppearanceSettings />
            </TabPanel>
            <TabPanel value={activeTab} index={2}>
              <PosSettings
                settings={posSettings}
                onChange={(key, value) => {
                  setPosSettings((prev: AllSettings['pos']) => ({ ...prev, [key]: value }));
                }}
                disabled={updateMutation.isPending}
              />
            </TabPanel>
            <TabPanel value={activeTab} index={3}>
              <InventorySettings
                settings={inventorySettings}
                onChange={(key, value) => {
                  setInventorySettings((prev: AllSettings['inventory']) => ({ ...prev, [key]: value }));
                }}
                disabled={updateMutation.isPending}
              />
            </TabPanel>
            <TabPanel value={activeTab} index={4}>
              <SalesSettings
                settings={salesSettings}
                onChange={(key, value) => {
                  setSalesSettings((prev: AllSettings['sales']) => ({ ...prev, [key]: value }));
                }}
                disabled={updateMutation.isPending}
              />
            </TabPanel>
            <TabPanel value={activeTab} index={5}>
              <AccountingSettings
                settings={accountingSettings}
                onChange={(key, value) => {
                  setAccountingSettings((prev: AllSettings['accounting']) => ({ ...prev, [key]: value }));
                }}
                disabled={updateMutation.isPending}
              />
            </TabPanel>
            <TabPanel value={activeTab} index={6}>
              <NotificationsSettings
                settings={notificationsSettings}
                onChange={(key, value) => {
                  setNotificationsSettings((prev: AllSettings['notifications']) => ({ ...prev, [key]: value }));
                }}
                disabled={updateMutation.isPending}
              />
            </TabPanel>
            <TabPanel value={activeTab} index={7}>
              <SystemSettings
                settings={systemSettings}
                onChange={(key, value) => {
                  setSystemSettings((prev: AllSettings['system']) => ({ ...prev, [key]: value }));
                }}
                disabled={updateMutation.isPending}
              />
            </TabPanel>

            {/* Action Buttons */}
            <Divider sx={{ my: 3 }} />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                variant="outlined"
                color="error"
                startIcon={<Refresh />}
                onClick={handleReset}
                disabled={resetMutation.isPending || updateMutation.isPending}
              >
                {t('messages.resetSettings')}
              </Button>
              <Button
                variant="contained"
                color="primary"
                startIcon={updateMutation.isPending ? <CircularProgress size={20} /> : <Save />}
                onClick={handleSave}
                disabled={!hasChanges || updateMutation.isPending}
              >
                {updateMutation.isPending ? t('messages.saving') : t('messages.saveChanges')}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
