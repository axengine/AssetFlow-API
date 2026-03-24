# AssetFlow API - 企业级设备报修工单系统

[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.x-lightgrey.svg)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.x-2D3748.svg)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-336791.svg)](https://www.postgresql.org/)

企业级设备报修工单系统后端 API，基于 Node.js + Express + TypeScript + PostgreSQL 构建。

## 功能特性

- **用户认证与授权**
  - JWT Token 认证
  - RBAC 角色权限控制（申请人/技术员/管理员）
  - 请求频率限制保护

- **设备管理**
  - 设备 CRUD 操作
  - 设备状态跟踪
  - 维保日期管理

- **工单管理**
  - 完整工单生命周期
  - 状态流转控制（待指派 → 维修中 → 已完成）
  - 事务处理保证数据一致性

- **系统功能**
  - 全局错误处理
  - Zod 参数验证
  - Winston 日志记录
  - 操作日志追踪

## 技术栈

- **框架**: Express.js
- **语言**: TypeScript
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **认证**: JWT
- **验证**: Zod
- **日志**: Winston
- **测试**: Jest + Supertest
- **部署**: Docker + Docker Compose

## 项目结构

```
assetflow-api/
├── src/
│   ├── config/          # 配置文件
│   │   ├── database.ts  # 数据库配置
│   │   ├── env.ts       # 环境变量
│   │   └── logger.ts    # 日志配置
│   ├── controllers/     # 控制器层
│   ├── middleware/      # 中间件
│   │   ├── auth.ts      # 认证中间件
│   │   ├── errorHandler.ts
│   │   ├── operationLog.ts
│   │   ├── rateLimiter.ts
│   │   └── validation.ts
│   ├── routes/          # 路由定义
│   ├── services/        # 业务逻辑层
│   ├── types/           # TypeScript 类型
│   ├── utils/           # 工具函数
│   ├── app.ts           # Express 应用
│   └── server.ts        # 服务器入口
├── tests/               # 测试文件
├── prisma/              # Prisma 配置
│   ├── schema.prisma    # 数据库模型
│   └── seed.ts          # 种子数据
├── docker-compose.yml   # Docker 编排
├── Dockerfile           # Docker 镜像
└── package.json
```

## 快速开始

### 环境要求

- Node.js >= 18
- PostgreSQL >= 14
- Docker (可选)

### 本地开发

1. **克隆项目**

```bash
git clone <repository-url>
cd assetflow-api
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

```bash
cp .env.example .env
# 编辑 .env 文件配置数据库连接等信息
```

4. **启动数据库** (使用 Docker)

```bash
docker-compose -f docker-compose.dev.yml up -d
```

5. **数据库迁移**

```bash
npx prisma migrate dev
npx prisma generate
```

6. **导入种子数据** (可选)

```bash
npm run db:seed
```

7. **启动开发服务器**

```bash
npm run dev
```

服务将运行在 `http://localhost:3000`

### Docker 部署

1. **构建并启动所有服务**

```bash
docker-compose up -d
```

2. **执行数据库迁移**

```bash
docker-compose --profile migrate run --rm migrate
```

3. **查看日志**

```bash
docker-compose logs -f api
```

## 可用脚本

```bash
# 开发
npm run dev              # 启动开发服务器（热重载）

# 构建
npm run build            # 编译 TypeScript
npm start                # 运行生产环境

# 数据库
npm run db:generate      # 生成 Prisma 客户端
npm run db:migrate       # 执行数据库迁移
npm run db:deploy        # 部署迁移（生产环境）
npm run db:seed          # 导入种子数据
npm run db:studio        # 打开 Prisma Studio

# 测试
npm test                 # 运行所有测试
npm run test:watch       # 监听模式运行测试
npm run test:coverage    # 生成测试覆盖率报告

# 代码质量
npm run lint             # 运行 ESLint
npm run lint:fix         # 自动修复 ESLint 问题
```

## API 文档

详细的 API 文档请查看 [API.md](./API.md)

### 主要端点

| 端点 | 方法 | 描述 | 权限 |
|------|------|------|------|
| `/api/v1/auth/register` | POST | 用户注册 | 公开 |
| `/api/v1/auth/login` | POST | 用户登录 | 公开 |
| `/api/v1/auth/me` | GET | 获取当前用户 | 认证 |
| `/api/v1/equipment` | GET | 设备列表 | 认证 |
| `/api/v1/equipment` | POST | 创建设备 | Admin/Technician |
| `/api/v1/workorders` | GET | 工单列表 | 认证 |
| `/api/v1/workorders` | POST | 创建工单 | Requester/Admin |
| `/api/v1/workorders/:id/assign` | POST | 指派工单 | Admin/Technician |
| `/api/v1/workorders/:id/complete` | POST | 完成工单 | Admin/Technician |

## 测试账号

系统预置了以下测试账号：

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | `admin@assetflow.com` | `admin123` |
| 技术员 | `tech1@assetflow.com` | `tech123` |
| 申请人 | `requester1@assetflow.com` | `requester123` |

## 数据库模型

### 用户 (User)
- 支持三种角色：REQUESTER, TECHNICIAN, ADMIN
- JWT 认证
- 状态管理

### 设备 (Equipment)
- 设备类型分类
- 维保日期跟踪
- 状态管理

### 工单 (WorkOrder)
- 完整生命周期管理
- 状态流转控制
- 关联设备和用户

### 操作日志 (OperationLog)
- 记录所有重要操作
- 支持审计追踪

## 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `NODE_ENV` | 运行环境 | `development` |
| `PORT` | 服务端口 | `3000` |
| `DATABASE_URL` | 数据库连接字符串 | - |
| `JWT_SECRET` | JWT 密钥 | - |
| `JWT_EXPIRES_IN` | Token 过期时间 | `7d` |
| `LOG_LEVEL` | 日志级别 | `info` |
| `RATE_LIMIT_MAX_REQUESTS` | 速率限制 | `100` |

完整环境变量配置请参考 [.env.example](./.env.example)

## 测试

### 运行测试

```bash
# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 覆盖率报告
npm run test:coverage
```

### 测试结构

```
tests/
├── unit/               # 单元测试
│   ├── auth.service.test.ts
│   └── equipment.service.test.ts
├── integration/        # 集成测试
│   ├── auth.test.ts
│   └── workorder.test.ts
└── setup.ts           # 测试配置
```

## 部署

### 生产环境部署

1. **设置环境变量**

```bash
export NODE_ENV=production
export DATABASE_URL=postgresql://...
export JWT_SECRET=your-secret-key
```

2. **使用 Docker Compose**

```bash
docker-compose -f docker-compose.yml up -d
```

3. **执行数据库迁移**

```bash
docker-compose --profile migrate run --rm migrate
```

### 健康检查

- 应用健康: `GET /health`
- Docker 健康检查已配置

## 日志

日志文件位于 `logs/` 目录：

- `error-YYYY-MM-DD.log` - 错误日志
- `combined-YYYY-MM-DD.log` - 综合日志

开发环境日志输出到控制台。

## 贡献

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 许可证

[MIT](LICENSE)

## 支持

如有问题，请提交 Issue 或联系开发团队。
