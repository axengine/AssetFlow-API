# AssetFlow API - 企业级设备报修工单系统

一个基于 Node.js + Express + TypeScript 构建的企业级设备报修工单管理系统。

## 功能特性

- 🔐 **用户认证与授权**：JWT 认证 + RBAC 角色权限控制（申请人、技术员、管理员）
- 📋 **工单管理**：完整的工单 CRUD 操作，支持状态流转（待指派 -> 维修中 -> 已完成）
- 📱 **设备管理**：设备信息维护与状态追踪
- 👥 **用户管理**：多角色用户账户管理
- 📝 **操作日志**：完整的操作审计日志
- 🚦 **请求限流**：防止 API 滥用
- 📊 **统计功能**：设备和工单统计数据
- 📖 **API 文档**：Swagger 交互式文档
- 🐳 **容器化部署**：Docker + Docker Compose 支持

## 技术栈

- **框架**：Node.js + Express
- **语言**：TypeScript
- **数据库**：PostgreSQL + TypeORM
- **认证**：JWT (jsonwebtoken)
- **加密**：bcryptjs
- **验证**：Zod
- **日志**：Winston
- **限流**：express-rate-limit
- **文档**：Swagger (swagger-ui-express + swagger-jsdoc)
- **测试**：Jest + Supertest

## 快速开始

### 环境要求

- Node.js >= 16.x
- PostgreSQL >= 13.x
- npm 或 yarn

### 本地开发

1. **克隆项目**

```bash
git clone <repository-url>
cd AssetFlow-API
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

```bash
cp .env.example .env
# 编辑 .env 文件，配置数据库连接等参数
```

4. **启动 PostgreSQL 数据库**

使用 Docker 启动本地数据库（可选）：

```bash
docker run --name assetflow-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=assetflow \
  -p 5432:5432 \
  -d postgres:15-alpine
```

5. **启动开发服务器**

```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动

### 使用 Docker Compose 部署

```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f api

# 停止服务
docker-compose down
```

## API 文档

启动服务后，访问 Swagger 文档：

```
http://localhost:3000/api-docs
```

## 项目结构

```
src/
├── config/              # 配置文件
│   ├── index.ts        # 环境变量配置
│   └── swagger.ts      # Swagger 配置
├── controllers/         # 控制器层
│   ├── auth.controller.ts
│   ├── user.controller.ts
│   ├── device.controller.ts
│   └── work-order.controller.ts
├── services/           # 业务逻辑层
│   ├── auth.service.ts
│   ├── user.service.ts
│   ├── device.service.ts
│   └── work-order.service.ts
├── repositories/       # 数据访问层
│   ├── user.repository.ts
│   ├── device.repository.ts
│   └── work-order.repository.ts
├── models/            # 数据库模型
│   ├── user.model.ts
│   ├── device.model.ts
│   ├── work-order.model.ts
│   └── operation-log.model.ts
├── middleware/        # 中间件
│   ├── auth.middleware.ts      # 认证中间件
│   ├── error.middleware.ts     # 错误处理
│   ├── rate-limit.middleware.ts # 限流中间件
│   └── operation-log.middleware.ts # 操作日志
├── utils/             # 工具函数
│   ├── jwt.utils.ts
│   ├── logger.ts
│   └── validation.utils.ts
├── types/             # TypeScript 类型定义
│   ├── index.ts
│   └── env.d.ts
├── routes/            # 路由定义
│   ├── auth.routes.ts
│   ├── user.routes.ts
│   ├── device.routes.ts
│   └── work-order.routes.ts
├── tests/             # 测试文件
│   ├── auth.test.ts
│   ├── device.test.ts
│   └── utils/
├── app.ts             # Express 应用配置
├── index.ts           # 应用入口
└── data-source.ts     # TypeORM 数据源配置
```

## 角色权限说明

系统支持三种角色，权限如下：

