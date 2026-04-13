import api from './api';

// ========== ROLE TYPES ==========

export interface Role {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  isDefault: boolean;
  permissions: string;
  createdAt: string;
  updatedAt: string;
  userCount?: number;
  rolePermissions?: RolePermission[];
  users?: any[];
  permissionSets?: any[];
}

export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  role: Role;
  permission: Permission;
}

export interface CreateRoleDto {
  name: string;
  description?: string;
  isDefault?: boolean;
  permissionIds?: string[];
}

export interface UpdateRoleDto {
  name?: string;
  description?: string;
  isDefault?: boolean;
  permissionIds?: string[];
}

export interface RoleQueryDto {
  search?: string;
  isSystem?: boolean;
  page?: number;
  limit?: number;
}

// ========== PERMISSION TYPES ==========

export interface Permission {
  id: string;
  code: string;
  module: string;
  action: string;
  resource?: string;
  conditions?: string;
  description?: string;
  isSystem: boolean;
  createdAt: string;
  rolePermissions?: RolePermission[];
}

export interface CreatePermissionDto {
  code: string;
  module: string;
  action: string;
  resource?: string;
  description?: string;
  conditions?: string;
}

export interface UpdatePermissionDto {
  description?: string;
  conditions?: string;
}

export interface PermissionQueryDto {
  module?: string;
  action?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// ========== PERMISSION SET TYPES ==========

export interface PermissionSet {
  id: string;
  name: string;
  description?: string;
  permissions: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  roleId?: string;
  roles?: any[];
}

export interface CreatePermissionSetDto {
  name: string;
  description?: string;
  permissions: string[];
}

export interface UpdatePermissionSetDto {
  name?: string;
  description?: string;
  permissions?: string[];
}

// ========== USER PERMISSION TYPES ==========

export interface AssignRoleToUserDto {
  roleId: string;
}

export interface UserPermissions {
  userId: string;
  email: string;
  role: string;
  permissions: string[];
  permissionDetails: Permission[];
}

export interface PermissionCheckResult {
  allowed: boolean;
  userId: string;
  module: string;
  action: string;
  resource?: string;
}

export interface AssignPermissionsDto {
  permissionIds: string[];
}

// ========== PERMISSIONS SERVICE ==========

export const permissionsService = {
  // ========== ROLES ==========

  /**
   * Get all roles with filtering and pagination
   */
  async findAllRoles(query: RoleQueryDto = {}) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    const response = await api.get(`/api/permissions/roles?${params.toString()}`);
    return response.data;
  },

  /**
   * Get a single role by ID
   */
  async findOneRole(id: string): Promise<Role> {
    const response = await api.get(`/api/permissions/roles/${id}`);
    return response.data;
  },

  /**
   * Get roles (alias for findAllRoles)
   */
  async getRoles(query: RoleQueryDto = {}) {
    const response = await this.findAllRoles(query);
    return response.data;
  },

  /**
   * Create a new role
   */
  async createRole(dto: CreateRoleDto): Promise<Role> {
    const response = await api.post('/api/permissions/roles', dto);
    return response.data;
  },

  /**
   * Update a role
   */
  async updateRole(id: string, dto: UpdateRoleDto): Promise<Role> {
    const response = await api.put(`/api/permissions/roles/${id}`, dto);
    return response.data;
  },

  /**
   * Delete a role
   */
  async deleteRole(id: string) {
    const response = await api.delete(`/api/permissions/roles/${id}`);
    return response.data;
  },

  /**
   * Assign permissions to a role
   */
  async assignPermissions(id: string, dto: AssignPermissionsDto): Promise<Role> {
    const response = await api.post(`/api/permissions/roles/${id}/permissions`, dto);
    return response.data;
  },

  // ========== PERMISSIONS ==========

  /**
   * Get all permissions with filtering and pagination
   */
  async findAllPermissions(query: PermissionQueryDto = {}) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    const response = await api.get(`/api/permissions?${params.toString()}`);
    return response.data;
  },

  /**
   * Get a single permission by ID
   */
  async findOnePermission(id: string): Promise<Permission> {
    const response = await api.get(`/api/permissions/${id}`);
    return response.data;
  },

  /**
   * Create a new permission
   */
  async createPermission(dto: CreatePermissionDto): Promise<Permission> {
    const response = await api.post('/api/permissions', dto);
    return response.data;
  },

  /**
   * Update a permission
   */
  async updatePermission(id: string, dto: UpdatePermissionDto): Promise<Permission> {
    const response = await api.put(`/api/permissions/${id}`, dto);
    return response.data;
  },

  /**
   * Delete a permission
   */
  async deletePermission(id: string) {
    const response = await api.delete(`/api/permissions/${id}`);
    return response.data;
  },

  // ========== PERMISSION SETS ==========

  /**
   * Get all permission sets
   */
  async findAllPermissionSets(): Promise<PermissionSet[]> {
    const response = await api.get('/api/permissions/sets');
    return response.data;
  },

  /**
   * Get a single permission set by ID
   */
  async findOnePermissionSet(id: string): Promise<PermissionSet> {
    const response = await api.get(`/api/permissions/sets/${id}`);
    return response.data;
  },

  /**
   * Create a new permission set
   */
  async createPermissionSet(dto: CreatePermissionSetDto): Promise<PermissionSet> {
    const response = await api.post('/api/permissions/sets', dto);
    return response.data;
  },

  /**
   * Update a permission set
   */
  async updatePermissionSet(id: string, dto: UpdatePermissionSetDto): Promise<PermissionSet> {
    const response = await api.put(`/api/permissions/sets/${id}`, dto);
    return response.data;
  },

  /**
   * Delete a permission set
   */
  async deletePermissionSet(id: string) {
    const response = await api.delete(`/api/permissions/sets/${id}`);
    return response.data;
  },

  // ========== USER PERMISSIONS ==========

  /**
   * Assign a role to a user
   */
  async assignRoleToUser(userId: string, dto: AssignRoleToUserDto) {
    const response = await api.post(`/api/permissions/users/${userId}/role`, dto);
    return response.data;
  },

  /**
   * Get permissions for a user
   */
  async getUserPermissions(userId: string): Promise<UserPermissions> {
    const response = await api.get(`/api/permissions/users/${userId}/permissions`);
    return response.data;
  },

  /**
   * Check if a user has a specific permission
   */
  async checkPermission(
    userId: string,
    module: string,
    action: string,
    resource?: string,
  ): Promise<PermissionCheckResult> {
    const params = new URLSearchParams({ module, action });
    if (resource) params.append('resource', resource);
    const response = await api.get(`/api/permissions/users/${userId}/check?${params.toString()}`);
    return response.data;
  },

  /**
   * Check if user has a specific permission code
   */
  async hasPermission(userId: string, permissionCode: string): Promise<boolean> {
    const response = await api.post(`/api/permissions/users/${userId}/has-permission`, {
      permissionCode,
    });
    return response.data.allowed;
  },

  // ========== SEED DATA ==========

  /**
   * Seed default permissions and roles
   */
  async seedDefaultPermissions() {
    const response = await api.post('/api/permissions/seed');
    return response.data;
  },
};

export default permissionsService;
