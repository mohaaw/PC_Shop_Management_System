import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseEnumPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { Setting } from '@prisma/client';
import {
  UpdateSettingDto,
  SettingCategory,
  SettingType,
  SettingDto,
  GroupedSettingsDto,
  SettingsBatchDto,
  ResetSettingsDto,
} from './dto';

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all settings' })
  @ApiResponse({ status: 200, description: 'Returns all settings grouped by category', type: GroupedSettingsDto })
  @ApiQuery({
    name: 'category',
    required: false,
    enum: SettingCategory,
    description: 'Filter settings by category',
  })
  async findAll(
    @Query('category', new DefaultValuePipe(undefined), new ParseEnumPipe(SettingCategory, { optional: true }))
    category?: SettingCategory,
  ): Promise<Setting[] | Record<string, Setting[]>> {
    if (category) {
      return this.settingsService.findByCategory(category);
    }
    return this.settingsService.getGroupedByCategory();
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all available setting categories' })
  @ApiResponse({ status: 200, description: 'Returns all available categories', type: [String] })
  getCategories(): SettingCategory[] {
    return this.settingsService.getCategories();
  }

  @Get('grouped')
  @ApiOperation({ summary: 'Get settings grouped by category' })
  @ApiResponse({ status: 200, description: 'Returns settings grouped by category', type: GroupedSettingsDto })
  async getGroupedByCategory(): Promise<Record<string, Setting[]>> {
    return this.settingsService.getGroupedByCategory();
  }

  @Get(':category')
  @ApiOperation({ summary: 'Get settings by category' })
  @ApiParam({ name: 'category', enum: SettingCategory, description: 'Setting category' })
  @ApiResponse({ status: 200, description: 'Returns settings for the specified category', type: [SettingDto] })
  async findByCategory(
    @Param('category', new ParseEnumPipe(SettingCategory))
    category: SettingCategory,
  ): Promise<Setting[]> {
    return this.settingsService.findByCategory(category);
  }

  @Get('key/:key')
  @ApiOperation({ summary: 'Get a single setting by key' })
  @ApiParam({ name: 'key', description: 'Setting key (e.g., general.storeName)' })
  @ApiResponse({ status: 200, description: 'Returns the specified setting', type: SettingDto })
  @ApiResponse({ status: 404, description: 'Setting not found' })
  async findOne(@Param('key') key: string): Promise<Setting> {
    return this.settingsService.findOne(key);
  }

  @Get('key/:key/value')
  @ApiOperation({ summary: 'Get the typed value of a setting' })
  @ApiParam({ name: 'key', description: 'Setting key' })
  @ApiResponse({ status: 200, description: 'Returns the typed value' })
  @ApiResponse({ status: 404, description: 'Setting not found' })
  async getTypedValue(@Param('key') key: string): Promise<any> {
    return this.settingsService.getTypedValue(key);
  }

  @Put(':key')
  @ApiOperation({ summary: 'Update a setting' })
  @ApiParam({ name: 'key', description: 'Setting key (e.g., general.storeName)' })
  @ApiBody({ type: UpdateSettingDto })
  @ApiResponse({ status: 200, description: 'Setting updated successfully', type: SettingDto })
  @ApiResponse({ status: 404, description: 'Setting not found' })
  async update(
    @Param('key') key: string,
    @Body() updateDto: UpdateSettingDto,
  ): Promise<Setting> {
    return this.settingsService.update(key, updateDto);
  }

  @Put('batch')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update multiple settings in a single request' })
  @ApiBody({ type: SettingsBatchDto })
  @ApiResponse({ status: 200, description: 'Settings updated successfully', type: [SettingDto] })
  @ApiResponse({ status: 400, description: 'Invalid request body' })
  async batchUpdate(@Body() batchDto: SettingsBatchDto): Promise<Setting[]> {
    return this.settingsService.batchUpdate(batchDto);
  }

  @Post('reset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset settings to defaults' })
  @ApiBody({ type: ResetSettingsDto, required: false })
  @ApiResponse({ status: 200, description: 'Settings reset successfully', type: [SettingDto] })
  async resetToDefaults(@Body() resetDto?: ResetSettingsDto): Promise<Setting[]> {
    return this.settingsService.resetToDefaults(resetDto?.category);
  }

  @Post('initialize')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initialize default settings (for first-time setup)' })
  @ApiResponse({ status: 200, description: 'Default settings initialized' })
  async initializeDefaults(): Promise<void> {
    return this.settingsService.initializeDefaults();
  }

  @Delete(':key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a setting' })
  @ApiParam({ name: 'key', description: 'Setting key to delete' })
  @ApiResponse({ status: 204, description: 'Setting deleted successfully' })
  @ApiResponse({ status: 404, description: 'Setting not found' })
  async delete(@Param('key') key: string): Promise<void> {
    await this.settingsService.delete(key);
  }

  // Convenience endpoints for specific categories

  @Get('general/all')
  @ApiOperation({ summary: 'Get all general settings as key-value map' })
  @ApiResponse({ status: 200, description: 'Returns general settings as map' })
  async getGeneralSettings(): Promise<Record<string, any>> {
    return this.settingsService.getCategoryAsMap(SettingCategory.GENERAL);
  }

  @Get('pos/all')
  @ApiOperation({ summary: 'Get all POS settings as key-value map' })
  @ApiResponse({ status: 200, description: 'Returns POS settings as map' })
  async getPosSettings(): Promise<Record<string, any>> {
    return this.settingsService.getCategoryAsMap(SettingCategory.POS);
  }

  @Get('inventory/all')
  @ApiOperation({ summary: 'Get all inventory settings as key-value map' })
  @ApiResponse({ status: 200, description: 'Returns inventory settings as map' })
  async getInventorySettings(): Promise<Record<string, any>> {
    return this.settingsService.getCategoryAsMap(SettingCategory.INVENTORY);
  }

  @Get('sales/all')
  @ApiOperation({ summary: 'Get all sales settings as key-value map' })
  @ApiResponse({ status: 200, description: 'Returns sales settings as map' })
  async getSalesSettings(): Promise<Record<string, any>> {
    return this.settingsService.getCategoryAsMap(SettingCategory.SALES);
  }

  @Get('accounting/all')
  @ApiOperation({ summary: 'Get all accounting settings as key-value map' })
  @ApiResponse({ status: 200, description: 'Returns accounting settings as map' })
  async getAccountingSettings(): Promise<Record<string, any>> {
    return this.settingsService.getCategoryAsMap(SettingCategory.ACCOUNTING);
  }

  @Get('notifications/all')
  @ApiOperation({ summary: 'Get all notification settings as key-value map' })
  @ApiResponse({ status: 200, description: 'Returns notification settings as map' })
  async getNotificationSettings(): Promise<Record<string, any>> {
    return this.settingsService.getCategoryAsMap(SettingCategory.NOTIFICATIONS);
  }

  @Get('system/all')
  @ApiOperation({ summary: 'Get all system settings as key-value map' })
  @ApiResponse({ status: 200, description: 'Returns system settings as map' })
  async getSystemSettings(): Promise<Record<string, any>> {
    return this.settingsService.getCategoryAsMap(SettingCategory.SYSTEM);
  }
}
