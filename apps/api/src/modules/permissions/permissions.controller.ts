import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { PermissionsService } from './permissions.service';
import {
  CreateRoleDto,
  UpdateRoleDto,
  CreatePermissionDto,
  UpdatePermissionDto,
  CreatePermissionSetDto,
  UpdatePermissionSetDto,
  AssignPermissionsDto,
  AssignRoleToUserDto,
  PermissionQueryDto,
  RoleQueryDto,
} from './dto';

@Controller('api/permissions')
@UseGuards(JwtAuthGuard)
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  // ========== ROLES ==========

  @Get('roles')
  async findAllRoles(@Query() query: RoleQueryDto) {
    return this.permissionsService.findAllRoles(query);
  }

  @Get('roles/:id')
  async findOneRole(@Param('id', ParseUUIDPipe) id: string) {
    return this.permissionsService.findOneRole(id);
  }

  @Post('roles')
  async createRole(@Body() dto: CreateRoleDto) {
    return this.permissionsService.createRole(dto);
  }

  @Put('roles/:id')
  async updateRole(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateRoleDto) {
    return this.permissionsService.updateRole(id, dto);
  }

  @Delete('roles/:id')
  async deleteRole(@Param('id', ParseUUIDPipe) id: string) {
    return this.permissionsService.deleteRole(id);
  }

  @Post('roles/:id/permissions')
  async assignPermissions(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AssignPermissionsDto) {
    return this.permissionsService.assignPermissions(id, dto);
  }

  // ========== PERMISSIONS ==========

  @Get('permissions')
  async findAllPermissions(@Query() query: PermissionQueryDto) {
    return this.permissionsService.findAllPermissions(query);
  }

  @Get('permissions/:id')
  async findOnePermission(@Param('id', ParseUUIDPipe) id: string) {
    return this.permissionsService.findOnePermission(id);
  }

  @Post('permissions')
  async createPermission(@Body() dto: CreatePermissionDto) {
    return this.permissionsService.createPermission(dto);
  }

  @Put('permissions/:id')
  async updatePermission(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePermissionDto) {
    return this.permissionsService.updatePermission(id, dto);
  }

  @Delete('permissions/:id')
  async deletePermission(@Param('id', ParseUUIDPipe) id: string) {
    return this.permissionsService.deletePermission(id);
  }

  // ========== PERMISSION SETS ==========

  @Get('sets')
  async findAllPermissionSets() {
    return this.permissionsService.findAllPermissionSets();
  }

  @Get('sets/:id')
  async findOnePermissionSet(@Param('id', ParseUUIDPipe) id: string) {
    return this.permissionsService.findOnePermissionSet(id);
  }

  @Post('sets')
  async createPermissionSet(@Body() dto: CreatePermissionSetDto) {
    return this.permissionsService.createPermissionSet(dto);
  }

  @Put('sets/:id')
  async updatePermissionSet(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePermissionSetDto) {
    return this.permissionsService.updatePermissionSet(id, dto);
  }

  @Delete('sets/:id')
  async deletePermissionSet(@Param('id', ParseUUIDPipe) id: string) {
    return this.permissionsService.deletePermissionSet(id);
  }

  // ========== USER PERMISSIONS ==========

  @Get('users/:userId/permissions')
  async getUserPermissions(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.permissionsService.getUserPermissions(userId);
  }

  @Post('users/:userId/role')
  async assignRoleToUser(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: AssignRoleToUserDto,
  ) {
    return this.permissionsService.assignRoleToUser(userId, dto);
  }

  @Post('users/:userId/check')
  async checkPermission(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query('module') module: string,
    @Query('action') action: string,
    @Query('resource') resource?: string,
  ) {
    return this.permissionsService.checkPermission(userId, module, action, resource);
  }

  @Get('users/:userId/has-permission')
  async hasPermission(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query('code') code: string,
  ) {
    const hasPermission = await this.permissionsService.hasPermission(userId, code);
    return { userId, code, hasPermission };
  }

  // ========== ADMIN ==========

  @Post('seed')
  async seedDefaultPermissions() {
    return this.permissionsService.seedDefaultPermissions();
  }
}
