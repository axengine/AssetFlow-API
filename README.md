# AssetFlow API - 企业级设备报修工单系统

一个基于 Node.js + Express + TypeScript + PostgreSQL 构建的企业级设备报修工单系统 API。

## 功能特性

- 🔐 **JWT 认证** - 安全的用户认证和令牌刷新机制
- 🎭 **RBAC 权限控制** - 支持申请人、技术员、管理员三种角色
- 📋 **工单管理** - 完整的工单 CRUD，支持状态流转（待指派 -> 维修中 -> 已完成）
- 📦 **设备管理** - 设备信息管理和状态追踪
- 👥 **用户管理** - 用户信息管理和权限分配
- 📝 **操作日志** - 完整的操作审计日志
- 🚦 **请求限流** - API 请求频率限制
- 📊 **API 文档** - Swagger 在线文档
- 🐳 **Docker 支持** - 一键部署

## 技术栈

- **框架**: Node.js + Express 5.x
- **语言**: TypeScript
- **数据库**: PostgreSQL + TypeORM
- **认证**: JWT
- **验证**: Zod
- **日志**: Winston
- **测试**: Jest + Supertest
- **文档**: Swagger

## 快速开始

### 环境要求

- Node.js 20+
- PostgreSQL 15+
- npm 或 yarn

### 本地开发

1. **安装依赖**

```bash
npm install
```

2. **配置环境变量**

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库连接和 JWT 密钥。

3. **创建数据库**

```bash
# 登录 PostgreSQL
psql -U postgres

# 创建数据库
CREATE DATABASE assetflow;
```

4. **启动开发服务器**

```bash
npm run dev
```

服务器将运行在 `http://localhost:3000`

5. **访问 API 文档**

打开浏览器访问: `http://localhost:3000/api-docs`

### 使用 Docker 部署

```bash
# 构建并启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f api

# 停止服务
docker-compose down
```

## API 接口

### 认证接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/api/auth/register` | 用户注册 | 公开 |
| POST | `/api/auth/login` | 用户登录 | 公开 |
| POST | `/api/auth/refresh-token` | 刷新令牌 | 公开 |

### 用户接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/users/me` | 获取当前用户信息 | 所有用户 |
| GET | `/api/users` | 获取用户列表 | 管理员 |
| GET | `/api/users/:id` | 获取单个用户 | 管理员/技术员 |
| POST | `/api/users` | 创建用户 | 管理员 |
| PUT | `/api/users/:id` | 更新用户 | 管理员 |
| DELETE | `/api/users/:id` | 删除用户 | 管理员 |

### 设备接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/equipments` | 获取设备列表 | 所有用户 |
| GET | `/api/equipments/:id` | 获取单个设备 | 所有用户 |
| POST | `/api/equipments` |创建设备 | 管理员 |
| PUT | `/api/equipments/:id` | 更新设备 | 管理员 |
| DELETE | `/api/equipments/:id` | 删除设备 | 管理员 |

