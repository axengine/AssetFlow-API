# AssetFlow API 文档

企业级设备报修工单系统 API 文档

## 基础信息

- **Base URL**: `http://localhost:3000/api/v1`
- **Content-Type**: `application/json`
- **认证方式**: Bearer Token (JWT)

## 认证

所有 API 请求（除登录注册外）需要在请求头中包含认证令牌：

```
Authorization: Bearer <your-jwt-token>
```

## 响应格式

### 成功响应

```json
{
  "success": true,
  "message": "操作成功",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### 错误响应

```json
{
  "success": false,
  "message": "错误描述",
  "errors": {
    "field": ["错误详情"]
  }
}
```

## 角色说明

| 角色 | 权限 |
|------|------|
| `REQUESTER` | 创建工单、查看自己的工单 |
| `TECHNICIAN` | 指派工单、维修工单、查看所有工单 |
| `ADMIN` | 所有权限，包括用户管理、设备管理 |

---

## 认证接口

### 1. 用户注册

**POST** `/auth/register`

#### 请求体

```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "张三",
  "phone": "13800138000"
}
```

#### 响应

```json
{
  "success": true,
  "message": "注册成功",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "张三",
      "role": "REQUESTER",
      "status": "ACTIVE",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 2. 用户登录

**POST** `/auth/login`

#### 请求体

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### 响应

```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 3. 刷新令牌

**POST** `/auth/refresh`

#### 请求体

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 4. 获取当前用户信息

**GET** `/auth/me`

#### 响应

```json
{
  "success": true,
  "message": "获取用户信息成功",
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "张三",
    "role": "REQUESTER",
    "status": "ACTIVE",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 设备接口

### 1. 创建设备

**POST** `/equipment`

> 权限: ADMIN, TECHNICIAN

#### 请求体

```json
{
  "name": "ThinkPad X1 Carbon",
  "type": "COMPUTER",
  "model": "Gen 11",
  "serialNumber": "SN2024001",
  "location": "A栋 301室",
  "purchaseDate": "2023-01-15T00:00:00.000Z",
  "warrantyExpiry": "2026-01-15T00:00:00.000Z",
  "description": "高性能商务笔记本"
}
```

#### 设备类型枚举

- `COMPUTER` - 电脑
- `PRINTER` - 打印机
- `NETWORK` - 网络设备
- `SERVER` - 服务器
- `PERIPHERAL` - 外设
- `OTHER` - 其他

### 2. 获取设备列表

**GET** `/equipment`

#### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `page` | number | 页码，默认 1 |
| `limit` | number | 每页数量，默认 10 |
| `type` | string | 设备类型过滤 |
| `status` | string | 状态过滤 |
| `search` | string | 搜索关键词 |
| `sortBy` | string | 排序字段 |
| `sortOrder` | string | 排序方向 (asc/desc) |

#### 响应

```json
{
  "success": true,
  "message": "获取设备列表成功",
  "data": [
    {
      "id": "uuid",
      "name": "ThinkPad X1 Carbon",
      "type": "COMPUTER",
      "status": "NORMAL",
      "location": "A栋 301室",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

### 3. 获取设备详情

**GET** `/equipment/:id`

#### 响应

```json
{
  "success": true,
  "message": "获取设备详情成功",
  "data": {
    "id": "uuid",
    "name": "ThinkPad X1 Carbon",
    "type": "COMPUTER",
    "model": "Gen 11",
    "serialNumber": "SN2024001",
    "location": "A栋 301室",
    "status": "NORMAL",
    "purchaseDate": "2023-01-15T00:00:00.000Z",
    "warrantyExpiry": "2026-01-15T00:00:00.000Z",
    "lastMaintenance": "2024-01-01T00:00:00.000Z",
    "description": "高性能商务笔记本",
    "workOrders": [
      {
        "id": "uuid",
        "title": "屏幕维修",
        "status": "COMPLETED",
        "priority": "HIGH",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

### 4. 更新设备

**PATCH** `/equipment/:id`

> 权限: ADMIN, TECHNICIAN

#### 请求体

```json
{
  "name": "Updated Name",
  "location": "B栋 201室",
  "status": "MAINTENANCE"
}
```

### 5. 删除设备

**DELETE** `/equipment/:id`

> 权限: ADMIN

---

## 工单接口

### 1. 创建工单

**POST** `/workorders`

> 权限: REQUESTER, ADMIN

#### 请求体

```json
{
  "title": "电脑无法开机",
  "description": "按下电源按钮后无任何反应",
  "priority": "HIGH",
  "equipmentId": "equipment-uuid"
}
```

#### 优先级枚举

- `LOW` - 低
- `MEDIUM` - 中
- `HIGH` - 高
- `URGENT` - 紧急

### 2. 获取工单列表

**GET** `/workorders`

#### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `page` | number | 页码 |
| `limit` | number | 每页数量 |
| `status` | string | 状态过滤 |
| `priority` | string | 优先级过滤 |
| `equipmentId` | string | 设备ID过滤 |
| `myWorkOrders` | boolean | 仅查看指派给我的（技术员） |

#### 工单状态枚举

- `PENDING` - 待指派
- `ASSIGNED` - 已指派
- `IN_PROGRESS` - 维修中
- `COMPLETED` - 已完成
- `CANCELLED` - 已取消

### 3. 获取工单详情

**GET** `/workorders/:id`

#### 响应

```json
{
  "success": true,
  "message": "获取工单详情成功",
  "data": {
    "id": "uuid",
    "title": "电脑无法开机",
    "description": "按下电源按钮后无任何反应",
    "status": "COMPLETED",
    "priority": "HIGH",
    "equipment": {
      "id": "uuid",
      "name": "ThinkPad X1 Carbon",
      "type": "COMPUTER",
      "location": "A栋 301室"
    },
    "createdBy": {
      "id": "uuid",
      "name": "张三",
      "email": "zhangsan@example.com"
    },
    "assignedTo": {
      "id": "uuid",
      "name": "李工程师",
      "email": "engineer@example.com"
    },
    "startedAt": "2024-01-02T00:00:00.000Z",
    "completedAt": "2024-01-03T00:00:00.000Z",
    "solution": "更换电源适配器",
    "cost": "150.00",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 4. 更新工单

**PATCH** `/workorders/:id`

#### 请求体

```json
{
  "title": "更新后的标题",
  "description": "更新后的描述",
  "priority": "MEDIUM"
}
```

### 5. 指派工单

**POST** `/workorders/:id/assign`

> 权限: ADMIN, TECHNICIAN

#### 请求体

```json
{
  "technicianId": "technician-uuid"
}
```

### 6. 开始维修

**POST** `/workorders/:id/start`

> 权限: ADMIN, TECHNICIAN

状态流转: `ASSIGNED` → `IN_PROGRESS`

同时更新设备状态为 `REPAIRING`

### 7. 完成工单

**POST** `/workorders/:id/complete`

> 权限: ADMIN, TECHNICIAN

#### 请求体

```json
{
  "solution": "更换电源适配器，问题已解决",
  "cost": 150.00
}
```

状态流转: `IN_PROGRESS` → `COMPLETED`

同时更新设备状态为 `NORMAL`，并设置 `lastMaintenance`

### 8. 取消工单

**POST** `/workorders/:id/cancel`

状态流转: `PENDING`/`ASSIGNED` → `CANCELLED`

### 9. 删除工单

**DELETE** `/workorders/:id`

> 权限: ADMIN

---

## 状态码

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权（未登录） |
| 403 | 禁止访问（权限不足） |
| 404 | 资源未找到 |
| 409 | 资源冲突 |
| 429 | 请求过于频繁 |
| 500 | 服务器内部错误 |

---

## 测试账号

部署后可以使用以下测试账号登录：

| 角色 | 邮箱 | 密码 |
|------|------|------|
| 管理员 | `admin@assetflow.com` | `admin123` |
| 技术员 | `tech1@assetflow.com` | `tech123` |
| 申请人 | `requester1@assetflow.com` | `requester123` |
