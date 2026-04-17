# 需求文档

## 简介

本功能将前端课程管理页面（`Course.tsx`）与后端 API 服务（`http://10.113.63.196:8080`）进行集成。当前前端页面已有完整 UI，但所有操作仅操作本地 state，不与后端交互。本次集成需要：更新环境变量、封装课程相关 API 层、封装认证 API 层，并将课程创建向导的两个步骤（基本信息、课程大纲）与后端接口打通。

## 词汇表

- **Course_API**：封装课程相关后端接口的前端模块（`src/api/course.ts`）
- **Auth_API**：封装认证相关后端接口的前端模块（`src/api/auth.ts`）
- **Request_Util**：已有的 axios 封装工具（`src/utils/request.tsx`），负责统一处理 Bearer token 和响应格式
- **Course_Page**：课程管理页面组件（`src/pages/course/Course.tsx`）
- **Course**：课程数据模型，包含字段：`id`、`title`、`description`、`price`、`instructorId`、`instructorName`、`totalDuration`、`coverImage`
- **CourseChapter**：课程章节数据模型，包含字段：`id`、`courseId`、`title`、`sortOrder`、`sections`
- **CourseSection**：课程小节数据模型，包含字段：`id`、`courseId`、`chapterId`、`title`、`sortOrder`、`isFree`、`videoCover`、`videoUrl`
- **统一响应格式**：后端返回的标准格式 `{ code: number, message: string, data: T }`，已由 Request_Util 处理，调用方直接获得 `data` 字段
- **courseId**：步骤一提交基本信息后，后端返回的课程唯一标识，需在步骤二提交大纲时使用
- **JWT Token**：登录成功后后端返回的身份令牌，存储于 `localStorage` 的 `token` 字段

---

## 需求

### 需求 1：更新开发环境 API 地址

**用户故事：** 作为开发者，我希望前端开发环境指向真实后端服务，以便在开发过程中能够调用真实接口。

#### 验收标准

1. THE Course_Page SHALL 通过 `VITE_API_URL` 环境变量读取后端服务地址。
2. WHEN 开发环境启动时，THE Request_Util SHALL 使用 `http://10.113.63.196:8080` 作为 `baseURL`。

---

### 需求 2：封装课程 API 模块

**用户故事：** 作为前端开发者，我希望有统一的课程 API 封装模块，以便在页面组件中直接调用，而无需关心请求细节。

#### 验收标准

1. THE Course_API SHALL 导出 `addCourseBasicInfo(data: CourseBasicInfoPayload)` 函数，调用 `POST /api/courses/basic-info`，返回创建后的 Course 对象。
2. THE Course_API SHALL 导出 `uploadFile(file: File)` 函数，调用 `POST /api/courses/upload`（`multipart/form-data`），返回上传后的文件 URL 字符串。
3. THE Course_API SHALL 导出 `addCourseOutline(courseId: string, chapters: CourseChapterPayload[])` 函数，调用 `POST /api/courses/{courseId}/outline`，返回创建后的 CourseChapter 数组。
4. THE Course_API SHALL 导出 `getCourseList()` 函数，调用 `GET /api/courses`，返回 Course 数组。
5. THE Course_API SHALL 导出 `getCourseById(id: string)` 函数，调用 `GET /api/courses/{id}`，返回单个 Course 对象。
6. THE Course_API SHALL 导出 `getCourseChapters(courseId: string)` 函数，调用 `GET /api/courses/{courseId}/chapters`，返回 CourseChapter 数组。
7. THE Course_API SHALL 导出 `getChapterSections(chapterId: string)` 函数，调用 `GET /api/courses/chapters/{chapterId}/sections`，返回 CourseSection 数组。
8. THE Course_API SHALL 使用 Request_Util 发起所有请求，复用其 Bearer token 注入和统一错误处理逻辑。
9. THE Course_API SHALL 在同一文件中定义并导出 `CourseBasicInfoPayload`、`CourseChapterPayload`、`CourseSectionPayload` TypeScript 接口，与后端数据模型字段保持一致。

---

### 需求 3：封装认证 API 模块

**用户故事：** 作为前端开发者，我希望有独立的认证 API 封装模块，以便统一管理登录和注册接口。

#### 验收标准