### 工单接口

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/workorders` | 获取工单列表 | 所有用户 |
| GET | `/api/workorders/:id` | 获取单个工单 | 所有用户 |
| POST | `/api/workorders` | 创建工单 | 管理员/申请人 |
| PUT | `/api/workorders/:id` | 更新工单 | 管理员 |
| PATCH | `/api/workorders/:id/assign` | 指派工单 | 管理员 |
| PATCH | `/api/workorders/:id/complete` | 完成工单 | 管理员/技术员 |
| DELETE | `/api/workorders/:id` | 删除工单 | 管理员 |

## 项目结构

```
src/
├── config/          # 配置文件
│   ├── env.ts       # 环境变量配置
│   └── logger.ts    # 日志配置
├── controllers/     # 控制器层
│   ├── auth.controller.ts
│   ├── user.controller.ts
│   ├── equipment.controller.ts
│   └── workorder.controller.ts
├── middleware/      # 中间件
│   ├── auth.middleware.ts      # JWT 认证中间件
│   ├── error.middleware.ts     # 错误处理中间件
│   ├── validate.middleware.ts  # 参数验证中间件
│   ├── rateLimit.middleware.ts # 请求限流中间件
│   └── operationLog.middleware.ts # 操作日志中间件
├── models/          # 数据库模型
│   ├── enums.ts     # 枚举定义
│   ├── User.ts      # 用户模型
│   ├── Equipment.ts # 设备模型
│   ├── WorkOrder.ts # 工单模型
│   └── OperationLog.ts # 操作日志模型
├── repositories/    # 数据访问层
├── routes/          # 路由定义
│   ├── auth.routes.ts
│   ├── user.routes.ts
│   ├── equipment.routes.ts
│   └── workorder.routes.ts
├── services/        # 业务逻辑层
│   ├── auth.service.ts
│   ├── user.service.ts
│   ├── equipment.service.ts
│   └── workorder.service.ts
├── validators/      # 参数验证
│   ├── auth.validators.ts
│   ├── user.validators.ts
│   ├── equipment.validators.ts
│   └── workorder.validators.ts
├── app.ts           # Express 应用配置
├── index.ts         # 应用入口
└── data-source.ts   # TypeORM 数据源配置
```

## 数据库设计

### 用户表 (users)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| username | VARCHAR(50) | 用户名（唯一） |
| email | VARCHAR(100) | 邮箱（唯一） |
| password | VARCHAR(255) | 密码（加密） |
| firstName | VARCHAR(50) | 名 |
| lastName | VARCHAR(50) | 姓 |
| role | ENUM | 角色: applicant, technician, admin |
| isActive | BOOLEAN | 是否激活 |
| createdAt | TIMESTAMP | 创建时间 |
| updatedAt | TIMESTAMP | 更新时间 |

### 设备表 (equipments)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| equipmentCode | VARCHAR(50) | 设备编码（唯一） |
| name | VARCHAR(100) | 设备名称 |
| description | TEXT | 设备描述 |
| location | VARCHAR(100) | 设备位置 |
| status | ENUM | 状态: active, in_repair, out_of_service |
| lastMaintenanceDate | DATE | 上次维保日期 |
| nextMaintenanceDate | DATE | 下次维保日期 |
| createdAt | TIMESTAMP | 创建时间 |
| updatedAt | TIMESTAMP | 更新时间 |

### 工单表 (work_orders)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| orderNumber | VARCHAR(50) | 工单编号（唯一） |
| title | VARCHAR(200) | 工单标题 |
| description | TEXT | 问题描述 |
| status | ENUM | 状态: pending_assignment, in_progress, completed |
| repairNotes | TEXT | 维修备注 |
| completedAt | TIMESTAMP | 完成时间 |
| applicantId | UUID | 申请人ID |
| technicianId | UUID | 技术员ID |
| equipmentId | UUID | 设备ID |
| createdAt | TIMESTAMP | 创建时间 |
| updatedAt | TIMESTAMP | 更新时间 |

### 操作日志表 (operation_logs)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| operationType | ENUM | 操作类型 |
| resourceType | VARCHAR(100) | 资源类型 |
| resourceId | UUID | 资源ID |
| details | JSONB | 操作详情 |
| ipAddress | VARCHAR(45) | IP地址 |
| userAgent | VARCHAR(200) | 用户代理 |
| userId | UUID | 用户ID |
| createdAt | TIMESTAMP | 创建时间 |

## 开发命令

```bash
# 开发模式
npm run dev

# 构建
npm run build

# 生产模式
npm start

# 运行测试
npm test

# 测试覆盖率
npm test -- --coverage

# 生成数据库迁移
npm run migration:generate -- src/migrations/Initial

# 运行迁移
npm run migration:run

# 回滚迁移
npm run migration:revert

# 代码检查
npm run lint

# 自动修复
npm run lint:fix
```

## 测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm test -- --coverage

# 监听模式运行测试
npm run test:watch
```

## 部署

### 生产环境部署

1. 构建应用

```bash
npm run build
```

2. 设置环境变量

确保在生产环境中设置以下关键环境变量:

- `NODE_ENV=production`
- `JWT_SECRET` - 使用强随机字符串
- `JWT_REFRESH_SECRET` - 使用强随机字符串
- `DB_PASSWORD` - 数据库密码

3. 启动应用

```bash
npm start
```

### 使用 PM2 进程管理

```bash
npm install -g pm2

pm2 start dist/index.js --name assetflow-api
```

## 安全建议

1. **JWT 密钥**: 在生产环境中使用足够强度的随机密钥
2. **HTTPS**: 始终使用 HTTPS 传输
3. **数据库安全**: 使用强密码，限制数据库访问权限
4. **CORS**: 配置适当的 CORS 策略
5. **请求限流**: 根据实际需求调整限流策略
6. **输入验证**: 所有输入都经过 Zod 验证
7. **密码安全**: 使用 bcrypt 加密存储密码

## 许可证

ISC