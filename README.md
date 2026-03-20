# AssetFlow API - 企业级设备报修工单系统

一个基于 Node.js + Express + TypeScript + PostgreSQL 构建的企业级设备报修工单系统 API。

## 功能特性

- **用户认证与授权**: JWT 认证，支持三种角色（申请人、技术员、管理员）
- **设备管理**: 设备的增删改查，状态管理
- **工单管理**: 完整的工单生命周期管理，状态流转控制
- **权限控制**: 基于 RBAC 的细粒度权限控制
- **数据验证**: 使用 Zod 进行请求参数验证
- **日志记录**: Pino 日志记录，支持操作日志审计
- **限流保护**: Express Rate Limit 防止 API 滥用
- **API 文档**: Swagger/OpenAPI 3.0 自动生成文档
- **容器化部署**: Docker + Docker Compose 支持

## 技术栈

- **框架**: Express.js
- **语言**: TypeScript
- **数据库**: PostgreSQL + Prisma ORM
- **认证**: JWT (jsonwebtoken)
- **验证**: Zod
- **日志**: Pino
- **测试**: Jest + Supertest
- **文档**: Swagger UI

## 项目结构

```
├── src/
│   ├── config/          # 配置文件
│   │   ├── index.ts     # 环境配置
│   │   └── database.ts  # 数据库连接
│   ├── controllers/     # 控制器
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   ├── equipment.controller.ts
│   │   └── workorder.controller.ts
│   ├── middleware/      # 中间件
│   │   ├── auth.ts      # JWT 认证
│   │   ├── rbac.ts      # 角色权限控制
│   │   ├── errorHandler.ts
│   │   ├── rateLimiter.ts
│   │   ├── operationLog.ts
│   │   └── validate.ts
│   ├── models/          # 数据模型
│   ├── routes/          # 路由定义
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── equipment.routes.ts
│   │   └── workorder.routes.ts
│   ├── services/        # 业务逻辑层
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── equipment.service.ts
│   │   └── workorder.service.ts
│   ├── types/           # TypeScript 类型定义
│   ├── utils/           # 工具函数
│   │   ├── errors.ts    # 错误类定义
│   │   ├── logger.ts    # 日志配置
│   │   └── validators.ts # Zod 验证模式
│   ├── app.ts           # Express 应用配置
│   └── server.ts        # 服务器入口
├── tests/               # 测试文件
│   ├── unit/           # 单元测试
│   └── integration/    # 集成测试
├── prisma/             # Prisma 配置
│   ├── schema.prisma   # 数据库模型
│   └── seed.ts         # 种子数据
├── docker-compose.yml  # Docker Compose 配置
├── Dockerfile          # 生产环境 Dockerfile
├── Dockerfile.dev      # 开发环境 Dockerfile
└── package.json
```

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- PostgreSQL >= 14
- Docker (可选)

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
# 编辑 .env 文件，配置数据库连接等信息
```

4. **初始化数据库**

```bash
# 创建数据库迁移
npx prisma migrate dev --name init

# 生成 Prisma Client
npx prisma generate

# 导入种子数据（可选）
npm run prisma:seed
```

5. **启动开发服务器**

```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动，API 文档访问 `http://localhost:3000/api-docs`。

### Docker 部署

#### 生产环境

```bash
# 启动服务
docker-compose up -d

# 执行数据库迁移
docker-compose exec app npx prisma migrate deploy

# 导入种子数据（可选）
docker-compose exec app npm run prisma:seed
```

#### 开发环境

```bash
# 使用开发配置启动
docker-compose --profile dev up -d app-dev db
```

## 数据库模型

### 用户 (User)
- 支持三种角色：REQUESTER（申请人）、TECHNICIAN（技术员）、ADMIN（管理员）
- JWT 认证

### 设备 (Equipment)
- 设备信息：名称、型号、序列号、位置
- 状态管理：NORMAL、MAINTENANCE、REPAIRING、RETIRED

### 工单 (WorkOrder)
- 工单生命周期：PENDING → ASSIGNED → IN_PROGRESS → COMPLETED
- 支持优先级设置（1-5）
- 完工时自动更新设备维保状态（事务处理）

### 操作日志 (OperationLog)
- 记录用户操作行为
- 支持审计追踪

## API 端点概览

### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户

### 用户管理
- `GET /api/users` - 用户列表（管理员）
- `GET /api/users/:id` - 用户详情
- `PUT /api/users/:id` - 更新用户
- `DELETE /api/users/:id` - 删除用户（管理员）
- `POST /api/users/change-password` - 修改密码

### 设备管理
- `GET /api/equipment` - 设备列表
- `GET /api/equipment/:id` - 设备详情
- `POST /api/equipment` - 创建设备（管理员）
- `PUT /api/equipment/:id` - 更新设备
- `DELETE /api/equipment/:id` - 删除设备（管理员）
- `PATCH /api/equipment/:id/status` - 更新设备状态

### 工单管理
- `GET /api/work-orders` - 工单列表
- `GET /api/work-orders/:id` - 工单详情
- `POST /api/work-orders` - 创建工单
- `PUT /api/work-orders/:id` - 更新工单
- `POST /api/work-orders/:id/assign` - 指派工单（管理员）
- `PATCH /api/work-orders/:id/status` - 更新工单状态
- `DELETE /api/work-orders/:id` - 删除工单

详细 API 文档请参考 [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) 或启动服务后访问 `/api-docs`。

## 测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm run test:coverage

# 监听模式运行测试
npm run test:watch
```

## 脚本命令

```bash
# 开发
npm run dev              # 启动开发服务器（热重载）

# 构建
npm run build            # 编译 TypeScript
npm start                # 运行生产构建

# 数据库
npm run prisma:generate  # 生成 Prisma Client
npm run prisma:migrate   # 执行数据库迁移
npm run prisma:studio    # 打开 Prisma Studio
npm run prisma:seed      # 导入种子数据

# 代码质量
npm run lint             # 运行 ESLint
npm run lint:fix         # 自动修复 ESLint 问题

# 测试
npm test                 # 运行测试
npm run test:coverage    # 生成测试覆盖率报告
```

## 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| NODE_ENV | 运行环境 | development |
| PORT | 服务器端口 | 3000 |
| DATABASE_URL | PostgreSQL 连接字符串 | - |
| JWT_SECRET | JWT 签名密钥 | - |
| JWT_EXPIRES_IN | JWT 过期时间 | 7d |
| LOG_LEVEL | 日志级别 | info |
| RATE_LIMIT_WINDOW_MS | 限流窗口时间 | 900000 (15分钟) |
| RATE_LIMIT_MAX_REQUESTS | 限流最大请求数 | 100 |

## 默认账号

运行种子数据后，系统会创建以下默认账号：

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | admin@assetflow.com | admin123 |
| 技术员 | tech@assetflow.com | tech123 |
| 申请人 | requester@assetflow.com | requester123 |

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 许可证

[MIT](LICENSE)
