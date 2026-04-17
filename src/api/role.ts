import { request } from '@/utils/request';

export interface RoleRecord {
  id: string;
  roleName: string;
  roleKey: string;
  roleSort: number;
  status: number;
  delFlag: number;
  createTime: string;
  remark?: string;
  permissions?: string[];
}

export interface RoleListResponse {
  rows: RoleRecord[];
  total: number;
}

export interface RoleParams {
  roleName?: string;
  roleKey?: string;
  status?: number;
  pageNum?: number;
  pageSize?: number;
}

// 获取角色列表
export const getRoleList = (params: RoleParams) =>
  request.get<RoleListResponse>('/system/role/list', { params });

// 获取角色详情
export const getRoleDetail = (id: string) =>
  request.get<RoleRecord>(`/system/role/${id}`);

// 新增角色
export const addRole = (data: Partial<RoleRecord>) =>
  request.post<{ msg: string }>('/system/role', data);

// 编辑角色
export const updateRole = (data: RoleRecord) =>
  request.put<{ msg: string }>('/system/role', data);

// 删除角色
export const deleteRole = (id: string) =>
  request.delete<{ msg: string }>(`/system/role/${id}`);

// 批量删除角色
export const batchDeleteRole = (ids: string[]) =>
  request.post<{ msg: string }>('/system/role/delete', { ids });

// 获取权限列表
export const getPermissionList = () =>
  request.get('/system/role/permissions');

// 导出角色
export const exportRole = (params: RoleParams) =>
  request.get('/system/role/export', { params, responseType: 'blob' });
