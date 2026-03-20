# AssetFlow API - 项目目录结构说明

## 项目概述

AssetFlow API 是一个企业级设备报修工单系统，采用 Node.js + Express + TypeScript + PostgreSQL 技术栈，实现了完整的用户认证、RBAC 权限控制、工单管理和设备管理功能。

## 目录结构

```
AssetFlow-API/
├── src/                          # 源代码目录
│   ├── controllers/              # 控制器层 - 处理 HTTP 请求和响应
│   │   ├── userController.ts     # 用户控制器
│   │   ├── deviceController.ts   # 设备控制器
│   │   └── workOrderController.ts # 工单控制器
│   │
│   ├── services/                 # 服务层 - 业务逻辑处理
│   │   ├── userService.ts        # 用户服务
│   │   ├── deviceService.ts      # 设备服务
│   │   └── workOrderService.ts   # 工单服务
│   │
│   ├── repositories/             # 数据访问层 - 数据库操作
│   │   ├── userRepository.ts     # 用户数据访问
│   │   ├── deviceRepository.ts   # 设备数据访问
│   │   └── workOrderRepository.ts # 工单数据访问
│   │
│   ├── middleware/               # 中间件
│   │   ├── auth.ts               # JWT 认证中间件
│   │   ├── rbac.ts               # RBAC 权限控制中间件
│   │   ├── validate.ts           # Zod 参数验证中间件
│   │   ├── errorHandler.ts       # 全局错误处理中间件
│   │   ├── rateLimiter.ts        # 请求频率限制中间件
│   │   └── operationLogger.ts    # 操作日志记录中间件
│   │
│   ├── routes/                   # 路由定义
│   │   ├── index.ts              # 根路由
│   │   ├── userRoutes.ts         # 用户路由
│   │   ├── deviceRoutes.ts       # 设备路由
│   │   └── workOrderRoutes.ts    # 工单路由
│   │
│   ├── database/                 # 数据库相关
│   │   ├── connection.ts         # 数据库连接管理
│   │   ├── migrations.ts         # 数据库迁移脚本
│   │   └── seed.ts               # 数据库种子数据
│   │
│   ├── types/                    # TypeScript 类型定义
│   │   ├── index.ts              # 核心类型定义
│   │   └── express.ts            # Express 扩展类型
│   │
│   ├── utils/                    # 工具函数
│   │   ├── logger.ts             # Winston 日志工具
│   │   └── errors.ts             # 自定义错误类
│   │
│   ├── __tests__/                # 测试文件
│   │   ├── health.test.ts        # 健康检查测试
│   │   ├── auth.test.ts          # 认证测试
│   │   └── workOrder.test.ts     # 工单测试
│   │
│   └── server.ts                 # 应用入口文件
│
├── dist/                         # 编译输出目录（自动生成）
│
├── logs/                         # 日志文件目录（运行时生成）
│
├── package.json                  # 项目配置和依赖
├── tsconfig.json                 # TypeScript 配置
├── jest.config.js                # Jest 测试配置
├── .eslintrc.js                  # ESLint 配置
├── .env.example                  # 环境变量模板
├── .gitignore                    # Git 忽略文件
│
├── Dockerfile                    # Docker 镜像构建文件
├── docker-compose.yml            # Docker Compose 编排文件
├── init-db.sql                   # 数据库初始化脚本
│
├── API_DOCUMENTATION.md          # API 接口文档
├── README.md                     # 项目说明文档
└── LICENSE                       # 许可证文件
```

## 架构设计

### 分层架构

项目采用经典的三层架构设计：

1. **Controller 层**：处理 HTTP 请求，参数验证，调用 Service 层，返回响应
2. **Service 层**：实现核心业务逻辑，事务处理，权限校验
3. **Repository 层**：封装数据库操作，SQL 查询

### 核心功能模块

#### 1. 认证与授权
- JWT Token 认证
- BCrypt 密码加密
- RBAC 角色权限控制（申请人、技术员、管理员）

#### 2. 工单管理
- 完整的 CRUD 操作
- 状态流转（待指派 → 已指派 → 维修中 → 已完成）
- 工单指派技术员
- 事务处理（完工时自动更新设备状态）

#### 3. 设备管理
- 设备 CRUD
- 设备状态管理
- 设备查询和搜索

#### 4. 中间件系统
- 全局错误处理
- Zod 参数验证
- Winston 日志记录
- Express Rate Limit 请求频率限制
- 操作日志记录

### 数据库设计

#### 用户表 (users)
- id, username, email, password, role
- created_at, updated_at

#### 设备表 (devices)
- id, name, serial_number, location, status, description
- created_at, updated_at

#### 工单表 (work_orders)
- id, title, description, device_id, applicant_id, technician_id
- status, priority, notes, created_at, updated_at, completed_at

#### 操作日志表 (operation_logs)
- id, user_id, action, resource, resource_id, details
- ip_address, user_agent, created_at

## 技术栈

- **运行时**: Node.js 18+
- **框架**: Express.js
- **语言**: TypeScript
- **数据库**: PostgreSQL 15
- **认证**: JWT (jsonwebtoken)
- **加密**: bcryptjs
- **验证**: Zod
- **日志**: Winston
- **测试**: Jest + Supertest
- **容器化**: Docker + Docker Compose

## 快速开始

### 本地开发

1. 安装依赖
```bash
npm install
```

2. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件配置数据库连接信息
```

3. 启动 PostgreSQL 数据库
```bash
docker-compose up -d postgres
```

4. 运行数据库迁移和种子数据
```bash
npm run db:migrate
npm run db:seed
```

5. 启动开发服务器
```bash
npm run dev
```

### Docker 部署

```bash
docker-compose up -d
```

### 运行测试

```bash
npm test
npm run test:coverage
```

## API 端点

- `GET /api/health` - 健康检查
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/profile` - 获取当前用户信息
- `GET /api/users` - 获取用户列表（管理员）
- `GET /api/devices` - 获取设备列表
- `POST /api/devices` - 创建设备（管理员）
- `GET /api/work-orders` - 获取工单列表
- `POST /api/work-orders` - 创建工单
- `POST /api/work-orders/:id/assign` - 指派技术员（管理员）
- `PATCH /api/work-orders/:id/status` - 更新工单状态

详细 API 文档请查看 [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## 默认账号

系统初始化时会创建以下测试账号（密码均为 `admin123`）：

- 管理员: `admin` / `admin@assetflow.com`
- 技术员: `technician1` / `tech1@assetflow.com`
- 申请人: `applicant1` / `applicant1@assetflow.com`

## 开发规范

- 使用 ESLint 进行代码规范检查
- 使用 TypeScript 严格模式
- 所有 API 响应遵循统一格式
- 错误处理使用自定义错误类
- 数据库操作使用参数化查询防止 SQL 注入
- 敏感信息通过环境变量管理

## 许可证

MIT License
