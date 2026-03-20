# AssetFlow API Documentation

企业级设备报修工单系统 API

## 基础信息

- **Base URL**: `http://localhost:3000/api`
- **认证方式**: JWT Bearer Token
- **内容类型**: `application/json`

## 目录

1. [认证接口](#认证接口)
2. [用户管理](#用户管理)
3. [设备管理](#设备管理)
4. [工单管理](#工单管理)

---

## 认证接口

### 注册用户

**POST** `/auth/register`

创建新用户账号

**请求体**:
```json
{
  "username": "string (3-50字符)",
  "email": "string (邮箱格式)",
  "password": "string (6-100字符)",
  "role": "applicant | technician | admin (可选，默认为 applicant)"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "string",
      "email": "string",
      "role": "string",
      "created_at": "timestamp"
    },
    "token": "jwt_token"
  },
  "message": "User registered successfully"
}
```

**状态码**: 201 Created

---

### 用户登录

**POST** `/auth/login`

用户登录获取 JWT Token

**请求体**:
```json
{
  "username": "string",
  "password": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "string",
      "email": "string",
      "role": "string"
    },
    "token": "jwt_token"
  },
  "message": "Login successful"
}
```

**状态码**: 200 OK

---

### 获取当前用户信息

**GET** `/auth/profile`

获取当前登录用户的详细信息

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "username": "string",
    "email": "string",
    "role": "string",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  }
}
```

**状态码**: 200 OK

---

## 用户管理

### 获取所有用户

**GET** `/users`

获取系统中所有用户列表（仅管理员）

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 10
- `role` (可选): 按角色筛选

**响应**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "username": "string",
        "email": "string",
        "role": "string",
        "created_at": "timestamp"
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 10,
    "total_pages": 10
  }
}
```

**状态码**: 200 OK

---

### 获取技术员列表

**GET** `/users/technicians`

获取所有技术员列表

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "username": "string",
      "email": "string"
    }
  ]
}
```

**状态码**: 200 OK

---

### 更新用户信息

**PATCH** `/users/:id`

更新用户信息

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**请求体**:
```json
{
  "email": "string (可选)",
  "password": "string (可选，6-100字符)"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "username": "string",
    "email": "string",
    "role": "string"
  },
  "message": "User updated successfully"
}
```

**状态码**: 200 OK

---

### 删除用户

**DELETE** `/users/:id`

删除用户（仅管理员）

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**响应**:
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**状态码**: 200 OK

---

## 设备管理

### 创建设备

**POST** `/devices`

创建新设备（仅管理员）

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**请求体**:
```json
{
  "name": "string (必填)",
  "serial_number": "string (必填，唯一)",
  "location": "string (必填)",
  "description": "string (可选)"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "string",
    "serial_number": "string",
    "location": "string",
    "status": "normal",
    "description": "string",
    "created_at": "timestamp"
  },
  "message": "Device created successfully"
}
```

**状态码**: 201 Created

---

### 获取设备列表

**GET** `/devices`

获取所有设备列表

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 10
- `status` (可选): 按状态筛选 (normal | under_maintenance | repaired | scrapped)
- `location` (可选): 按位置筛选
- `search` (可选): 搜索设备名称或序列号

**响应**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "string",
        "serial_number": "string",
        "location": "string",
        "status": "string",
        "description": "string",
        "created_at": "timestamp"
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 10,
    "total_pages": 5
  }
}
```

**状态码**: 200 OK

---

### 获取设备详情

**GET** `/devices/:id`

获取单个设备的详细信息

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "string",
    "serial_number": "string",
    "location": "string",
    "status": "string",
    "description": "string",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  }
}
```

**状态码**: 200 OK

---

### 更新设备信息

**PATCH** `/devices/:id`

更新设备信息（仅管理员）

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**请求体**:
```json
{
  "name": "string (可选)",
  "location": "string (可选)",
  "status": "normal | under_maintenance | repaired | scrapped (可选)",
  "description": "string (可选)"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "string",
    "serial_number": "string",
    "location": "string",
    "status": "string",
    "description": "string"
  },
  "message": "Device updated successfully"
}
```

**状态码**: 200 OK

---

### 删除设备

**DELETE** `/devices/:id`

删除设备（仅管理员）

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**响应**:
```json
{
  "success": true,
  "message": "Device deleted successfully"
}
```

**状态码**: 200 OK

---

## 工单管理

### 创建工单

**POST** `/work-orders`

创建新的维修工单

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**请求体**:
```json
{
  "title": "string (必填)",
  "description": "string (必填)",
  "device_id": "uuid (必填)",
  "priority": "low | medium | high | urgent (可选，默认 medium)"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "string",
    "description": "string",
    "device_id": "uuid",
    "applicant_id": "uuid",
    "status": "pending",
    "priority": "string",
    "created_at": "timestamp"
  },
  "message": "Work order created successfully"
}
```

**状态码**: 201 Created

---

### 获取工单列表

**GET** `/work-orders`

获取工单列表

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 10
- `status` (可选): 按状态筛选 (pending | assigned | in_progress | completed | cancelled)
- `priority` (可选): 按优先级筛选 (low | medium | high | urgent)
- `applicant_id` (可选): 按申请人筛选
- `technician_id` (可选): 按技术员筛选
- `device_id` (可选): 按设备筛选

**响应**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "title": "string",
        "description": "string",
        "device_id": "uuid",
        "applicant_id": "uuid",
        "technician_id": "uuid",
        "status": "string",
        "priority": "string",
        "notes": "string",
        "created_at": "timestamp",
        "updated_at": "timestamp",
        "completed_at": "timestamp"
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 10,
    "total_pages": 10
  }
}
```