1. THE Auth_API SHALL 导出 `login(username: string, password: string)` 函数，调用 `POST /api/auth/login`，返回包含 JWT Token 的响应数据。
2. THE Auth_API SHALL 导出 `register(username: string, password: string)` 函数，调用 `POST /api/auth/register`，返回注册结果。
3. THE Auth_API SHALL 使用 Request_Util 发起所有请求。
4. THE Auth_API SHALL 在同一文件中定义并导出 `LoginPayload`、`LoginResponse`、`RegisterPayload` TypeScript 接口。

---

### 需求 4：步骤一——提交课程基本信息

**用户故事：** 作为课程创建者，我希望在填写完课程基本信息后点击"下一步"时，数据能够提交到后端，以便课程记录被持久化保存。

#### 验收标准

1. WHEN 用户在步骤一点击"下一步"且表单验证通过时，THE Course_Page SHALL 调用 `Course_API.addCourseBasicInfo`，将表单数据（课程标题、主讲老师、总时长、课程简介、价格）提交到后端。
2. WHEN `Course_API.addCourseBasicInfo` 返回成功时，THE Course_Page SHALL 将后端返回的 `courseId` 保存到组件 state 中，并跳转到步骤二。
3. WHEN `Course_API.addCourseBasicInfo` 返回失败时，THE Course_Page SHALL 保持在步骤一，不跳转，并通过 `message.error` 显示错误信息（错误处理已由 Request_Util 统一处理）。
4. WHILE 步骤一提交请求进行中，THE Course_Page SHALL 将"下一步"按钮设置为 `loading` 状态，防止重复提交。

---

### 需求 5：步骤一——课程封面图片上传

**用户故事：** 作为课程创建者，我希望上传课程封面图片时能够调用后端上传接口，以便获取图片的持久化 URL。

#### 验收标准

1. WHEN 用户在步骤一选择封面图片文件时，THE Course_Page SHALL 调用 `Course_API.uploadFile`，将文件以 `multipart/form-data` 格式上传到 `POST /api/courses/upload`。
2. WHEN `Course_API.uploadFile` 返回成功时，THE Course_Page SHALL 将返回的文件 URL 保存到 state，并在提交基本信息时作为 `coverImage` 字段一并发送。
3. IF 文件上传失败，THEN THE Course_Page SHALL 通过 `message.error` 提示用户上传失败。
4. THE Course_Page SHALL 使用 Ant Design Upload 组件的 `customRequest` 属性替换默认上传行为，以调用 `Course_API.uploadFile`。

---

### 需求 6：步骤二——提交课程大纲

**用户故事：** 作为课程创建者，我希望在步骤二完成章节和小节的添加后，点击"下一步"时能够将大纲数据提交到后端，以便课程结构被持久化保存。

#### 验收标准

1. WHEN 用户在步骤二点击"下一步"时，THE Course_Page SHALL 调用 `Course_API.addCourseOutline`，将当前所有章节及其小节数据提交到 `POST /api/courses/{courseId}/outline`。
2. THE Course_Page SHALL 使用步骤一成功后保存的 `courseId` 作为请求路径参数。
3. WHEN `Course_API.addCourseOutline` 返回成功时，THE Course_Page SHALL 跳转到步骤三。
4. WHEN `Course_API.addCourseOutline` 返回失败时，THE Course_Page SHALL 保持在步骤二，不跳转。
5. WHILE 步骤二提交请求进行中，THE Course_Page SHALL 将"下一步"按钮设置为 `loading` 状态，防止重复提交。
6. THE Course_Page SHALL 将每个章节的 `sections` 数组嵌套在对应章节对象内，构造符合 `CourseChapter[]` 格式的请求体后再提交。

---

### 需求 7：章节与小节数据结构维护

**用户故事：** 作为课程创建者，我希望在步骤二添加章节和小节时，前端能够正确维护数据结构，以便提交大纲时数据格式符合后端要求。

#### 验收标准

1. THE Course_Page SHALL 在 state 中维护章节列表，每个章节包含 `title`（章节名称）和 `sortOrder`（排序）字段。
2. THE Course_Page SHALL 在 state 中维护小节列表，每个小节包含 `title`、`sortOrder`、`isFree`、`videoCover`、`videoUrl`、`chapterId` 字段。
3. WHEN 用户删除一个章节时，THE Course_Page SHALL 同时从 state 中删除该章节下的所有小节。
4. WHEN 构造大纲提交数据时，THE Course_Page SHALL 将每个章节对应的小节列表（通过 `chapterId` 过滤）嵌套到章节的 `sections` 字段中。
