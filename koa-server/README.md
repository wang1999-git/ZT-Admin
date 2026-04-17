# Admin System Backend Server

基于 Koa 的后端服务器

## 安装依赖

```bash
cd koa-server
npm install
```

## 启动服务器

### 开发模式（自动重启）
```bash
npm run dev
```

### 生产模式
```bash
npm start
```

服务器将在 `http://localhost:8080` 启动

## API 端点

### 用户管理
- `GET /system/user/list` - 获取用户列表
- `GET /system/user/:id` - 获取用户详情
- `POST /system/user` - 新增用户
- `PUT /system/user` - 编辑用户
- `DELETE /system/user/:id` - 删除用户

### 角色管理
- `GET /system/role/list` - 获取角色列表
- `GET /system/role/:id` - 获取角色详情
- `POST /system/role` - 新增角色
- `PUT /system/role` - 编辑角色
- `DELETE /system/role/:id` - 删除角色

### 菜单管理
- `GET /system/menu/list` - 获取菜单列表
- `GET /system/menu/:id` - 获取菜单详情
- `POST /system/menu` - 新增菜单
- `PUT /system/menu` - 编辑菜单
- `DELETE /system/menu/:id` - 删除菜单

## 响应格式

所有 API 响应格式如下：

```json
{
  "code": 200,
  "message": "成功",
  "data": {}
}
```

## 错误处理

- `200` - 成功
- `404` - 资源不存在
- `500` - 服务器错误
