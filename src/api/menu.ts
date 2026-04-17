import { request } from '@/utils/request';

export interface MenuRecord {
  id: string;
  menuName: string;
  parentId: string;
  orderNum: number;
  path: string;
  component?: string;
  isFrame: number;
  isCache: number;
  menuType: string;
  visible: number;
  status: number;
  perms?: string;
  icon?: string;
  createTime: string;
  remark?: string;
  children?: MenuRecord[];
}

export interface MenuParams {
  menuName?: string;
  status?: number;
  pageNum?: number;
  pageSize?: number;
}

// 获取菜单列表
export const getMenuList = (params?: MenuParams) =>
  request.get<MenuRecord[]>('/system/menu/list', { params });

// 获取菜单详情
export const getMenuDetail = (id: string) =>
  request.get<MenuRecord>(`/system/menu/${id}`);

// 新增菜单
export const addMenu = (data: Partial<MenuRecord>) =>
  request.post<{ msg: string }>('/system/menu', data);

// 编辑菜单
export const updateMenu = (data: MenuRecord) =>
  request.put<{ msg: string }>('/system/menu', data);

// 删除菜单
export const deleteMenu = (id: string) =>
  request.delete<{ msg: string }>(`/system/menu/${id}`);

// 批量删除菜单
export const batchDeleteMenu = (ids: string[]) =>
  request.post<{ msg: string }>('/system/menu/delete', { ids });

// 导出菜单
export const exportMenu = (params?: MenuParams) =>
  request.get('/system/menu/export', { params, responseType: 'blob' });