**状态码**: 200 OK

---

### 获取工单详情

**GET** `/work-orders/:id`

获取工单详细信息，包含设备、申请人和技术员信息

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**响应**:
```json
{
  "success": true,
  "data": {
    "workOrder": {
      "id": "uuid",
      "title": "string",
      "description": "string",
      "status": "string",
      "priority": "string",
      "notes": "string",
      "created_at": "timestamp"
    },
    "device": {
      "id": "uuid",
      "name": "string",
      "serial_number": "string",
      "location": "string",
      "status": "string"
    },
    "applicant": {
      "id": "uuid",
      "username": "string",
      "email": "string"
    },
    "technician": {
      "id": "uuid",
      "username": "string",
      "email": "string"
    }
  }
}
```

**状态码**: 200 OK

---

### 更新工单信息

**PATCH** `/work-orders/:id`

更新工单基本信息

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**请求体**:
```json
{
  "title": "string (可选)",
  "description": "string (可选)",
  "priority": "low | medium | high | urgent (可选)",
  "notes": "string (可选)"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "string",
    "description": "string",
    "priority": "string"
  },
  "message": "Work order updated successfully"
}
```

**状态码**: 200 OK

---

### 指派技术员

**POST** `/work-orders/:id/assign`

为工单指派技术员（仅管理员）

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**请求体**:
```json
{
  "technician_id": "uuid (必填)"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "technician_id": "uuid",
    "status": "assigned"
  },
  "message": "Technician assigned successfully"
}
```

**状态码**: 200 OK

**注意**: 只有状态为 `pending` 的工单才能指派技术员，指派后状态自动变为 `assigned`

---

### 更新工单状态

**PATCH** `/work-orders/:id/status`

更新工单状态

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**请求体**:
```json
{
  "status": "pending | assigned | in_progress | completed | cancelled (必填)",
  "notes": "string (可选)"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "string",
    "notes": "string",
    "completed_at": "timestamp"
  },
  "message": "Work order status updated successfully"
}
```

**状态码**: 200 OK

**状态流转规则**:
- `pending` → `assigned` | `cancelled`
- `assigned` → `in_progress` | `cancelled`
- `in_progress` → `completed` | `cancelled`
- `completed` → (不可变更)
- `cancelled` → (不可变更)

**权限说明**:
- 只有被指派的技术员或管理员可以开始工单（状态变为 `in_progress`）
- 只有被指派的技术员或管理员可以完成工单（状态变为 `completed`）
- 完成工单时，系统会自动将设备状态更新为 `repaired`（通过事务处理）

---

### 删除工单

**DELETE** `/work-orders/:id`

删除工单

**请求头**:
```
Authorization: Bearer <jwt_token>
```

**响应**:
```json
{
  "success": true,
  "message": "Work order deleted successfully"
}
```

**状态码**: 200 OK

**权限说明**: 只有工单申请人或管理员可以删除工单

---

## 错误响应

所有错误响应遵循统一格式：

```json
{
  "success": false,
  "message": "Error description",
  "error": {
    "code": "ERROR_CODE",
    "message": "Detailed error message",
    "details": {}
  }
}
```

### 常见错误码

| 状态码 | 错误码 | 说明 |
|--------|--------|------|
| 400 | VALIDATION_ERROR | 请求参数验证失败 |
| 401 | UNAUTHORIZED | 未认证或 Token 无效 |
| 403 | FORBIDDEN | 权限不足 |
| 404 | NOT_FOUND | 资源不存在 |
| 409 | CONFLICT | 资源冲突（如重复创建） |
| 429 | RATE_LIMIT_EXCEEDED | 请求频率超限 |
| 500 | INTERNAL_ERROR | 服务器内部错误 |

---

## 角色权限说明

### 申请人 (Applicant)
- 创建、查看、更新、删除自己的工单
- 查看设备列表
- 查看技术员列表

### 技术员 (Technician)
- 查看所有工单
- 更新被指派工单的状态
- 开始和完成被指派的工单
- 查看设备列表

### 管理员 (Admin)
- 所有权限
- 创建、更新、删除设备
- 指派技术员到工单
- 管理用户账号

---

## 请求频率限制

- 默认限制：100 次/15分钟
- 登录/注册接口：5 次/15分钟

超过限制将返回 429 状态码

---

## 操作日志

所有关键操作都会记录到操作日志表，包含：
- 操作用户
- 操作类型
- 操作资源
- IP 地址
- User Agent
- 时间戳
