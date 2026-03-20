# AssetFlow API 文档

## 概述

AssetFlow 是一个企业级设备报修工单系统 API，提供完整的用户认证、设备管理、工单管理功能。

## 基础信息

- **Base URL**: `http://localhost:3000/api`
- **API 文档**: `http://localhost:3000/api-docs` (Swagger UI)
- **Content-Type**: `application/json`

## 认证

API 使用 JWT Bearer Token 进行认证。在请求头中添加：

```
Authorization: Bearer <your-jwt-token>
```

## 角色权限

系统包含三种角色：

- **REQUESTER (申请人)**: 可以创建工单、查看自己的工单
- **TECHNICIAN (技术员)**: 可以更新设备、开始/完成维修工单
- **ADMIN (管理员)**: 拥有所有权限，包括用户管理、工单指派

## API 端点

### 认证模块

#### POST /auth/register
注册用户

**请求体：**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "张三",
  "phone": "13800138000"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "张三",
      "role": "REQUESTER",
      "phone": "13800138000"
    },
    "token": "jwt-token-string"
  }
}
```

#### POST /auth/login
用户登录

**请求体：**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "jwt-token-string"
  }
}
```

#### GET /auth/me
获取当前用户信息

**响应：**
```json
{
  "success": true,
  "data": {
    "user": { ... }
  }
}
```

### 用户模块

#### GET /users
获取用户列表（仅管理员）

**查询参数：**
- `page`: 页码（默认 1）
- `limit`: 每页数量（默认 10）

#### GET /users/:id
获取用户详情

#### PUT /users/:id
更新用户信息

**请求体：**
```json
{
  "name": "新姓名",
  "phone": "13900139000",
  "role": "TECHNICIAN"
}
```

#### DELETE /users/:id
删除用户（仅管理员）

#### POST /users/change-password
修改密码

**请求体：**
```json
{
  "oldPassword": "旧密码",
  "newPassword": "新密码"
}
```

### 设备模块

#### GET /equipment
获取设备列表

**查询参数：**
- `page`: 页码
- `limit`: 每页数量
- `status`: 设备状态过滤 (NORMAL, MAINTENANCE, REPAIRING, RETIRED)
- `search`: 搜索关键词

#### GET /equipment/:id
获取设备详情

#### POST /equipment
创建设备（仅管理员）

**请求体：**
```json
{
  "name": "中央空调主机 A",
  "model": "Carrier 30XW",
  "serialNumber": "AC-2024-001",
  "location": "A栋机房",
  "description": "主楼中央空调系统主机"
}
```

#### PUT /equipment/:id
更新设备（技术员及以上）

#### DELETE /equipment/:id
删除设备（仅管理员）

#### PATCH /equipment/:id/status
更新设备状态（技术员及以上）

**请求体：**
```json
{
  "status": "MAINTENANCE"
}
```

### 工单模块

#### GET /work-orders
获取工单列表

**查询参数：**
- `page`: 页码
- `limit`: 每页数量
- `status`: 工单状态过滤
- `equipmentId`: 按设备筛选
- `creatorId`: 按创建者筛选
- `assigneeId`: 按指派人筛选

#### GET /work-orders/:id
获取工单详情

#### POST /work-orders
创建工单

**请求体：**
```json
{
  "title": "空调不制冷",
  "description": "A栋机房空调无法制冷，需要维修",
  "priority": 2,
  "equipmentId": "设备UUID"
}
```

#### PUT /work-orders/:id
更新工单

#### POST /work-orders/:id/assign
指派工单（仅管理员）

**请求体：**
```json
{
  "assigneeId": "技术员UUID"
}
```

#### PATCH /work-orders/:id/status
更新工单状态

**请求体：**
```json
{
  "status": "IN_PROGRESS"
}
```

**状态流转规则：**
- `PENDING` → `ASSIGNED` | `CANCELLED`
- `ASSIGNED` → `IN_PROGRESS` | `CANCELLED`
- `IN_PROGRESS` → `COMPLETED` | `CANCELLED`

#### DELETE /work-orders/:id
删除工单

## 数据模型

### User (用户)
```json
{
  "id": "uuid",
  "email": "string",
  "name": "string",
  "role": "REQUESTER | TECHNICIAN | ADMIN",
  "phone": "string | null",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### Equipment (设备)
```json
{
  "id": "uuid",
  "name": "string",
  "model": "string | null",
  "serialNumber": "string | null",
  "location": "string | null",
  "status": "NORMAL | MAINTENANCE | REPAIRING | RETIRED",
  "description": "string | null",
  "lastMaintainedAt": "datetime | null",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```

### WorkOrder (工单)
```json
{
  "id": "uuid",
  "title": "string",
  "description": "string",
  "status": "PENDING | ASSIGNED | IN_PROGRESS | COMPLETED | CANCELLED",
  "priority": "number (1-5)",
  "equipmentId": "uuid",
  "equipment": "Equipment",
  "creatorId": "uuid",
  "creator": "User",
  "assigneeId": "uuid | null",
  "assignee": "User | null",
  "createdAt": "datetime",
  "updatedAt": "datetime",
  "completedAt": "datetime | null"
}
```

## 错误响应

所有错误响应都遵循以下格式：

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details": "可选的详细信息"
  }
}
```

### 常见错误码

- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `429` - Rate Limit Exceeded
- `500` - Internal Server Error

## 分页响应

列表接口返回分页信息：

```json
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```