| 功能 | 申请人 | 技术员 | 管理员 |
|------|--------|--------|--------|
| 用户注册/登录 | ✅ | ✅ | ✅ |
| 创建工单 | ✅ | ❌ | ✅ |
| 查看自己的工单 | ✅ | ✅ | ✅ |
| 查看所有工单 | ❌ | ❌ | ✅ |
| 指派工单给技术员 | ❌ | ❌ | ✅ |
| 完成工单（添加维修备注） | ❌ | ✅ | ✅ |
| 设备管理（CRUD） | ❌ | ❌ | ✅ |
| 用户管理（CRUD） | ❌ | ❌ | ✅ |
| 查看统计数据 | ❌ | ❌ | ✅ |

## 工单状态流转

```
待指派 (PENDING)
    ↓ （管理员指派技术员）
维修中 (IN_PROGRESS)
    ↓ （技术员完成维修）
已完成 (COMPLETED)
```

## 数据库表结构

### users (用户表)
- id (UUID, PK)
- email (VARCHAR, UNIQUE)
- password (VARCHAR)
- name (VARCHAR)
- role (ENUM: applicant, technician, admin)
- phone (VARCHAR, nullable)
- isActive (BOOLEAN)
- createdAt, updatedAt

### devices (设备表)
- id (UUID, PK)
- deviceCode (VARCHAR, UNIQUE)
- name (VARCHAR)
- category (VARCHAR, nullable)
- location (VARCHAR, nullable)
- status (ENUM: normal, under_maintenance, out_of_service)
- lastMaintenanceDate (DATE, nullable)
- description (TEXT, nullable)
- createdAt, updatedAt

### work_orders (工单表)
- id (UUID, PK)
- orderNumber (VARCHAR, UNIQUE)
- title (VARCHAR)
- description (TEXT)
- status (ENUM: pending, in_progress, completed)
- priority (VARCHAR, nullable)
- repairNotes (TEXT, nullable)
- completedAt (TIMESTAMP, nullable)
- applicantId (UUID, FK)
- technicianId (UUID, FK, nullable)
- deviceId (UUID, FK)
- createdAt, updatedAt

### operation_logs (操作日志表)
- id (UUID, PK)
- userId (VARCHAR)
- userName (VARCHAR)
- action (VARCHAR)
- resourceType (VARCHAR)
- resourceId (VARCHAR)
- details (JSONB)
- ipAddress (VARCHAR)
- userAgent (VARCHAR)
- createdAt

## API 接口示例

### 认证接口

```bash
# 注册
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "name": "张三",
  "role": "applicant"
}

# 登录
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

# 获取当前用户信息
GET /api/auth/me
Authorization: Bearer <token>
```

### 工单接口

```bash
# 创建工单
POST /api/work-orders
Authorization: Bearer <token>
{
  "title": "电脑无法开机",
  "description": "办公室的联想电脑按下电源键无反应",
  "deviceId": "device-uuid",
  "priority": "high"
}

# 指派工单给技术员
PATCH /api/work-orders/:id/assign
Authorization: Bearer <admin-token>
{
  "technicianId": "technician-uuid"
}

# 完成工单
PATCH /api/work-orders/:id/complete
Authorization: Bearer <technician-token>
{
  "repairNotes": "更换了电源供应器，设备已恢复正常"
}
```

## 开发命令

```bash
# 启动开发服务器（支持热重载）
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 运行测试
npm test

# 运行测试（监视模式）
npm run test:watch

# 生成测试覆盖率报告
npm run test:coverage
```

## 环境变量说明

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| NODE_ENV | 运行环境 | development |
| PORT | 服务端口 | 3000 |
| DB_HOST | 数据库主机 | localhost |
| DB_PORT | 数据库端口 | 5432 |
| DB_USERNAME | 数据库用户名 | postgres |
| DB_PASSWORD | 数据库密码 | postgres |
| DB_NAME | 数据库名 | assetflow |
| DB_SSL | 是否启用 SSL | false |
| JWT_SECRET | JWT 密钥 | - |
| JWT_EXPIRES_IN | Token 有效期 | 24h |
| JWT_REFRESH_EXPIRES_IN | 刷新 Token 有效期 | 7d |
| RATE_LIMIT_MAX | 限流最大请求数 | 100 |
| RATE_LIMIT_WINDOW_MS | 限流时间窗口（毫秒） | 900000 |
| LOG_LEVEL | 日志级别 | info |

## 许可证

ISC
