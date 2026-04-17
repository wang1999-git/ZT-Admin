import { request } from '@/utils/request';

export interface UserRecord {
  id: string;
  username: string;
  nickName: string;
  userType: string;
  email: string;
  phonenumber: string;
  sex: string;
  status: number;
  delFlag: number;
  createTime: string;
  remark?: string;
  dept?: string;
  roles?: string[];
}

export interface UserListResponse {
  rows: UserRecord[];
  total: number;
}

export interface UserParams {
  username?: string;
  phonenumber?: string;
  status?: number;
  pageNum?: number;
  pageSize?: number;
}

// 获取用户列表
export const getUserList = (params: UserParams) =>
  request.get<UserListResponse>('/system/user/list', { params });

// 获取用户详情
export const getUserDetail = (id: string) =>
  request.get<UserRecord>(`/system/user/${id}`);

// 新增用户
export const addUser = (data: Partial<UserRecord>) =>
  request.post<{ msg: string }>('/system/user', data);

// 编辑用户
export const updateUser = (data: UserRecord) =>
  request.put<{ msg: string }>('/system/user', data);

// 删除用户
export const deleteUser = (id: string) =>
  request.delete<{ msg: string }>(`/system/user/${id}`);

// 批量删除用户
export const batchDeleteUser = (ids: string[]) =>
  request.post<{ msg: string }>('/system/user/delete', { ids });

// 导出用户
export const exportUser = (params: UserParams) =>
  request.get('/system/user/export', { params, responseType: 'blob' });
