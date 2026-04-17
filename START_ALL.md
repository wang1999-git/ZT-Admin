# 完整启动指南

## 一键启动所有服务

### 方式一：分别启动（推荐）

#### 1. 启动后端服务器（新终端窗口）
```bash
cd koa-server
npm install
npm run dev
```

后端服务器将在 `http://localhost:8080` 启动

#### 2. 启动前端应用（新终端窗口）
```bash
npm install
npm run dev
```

前端应用将在 `http://localhost:5173` 启动

### 方式二：使用 npm 脚本

在项目根目录创建启动脚本（Windows）：

**start-all.bat**
```batch
@echo off
start cmd /k "cd koa-server && npm install && npm run dev"
timeout /t 3
start cmd /k "npm install && npm run dev"
```

然后运行：
```bash
start-all.bat
```

### 方式三：使用 PowerShell

```powershell
# 启动后端
Start-Process powershell -ArgumentList "cd koa-server; npm install; npm run dev"

# 等待3秒
Start-Sleep -Seconds 3

# 启动前端
Start-Process powershell -ArgumentList "npm install; npm run dev"
```

## 验证服务

### 检查后端服务
```bash
curl http://localhost:8080/health
```

应该返回：
```json
{"status":"ok"}
```

### 检查前端应用
访问 `http://localhost:5173`

## 环境配置

### 开发环境
- 前端 API 地址：`http://localhost:8080`
- 配置文件：`.env.development`

### 测试环境
- 前端 API 地址：`http://localhost:8081`
- 配置文件：`.env.test`
- 构建命令：`npm run build:test`

### 生产环境
- 前端 API 地址：`http://47.113.230.113`
- 配置文件：`.env.production`
- 构建命令：`npm run build`

## 常见问题

### 端口被占用
如果 8080 端口被占用，修改 `koa-server/app.js` 中的端口号：
```javascript
const port = 8080; // 改为其他端口，如 8081
```

### 跨域问题
后端已配置 CORS，如果仍有问题，检查 `koa-server/app.js` 中的 CORS 配置

### API 请求失败
1. 确保后端服务已启动
2. 检查 `.env.development` 中的 API 地址
3. 查看浏览器控制台的错误信息

## 测试流程

1. **启动后端服务**
   ```bash
   cd koa-server && npm run dev
   ```

2. **启动前端应用**
   ```bash
   npm run dev
   ```

3. **访问应用**
   - 打开 `http://localhost:5173`
   - 点击左侧菜单"系统管理"
   - 选择"用户管理"、"角色管理"或"菜单管理"

4. **测试功能**
   - 新增：点击"新增"按钮
   - 编辑：点击编辑图标
   - 删除：点击删除图标
   - 搜索：输入搜索条件点击"搜索"

## 生产部署

### 前端构建
```bash
npm run build
```

生成的文件在 `dist` 目录

### 后端部署
```bash
cd koa-server
npm install --production
npm start
```

## 监控和日志

### 前端日志
打开浏览器开发者工具（F12）查看控制台日志

### 后端日志
后端服务启动时会输出日志信息

## 性能优化

### 前端
- 使用 `npm run build` 进行生产构建
- 启用代码分割和懒加载

### 后端
- 使用 PM2 进行进程管理
- 配置负载均衡

## 下一步

1. 集成数据库（MongoDB/MySQL）
2. 实现用户认证和授权
3. 添加操作日志
4. 性能监控和优化
