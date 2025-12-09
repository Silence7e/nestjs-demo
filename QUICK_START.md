# 快速开始指南

## 📋 前置要求

- Node.js >= 16.x
- npm 或 yarn

**注意**：项目默认使用 SQLite，无需安装数据库！如果需要使用 MySQL，请先安装 MySQL。

## 🚀 安装步骤

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

**默认使用 SQLite（无需安装数据库）**，`.env` 文件已经配置好了，可以直接使用。

如果需要使用 MySQL，请先安装 MySQL，然后编辑 `.env` 文件：

```env
# 使用 MySQL（需要先安装 MySQL）
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=nestjs_demo

# 使用 SQLite（默认，无需安装）
# DB_TYPE=better-sqlite3
# DB_DATABASE=database.sqlite

JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

PORT=3000
NODE_ENV=development
```

### 3. 启动应用

```bash
# 开发模式（支持热重载）
npm run start:dev
```

应用将在 `http://localhost:3000` 启动。

## 🧪 测试 API

### 1. 创建用户

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 2. 用户登录

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

响应示例：

```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "testuser",
      "email": "test@example.com"
    }
  }
}
```

### 3. 访问受保护的路由

使用返回的 `access_token` 访问受保护的路由：

```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 4. 获取当前用户信息

```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 📚 学习路径建议

1. **从 main.ts 开始**：了解应用如何启动
2. **查看 app.module.ts**：理解模块化架构
3. **研究 users 模块**：学习 Controller、Service、Entity、DTO 的使用
4. **研究 auth 模块**：学习认证和授权的实现
5. **查看 common 目录**：了解拦截器、过滤器等通用功能

## 💡 关键概念

- **模块（Module）**：组织代码的基本单位
- **控制器（Controller）**：处理 HTTP 请求
- **服务（Service）**：包含业务逻辑
- **实体（Entity）**：数据库表的映射
- **DTO**：数据传输对象，用于验证和转换数据
- **守卫（Guard）**：权限控制
- **拦截器（Interceptor）**：请求/响应处理
- **过滤器（Filter）**：异常处理

## 🔍 代码注释说明

项目中的所有代码都包含详细的中文注释，包括：

- 每个文件的作用说明
- 每个装饰器的含义
- 每个方法的功能说明
- 关键代码的逻辑解释

阅读代码时，请仔细阅读注释，它们会帮助你理解 NestJS 的工作原理。

