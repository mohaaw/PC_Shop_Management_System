// DTOs for permissions module (Phase 3)

export class CreateRoleDto {
  name: string;
  description?: string;
  isDefault?: boolean;
  permissionIds?: string[];
}

export class UpdateRoleDto {
  name?: string;
  description?: string;
  isDefault?: boolean;
  permissionIds?: string[];
}

export class CreatePermissionDto {
  code: string;
  module: string;
  action: string;
  resource?: string;
  description?: string;
  conditions?: string;
}

export class UpdatePermissionDto {
  description?: string;
  conditions?: string;
}

export class CreatePermissionSetDto {
  name: string;
  description?: string;
  permissions: string[]; // Array of permission codes
}

export class UpdatePermissionSetDto {
  name?: string;
  description?: string;
  permissions?: string[];
}

export class AssignPermissionsDto {
  permissionIds: string[];
}

export class AssignRoleToUserDto {
  roleId: string;
}

export class CheckPermissionDto {
  userId: string;
  module: string;
  action: string;
  resource?: string;
}

export class PermissionQueryDto {
  module?: string;
  action?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export class RoleQueryDto {
  search?: string;
  isSystem?: boolean;
  page?: number;
  limit?: number;
}
