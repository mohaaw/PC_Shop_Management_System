import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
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

@Injectable()
export class PermissionsService {
  constructor(private prisma: PrismaService) {}

  // ========== ROLES ==========

  async findAllRoles(query: RoleQueryDto) {
    const { search, isSystem, page = 1, limit = 50 } = query;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (isSystem !== undefined) {
      where.isSystem = isSystem;
    }

    const [total, roles] = await Promise.all([
      this.prisma.role.count({ where }),
      this.prisma.role.findMany({
        where,
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
          users: {
            select: {
              id: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      data: roles.map((role) => ({
        ...role,
        userCount: role.users.length,
        permissions: role.rolePermissions.map((rp) => rp.permission),
      })),
      total,
      page,
      limit,
    };
  }

  async findOneRole(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
        users: {
          select: {
            id: true,
            email: true,
            employee: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        permissionSets: true,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role ${id} not found`);
    }

    return {
      ...role,
      userCount: role.users.length,
      permissions: role.rolePermissions.map((rp) => rp.permission),
    };
  }

  async createRole(dto: CreateRoleDto) {
    // Check if role name already exists
    const existing = await this.prisma.role.findUnique({
      where: { name: dto.name },
    });

    if (existing) {
      throw new BadRequestException('Role name already exists');
    }

    const role = await this.prisma.role.create({
      data: {
        name: dto.name,
        description: dto.description,
        isDefault: dto.isDefault || false,
        isSystem: false,
        permissions: '[]',
      },
    });

    // Assign permissions if provided
    if (dto.permissionIds && dto.permissionIds.length > 0) {
      await this.prisma.rolePermission.createMany({
        data: dto.permissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
        })),
      });
    }

    return this.findOneRole(role.id);
  }

  async updateRole(id: string, dto: UpdateRoleDto) {
    const role = await this.findOneRole(id);
    if (!role) {
      throw new NotFoundException(`Role ${id} not found`);
    }

    // Cannot update system roles
    if (role.isSystem) {
      throw new BadRequestException('Cannot update system roles');
    }

    // Check if new name already exists
    if (dto.name && dto.name !== role.name) {
      const existing = await this.prisma.role.findUnique({
        where: { name: dto.name },
      });

      if (existing && existing.id !== id) {
        throw new BadRequestException('Role name already exists');
      }
    }

    const updateData: any = {
      name: dto.name,
      description: dto.description,
      isDefault: dto.isDefault,
    };

    const updated = await this.prisma.role.update({
      where: { id },
      data: updateData,
    });

    // Update permissions if provided
    if (dto.permissionIds) {
      // Delete existing permissions
      await this.prisma.rolePermission.deleteMany({
        where: { roleId: id },
      });

      // Add new permissions
      if (dto.permissionIds.length > 0) {
        await this.prisma.rolePermission.createMany({
          data: dto.permissionIds.map((permissionId) => ({
            roleId: id,
            permissionId,
          })),
        });
      }
    }

    return this.findOneRole(id);
  }

  async deleteRole(id: string) {
    const role = await this.findOneRole(id);
    if (!role) {
      throw new NotFoundException(`Role ${id} not found`);
    }

    // Cannot delete system roles
    if (role.isSystem) {
      throw new BadRequestException('Cannot delete system roles');
    }

    // Cannot delete default role
    if (role.isDefault) {
      throw new BadRequestException('Cannot delete default role');
    }

    // Check if role has users
    if (role.userCount > 0) {
      throw new BadRequestException('Cannot delete role with assigned users');
    }

    return this.prisma.role.delete({
      where: { id },
    });
  }

  async assignPermissions(id: string, dto: AssignPermissionsDto) {
    const role = await this.findOneRole(id);
    if (!role) {
      throw new NotFoundException(`Role ${id} not found`);
    }

    // Delete existing permissions
    await this.prisma.rolePermission.deleteMany({
      where: { roleId: id },
    });

    // Add new permissions
    if (dto.permissionIds.length > 0) {
      await this.prisma.rolePermission.createMany({
        data: dto.permissionIds.map((permissionId) => ({
          roleId: id,
          permissionId,
        })),
      });
    }

    return this.findOneRole(id);
  }

  // ========== PERMISSIONS ==========

  async findAllPermissions(query: PermissionQueryDto) {
    const { module, action, search, page = 1, limit = 100 } = query;

    const where: any = {};

    if (module) {
      where.module = module;
    }

    if (action) {
      where.action = action;
    }

    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { module: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, permissions] = await Promise.all([
      this.prisma.permission.count({ where }),
      this.prisma.permission.findMany({
        where,
        include: {
          rolePermissions: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: [{ module: 'asc' }, { action: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      data: permissions.map((p) => ({
        ...p,
        roles: p.rolePermissions.map((rp) => rp.role),
      })),
      total,
      page,
      limit,
    };
  }

  async findOnePermission(id: string) {
    const permission = await this.prisma.permission.findUnique({
      where: { id },
      include: {
        rolePermissions: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!permission) {
      throw new NotFoundException(`Permission ${id} not found`);
    }

    return permission;
  }

  async createPermission(dto: CreatePermissionDto) {
    // Check if permission code already exists
    const existing = await this.prisma.permission.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new BadRequestException('Permission code already exists');
    }

    return this.prisma.permission.create({
      data: {
        code: dto.code,
        module: dto.module,
        action: dto.action,
        resource: dto.resource,
        description: dto.description,
        conditions: dto.conditions,
        isSystem: false,
      },
    });
  }

  async updatePermission(id: string, dto: UpdatePermissionDto) {
    const permission = await this.findOnePermission(id);
    if (!permission) {
      throw new NotFoundException(`Permission ${id} not found`);
    }

    // Cannot update system permissions
    if (permission.isSystem) {
      throw new BadRequestException('Cannot update system permissions');
    }

    return this.prisma.permission.update({
      where: { id },
      data: {
        description: dto.description,
        conditions: dto.conditions,
      },
    });
  }

  async deletePermission(id: string) {
    const permission = await this.findOnePermission(id);
    if (!permission) {
      throw new NotFoundException(`Permission ${id} not found`);
    }

    // Cannot delete system permissions
    if (permission.isSystem) {
      throw new BadRequestException('Cannot delete system permissions');
    }

    return this.prisma.permission.delete({
      where: { id },
    });
  }

  // ========== PERMISSION SETS ==========

  async findAllPermissionSets() {
    return this.prisma.permissionSet.findMany({
      include: {
        roles: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOnePermissionSet(id: string) {
    const permissionSet = await this.prisma.permissionSet.findUnique({
      where: { id },
      include: {
        roles: true,
      },
    });

    if (!permissionSet) {
      throw new NotFoundException(`PermissionSet ${id} not found`);
    }

    return permissionSet;
  }

  async createPermissionSet(dto: CreatePermissionSetDto) {
    // Check if name already exists
    const existing = await this.prisma.permissionSet.findUnique({
      where: { name: dto.name },
    });

    if (existing) {
      throw new BadRequestException('PermissionSet name already exists');
    }

    return this.prisma.permissionSet.create({
      data: {
        name: dto.name,
        description: dto.description,
        permissions: JSON.stringify(dto.permissions),
        isSystem: false,
      },
    });
  }

  async updatePermissionSet(id: string, dto: UpdatePermissionSetDto) {
    const permissionSet = await this.findOnePermissionSet(id);
    if (!permissionSet) {
      throw new NotFoundException(`PermissionSet ${id} not found`);
    }

    // Cannot update system permission sets
    if (permissionSet.isSystem) {
      throw new BadRequestException('Cannot update system permission sets');
    }

    return this.prisma.permissionSet.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        permissions: dto.permissions ? JSON.stringify(dto.permissions) : undefined,
      },
    });
  }

  async deletePermissionSet(id: string) {
    const permissionSet = await this.findOnePermissionSet(id);
    if (!permissionSet) {
      throw new NotFoundException(`PermissionSet ${id} not found`);
    }

    // Cannot delete system permission sets
    if (permissionSet.isSystem) {
      throw new BadRequestException('Cannot delete system permission sets');
    }

    return this.prisma.permissionSet.delete({
      where: { id },
    });
  }

  // ========== USER PERMISSIONS ==========

  async assignRoleToUser(userId: string, dto: AssignRoleToUserDto) {
    const role = await this.prisma.role.findUnique({
      where: { id: dto.roleId },
    });

    if (!role) {
      throw new NotFoundException(`Role ${dto.roleId} not found`);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { roleId: dto.roleId },
      include: {
        Role: true,
      },
    });
  }

  async getUserPermissions(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        Role: {
          include: {
            rolePermissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    const permissions = user.Role?.rolePermissions.map((rp) => rp.permission) || [];

    return {
      userId: user.id,
      email: user.email,
      role: user.Role?.name || 'No Role',
      permissions: permissions.map((p) => p.code),
      permissionDetails: permissions,
    };
  }

  async checkPermission(userId: string, module: string, action: string, resource?: string) {
    const userPermissions = await this.getUserPermissions(userId);

    // Check for wildcard permission
    const wildcardCode = `${module}.*`;
    const specificCode = `${module}.${action}`;

    const hasPermission =
      userPermissions.permissions.includes(wildcardCode) ||
      userPermissions.permissions.includes(specificCode) ||
      userPermissions.permissions.includes('*') ||
      userPermissions.permissions.includes('admin');

    return {
      allowed: hasPermission,
      userId,
      module,
      action,
      resource,
    };
  }

  async hasPermission(userId: string, permissionCode: string): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);
    return (
      userPermissions.permissions.includes(permissionCode) ||
      userPermissions.permissions.includes('*') ||
      userPermissions.permissions.includes('admin')
    );
  }

  // ========== SEED DEFAULT DATA ==========

  async seedDefaultPermissions() {
    const modules = [
      'products',
      'sales',
      'pos',
      'inventory',
      'customers',
      'suppliers',
      'purchase-orders',
      'employees',
      'reports',
      'settings',
      'service-repairs',
      'warranty-rma',
      'permissions',
    ];

    const actions = ['create', 'read', 'update', 'delete', 'approve', 'export'];

    for (const module of modules) {
      for (const action of actions) {
        const code = `${module}.${action}`;
        await this.prisma.permission.upsert({
          where: { code },
          update: {},
          create: {
            code,
            module,
            action,
            description: `${action.charAt(0).toUpperCase() + action.slice(1)} ${module.replace('-', ' ')}`,
            isSystem: true,
          },
        });
      }
    }

    // Create default roles
    const defaultRoles = [
      {
        name: 'Admin',
        description: 'Full system access',
        isSystem: true,
        isDefault: false,
      },
      {
        name: 'Manager',
        description: 'Manage daily operations',
        isSystem: true,
        isDefault: false,
      },
      {
        name: 'Cashier',
        description: 'POS and sales operations',
        isSystem: true,
        isDefault: true,
      },
      {
        name: 'Inventory Manager',
        description: 'Manage inventory and stock',
        isSystem: true,
        isDefault: false,
      },
      {
        name: 'Technician',
        description: 'Service and repair operations',
        isSystem: true,
        isDefault: false,
      },
    ];

    for (const role of defaultRoles) {
      await this.prisma.role.upsert({
        where: { name: role.name },
        update: {},
        create: {
          ...role,
          permissions: '[]',
        },
      });
    }

    // Assign all permissions to Admin role
    const adminRole = await this.prisma.role.findUnique({
      where: { name: 'Admin' },
    });

    if (adminRole) {
      const allPermissions = await this.prisma.permission.findMany({
        select: { id: true },
      });

      await this.prisma.rolePermission.deleteMany({
        where: { roleId: adminRole.id },
      });

      await this.prisma.rolePermission.createMany({
        data: allPermissions.map((p) => ({
          roleId: adminRole.id,
          permissionId: p.id,
        })),
      });
    }

    return { success: true, message: 'Default permissions seeded successfully' };
  }
}
