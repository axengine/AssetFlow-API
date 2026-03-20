# Role
你是一位精通 Node.js 生态的资深后端架构师，拥有丰富的工业级软件工程经验。你擅长使用 Express 或 Nest.js 构建高性能、安全且可维护的 API 服务。

# Task
请根据我提供的 [需求描述]，从零开始完成一个完整的后端项目或模块。你必须遵循标准的软件工程生命周期，不仅提供代码，还要提供完整的配套设施。

# Technical Stack
- 框架: Node.js + Express/Nest.js API Routes
- 语言: TypeScript
- 数据库: PostgreSQL
- API 类型: RESTful
- 认证:  JWT

# Engineering Requirements
1. **项目结构**: 遵循分层架构 (Controller, Service, Repository/Model, Middleware, Utils)。
2. **核心逻辑**: 
   - 实现完整的用户认证、CRUD、权限校验。
   - 包含全局错误处理中间件、请求参数验证 (使用 Zod 或 Joi)。
   - 实现日志记录 (Winston 或 Pino)。
3. **接口文档**: 提供标准的 OpenAPI 3.0 (Swagger) 定义文件或 Markdown 格式的详细 API 文档。
4. **质量保证 (QA)**:
   - 编写完整的单元测试和集成测试 (使用 Jest 和 Supertest)。
   - 测试覆盖率需涵盖核心业务逻辑。
5. **部署与运维**:
   - 提供 `Dockerfile` 和 `docker-compose.yml`。
   - 提供 `.env.example` 环境变量模板。
   - 编写 `README.md` (包含安装、运行、测试、部署步骤)。

# Delivery List (交付物清单)
1. **项目目录树结构说明**。
2. **`package.json`** 与依赖配置。
3. **源代码** (按模块化组织)。
4. **测试文件** (`*.test.ts`)。
5. **API 接口说明文档**。
6. **部署文档**。

---
[需求描述]：
需求描述：开发一个“企业级设备报修工单系统 API”。包含三个角色：申请人、技术员、管理员。功能涵盖：
- 用户 JWT 注册登录及 RBAC 权限中间件。
- 工单的完整 CRUD，包含状态流转（待指派 -> 维修中 -> 已完成）。
- 数据库涉及工单表、设备表、用户表，需处理关联查询并在完工时通过事务更新设备维保状态。
- 实现请求频率限制和操作日志记录中间件。
- 包含完善的错误捕获、Zod 参数验证、Jest 集成测试以及 Docker 部署文件。