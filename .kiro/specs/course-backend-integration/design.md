# 技术设计文档：课程后端集成

## 概述

本设计文档描述如何将现有课程管理前端页面（`Course.tsx`）与后端 API 服务（`http://10.113.63.196:8080`）进行集成。

当前状态：前端 UI 已完整实现，所有操作仅操作本地 React state，不与后端交互。

目标：
- 更新开发环境变量，指向真实后端地址
- 新建 `src/api/course.ts`，封装课程相关接口
- 新建 `src/api/auth.ts`，封装认证相关接口
- 改造 `Course.tsx`，将步骤一（基本信息提交）和步骤二（大纲提交）与后端打通

## 架构

系统采用分层架构，各层职责清晰：

```
┌─────────────────────────────────────────┐
│           Course.tsx (页面层)            │
│  - 表单状态管理                          │
│  - 调用 API 层函数                       │
│  - 处理 loading / 错误展示              │
└──────────────┬──────────────────────────┘
               │ 调用
┌──────────────▼──────────────────────────┐
│   src/api/course.ts  src/api/auth.ts    │
│           (API 封装层)                   │
│  - 定义 TypeScript 接口                  │
│  - 封装各接口调用函数                    │
└──────────────┬──────────────────────────┘
               │ 调用
┌──────────────▼──────────────────────────┐
│       src/utils/request.tsx             │
│           (HTTP 工具层)                  │
│  - axios 实例                           │
│  - Bearer token 注入                    │
│  - 统一响应解包 / 错误处理              │
└──────────────┬──────────────────────────┘
               │ HTTP
┌──────────────▼──────────────────────────┐
│   http://10.113.63.196:8080             │
│           (后端服务)                     │
└─────────────────────────────────────────┘
```

数据流（步骤一提交示例）：

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as Course.tsx
    participant A as course.ts
    participant R as request.tsx
    participant B as 后端

    U->>P: 点击"下一步"
    P->>P: 表单验证
    P->>P: setLoading(true)
    P->>A: addCourseBasicInfo(payload)
    A->>R: request.post('/api/courses/basic-info', payload)
    R->>B: POST /api/courses/basic-info
    B-->>R: { code: 200, data: Course }
    R-->>A: Course (已解包)
    A-->>P: Course
    P->>P: setCourseId(course.id)
    P->>P: setCurrentStep(1)
    P->>P: setLoading(false)
```

## 组件与接口

### 需要修改的文件

**`.env.development`**
- 将 `VITE_API_URL` 从 `http://localhost:8080` 改为 `http://10.113.63.196:8080`

**`src/api/course.ts`（新建）**

导出函数：
| 函数名 | HTTP 方法 | 路径 | 说明 |
|--------|-----------|------|------|
| `addCourseBasicInfo` | POST | `/api/courses/basic-info` | 提交课程基本信息，返回 Course |
| `uploadFile` | POST | `/api/courses/upload` | 上传文件（multipart/form-data），返回 URL |
| `addCourseOutline` | POST | `/api/courses/{courseId}/outline` | 提交课程大纲，返回 CourseChapter[] |
| `getCourseList` | GET | `/api/courses` | 获取课程列表 |
| `getCourseById` | GET | `/api/courses/{id}` | 获取单个课程 |
| `getCourseChapters` | GET | `/api/courses/{courseId}/chapters` | 获取章节列表 |
| `getChapterSections` | GET | `/api/courses/chapters/{chapterId}/sections` | 获取小节列表 |

**`src/api/auth.ts`（新建）**

导出函数：
| 函数名 | HTTP 方法 | 路径 | 说明 |
|--------|-----------|------|------|
| `login` | POST | `/api/auth/login` | 登录，返回含 JWT Token 的响应 |
| `register` | POST | `/api/auth/register` | 注册，返回注册结果 |

**`src/pages/course/Course.tsx`（修改）**

主要改动：
1. 引入 `addCourseBasicInfo`、`uploadFile`、`addCourseOutline`
2. 新增 state：`courseId`、`step1Loading`、`step2Loading`、`coverImageUrl`
3. 步骤一 `onFinish`：调用 `addCourseBasicInfo`，成功后保存 `courseId` 并跳转
4. 封面上传：使用 `customRequest` 调用 `uploadFile`
5. 步骤二"下一步"：调用 `addCourseOutline`，成功后跳转步骤三
6. 将本地 state 中的 `Chapter`/`Section` 字段名与后端模型对齐（`name` → `title`）

### 接口依赖关系

```mermaid
graph LR
    CoursePage --> CourseAPI
    CoursePage --> message["antd message"]
    CourseAPI --> RequestUtil
    AuthAPI --> RequestUtil
    RequestUtil --> Backend["后端 :8080"]
```

## 数据模型

### 后端响应模型（只读，由后端定义）

```typescript
// 统一响应格式（由 request.tsx 解包，调用方直接获得 data）
interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 课程
interface Course {
  id: number;           // int64
  title: string;
  description: string;
  price: number;
  instructorId: number; // int64
  instructorName: string;
  totalDuration: number; // int32，单位：分钟
  coverImage: string;
}

// 课程章节
interface CourseChapter {
  id: number;
  courseId: number;
  title: string;
  sortOrder: number;
  sections: CourseSection[];
}

// 课程小节
interface CourseSection {
  id: number;
  courseId: number;
  chapterId: number;
  title: string;
  sortOrder: number;
  isFree: boolean;
  videoCover: string;
  videoUrl: string;
}
```

### 前端请求 Payload 接口（定义在 `src/api/course.ts`）

```typescript
// 课程基本信息提交
interface CourseBasicInfoPayload {
  title: string;
  description: string;   // Markdown 格式的课程简介
  price: number;
  instructorName: string;
  totalDuration: number;
  coverImage: string;    // 上传后获得的文件 URL
}

// 章节提交
interface CourseChapterPayload {
  title: string;
  sortOrder: number;
  sections: CourseSectionPayload[];
}

// 小节提交
interface CourseSectionPayload {
  title: string;
  sortOrder: number;
  isFree: boolean;
  videoCover: string;
  videoUrl: string;
}
```

### 认证接口（定义在 `src/api/auth.ts`）

```typescript
interface LoginPayload {
  username: string;
  password: string;
}

interface LoginResponse {
  token: string;
  // 后端可能返回的其他用户信息字段
}

interface RegisterPayload {
  username: string;
  password: string;
}
```

### Course.tsx 本地 State 变更

当前 `Chapter` 和 `Section` 接口字段名与后端不一致，需对齐：

| 当前字段 | 修改后字段 | 说明 |
|----------|-----------|------|
| `Chapter.name` | `Chapter.title` | 与后端 `CourseChapter.title` 对齐 |
| `Section.name` | `Section.title` | 与后端 `CourseSection.title` 对齐 |
| `Section.videoFile` | `Section.videoUrl` | 上传后存储 URL 而非 File 对象 |

新增 state 字段：

```typescript
const [courseId, setCourseId] = useState<number | null>(null);
const [step1Loading, setStep1Loading] = useState(false);
const [step2Loading, setStep2Loading] = useState(false);
const [coverImageUrl, setCoverImageUrl] = useState<string>('');
```

