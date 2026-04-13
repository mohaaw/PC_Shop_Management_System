import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { permissionsService, Role, Permission, PermissionSet } from '../services/permissions.service';
import StatusBadge from '../components/common/StatusBadge';
import { useAppTranslation } from '../contexts/LocaleContext';

const MODULES = [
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

const ACTIONS = ['create', 'read', 'update', 'delete', 'approve', 'export'];

export default function UserPermissions() {
  const { t } = useAppTranslation('user-permissions');
  const navigate = useNavigate();
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [permissionSets, setPermissionSets] = useState<PermissionSet[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionMatrix, setShowPermissionMatrix] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDescription, setNewRoleDescription] = useState('');

  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    try {
      setLoading(true);
      const [rolesRes, permissionsRes, setsRes] = await Promise.all([
        permissionsService.findAllRoles({ limit: 100 }),
        permissionsService.findAllPermissions({ limit: 500 }),
        permissionsService.findAllPermissionSets(),
      ]);
      setRoles(rolesRes.data || []);
      setPermissions(permissionsRes.data || []);
      setPermissionSets(setsRes || []);
    } catch (error) {
      console.error('Failed to load permissions data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateRole() {
    if (!newRoleName.trim()) {
      alert(t('messages.enterRoleName'));
      return;
    }

    try {
      await permissionsService.createRole({
        name: newRoleName.trim(),
        description: newRoleDescription.trim(),
      });
      await loadAllData();
      setShowRoleModal(false);
      setNewRoleName('');
      setNewRoleDescription('');
    } catch (error: any) {
      alert(error.response?.data?.message || t('messages.failedToCreate'));
    }
  }

  async function handleDeleteRole(roleId: string) {
    if (!confirm(t('messages.confirmDelete'))) {
      return;
    }

    try {
      await permissionsService.deleteRole(roleId);
      await loadAllData();
    } catch (error: any) {
      alert(error.response?.data?.message || t('messages.failedToDelete'));
    }
  }

  async function togglePermission(roleId: string, permissionId: string, isAssigned: boolean) {
    try {
      const role = roles.find(r => r.id === roleId);
      if (!role) return;

      const currentPermissionIds = role.rolePermissions?.map(rp => rp.permissionId) || [];
      let newPermissionIds: string[];

      if (isAssigned) {
        newPermissionIds = currentPermissionIds.filter(id => id !== permissionId);
      } else {
        newPermissionIds = [...currentPermissionIds, permissionId];
      }

      await permissionsService.assignPermissions(roleId, { permissionIds: newPermissionIds });
      await loadAllData();
    } catch (error) {
      console.error('Failed to update permission:', error);
      alert(t('messages.failedToUpdatePermission'));
    }
  }

  function hasPermission(role: Role, module: string, action: string): boolean {
    const permissionCode = `${module}.${action}`;
    return role.rolePermissions?.some(rp => rp.permission.code === permissionCode) || false;
  }

  function getPermissionId(module: string, action: string): string | undefined {
    const perm = permissions.find(p => p.code === `${module}.${action}`);
    return perm?.id;
  }

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 mt-1">{t('subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowPermissionMatrix(!showPermissionMatrix)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {showPermissionMatrix ? t('roles.hideMatrix') : t('roles.showMatrix')}
          </button>
          <button
            onClick={() => setShowRoleModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t('roles.newRole')}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label={t('stats.totalRoles')} value={roles.length} color="blue" />
        <StatCard label={t('stats.systemRoles')} value={roles.filter(r => r.isSystem).length} color="purple" />
        <StatCard label={t('stats.totalPermissions')} value={permissions.length} color="green" />
        <StatCard label={t('stats.permissionSets')} value={permissionSets.length} color="indigo" />
      </div>

      {/* Roles Grid */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('tabs.roles')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map(role => (
            <div
              key={role.id}
              className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow border border-gray-200"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{role.name}</h3>
                  {role.description && (
                    <p className="text-sm text-gray-500 mt-1">{role.description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {role.isSystem && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded font-medium">{t('roles.isSystem')}</span>
                  )}
                  {role.isDefault && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded font-medium">{t('roles.isDefault')}</span>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center text-sm mb-4">
                <span className="text-gray-500">{role.userCount || 0} {t('roles.users')}</span>
                <span className="text-gray-500">
                  {role.rolePermissions?.length || 0} {t('roles.permissions')}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedRole(selectedRole?.id === role.id ? null : role)}
                  className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"
                >
                  {selectedRole?.id === role.id ? t('roles.hideMatrix') : t('roles.showMatrix')}
                </button>
                {!role.isSystem && (
                  <button
                    onClick={() => handleDeleteRole(role.id)}
                    className="px-3 py-2 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                  >
                    {t('roles.deleteRole')}
                  </button>
                )}
              </div>

              {/* Expanded Role Details */}
              {selectedRole?.id === role.id && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">{t('roles.permissions')}</h4>
                  <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto">
                    {role.rolePermissions?.map(rp => (
                      <span
                        key={rp.id}
                        className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded"
                      >
                        {rp.permission.code}
                      </span>
                    ))}
                    {(!role.rolePermissions || role.rolePermissions.length === 0) && (
                      <span className="text-gray-400 text-sm">{t('messages.noRates')}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Permission Matrix */}
      {showPermissionMatrix && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('tabs.permissions')}</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 border">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase border-b border-r">{t('permissions.module')}</th>
                  {roles.map(role => (
                    <th key={role.id} className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase border-b min-w-[100px]">
                      {role.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {MODULES.map(module => (
                  <tr key={module}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 border-r capitalize">{t(`modules.${module.replace('-', '')}`) || module.replace('-', ' ')}</td>
                    {roles.map(role => (
                      <td key={`${role.id}-${module}`} className="px-4 py-2 text-center">
                        <div className="flex flex-col gap-1">
                          {ACTIONS.map(action => {
                            const hasPerm = hasPermission(role, module, action);
                            const permId = getPermissionId(module, action);
                            return (
                              <label
                                key={action}
                                className="flex items-center justify-center gap-1 text-xs"
                                title={`${module}.${action}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={hasPerm}
                                  onChange={() => permId && togglePermission(role.id, permId, hasPerm)}
                                  disabled={role.isSystem}
                                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className={`text-xs ${hasPerm ? 'text-green-600' : 'text-gray-400'}`}>
                                  {action.charAt(0).toUpperCase()}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            {t('permissions.assigned')}/{t('permissions.unassigned')} {t('messages.confirmDelete').split('.')[0]}.
          </p>
        </div>
      )}

      {/* Permission Sets */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('stats.permissionSets')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {permissionSets.map(set => (
            <div
              key={set.id}
              className="bg-white rounded-lg shadow p-4 border border-gray-200"
            >
              <h3 className="font-medium text-gray-900">{set.name}</h3>
              {set.description && (
                <p className="text-sm text-gray-500 mt-1">{set.description}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-1">
                {JSON.parse(set.permissions || '[]').slice(0, 5).map((p: string) => (
                  <span key={p} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                    {p}
                  </span>
                ))}
                {JSON.parse(set.permissions || '[]').length > 5 && (
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                    +{JSON.parse(set.permissions || '[]').length - 5} more
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('form.newRole')}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('form.roleName')} *
                </label>
                <input
                  type="text"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder={t('form.roleName')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('form.description')}
                </label>
                <textarea
                  value={newRoleDescription}
                  onChange={(e) => setNewRoleDescription(e.target.value)}
                  placeholder={t('form.description')}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setNewRoleName('');
                  setNewRoleDescription('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t('form.cancel')}
              </button>
              <button
                onClick={handleCreateRole}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {t('form.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Stat Card Component
function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    orange: 'bg-orange-50 text-orange-700',
    purple: 'bg-purple-50 text-purple-700',
    green: 'bg-green-50 text-green-700',
    teal: 'bg-teal-50 text-teal-700',
    red: 'bg-red-50 text-red-700',
    indigo: 'bg-indigo-50 text-indigo-700',
  };

  return (
    <div className={`${colorClasses[color] || 'bg-gray-50 text-gray-700'} rounded-lg p-4 text-center`}>
      <div className="text-2xl font-bold">{value.toLocaleString()}</div>
      <div className="text-xs font-medium mt-1">{label}</div>
    </div>
  );
}
