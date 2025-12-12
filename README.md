# NestJS 最佳实践示例项目

这是一个完整的 NestJS 学习项目，展示了 NestJS 框架的核心概念和最佳实践。

## 📚 项目特性

- ✅ **模块化架构** - 清晰的模块划分，便于维护和扩展
- ✅ **多数据库支持** - 支持 SQLite（默认）、MySQL 和 MongoDB
- ✅ **JWT 认证** - 完整的用户认证和授权系统
- ✅ **数据验证** - 使用 class-validator 进行请求数据验证
- ✅ **异常处理** - 统一的异常过滤器
- ✅ **响应拦截** - 统一的响应格式
- ✅ **日志记录** - 请求日志拦截器
- ✅ **环境配置** - 使用 ConfigModule 管理配置

## 🏗️ 项目结构

```
nestjs-demo/
├── src/
│   ├── auth/                    # 认证模块
│   │   ├── dto/                 # 数据传输对象
│   │   ├── guards/              # 认证守卫
│   │   ├── strategies/          # Passport 策略
│   │   ├── auth.controller.ts   # 认证控制器
│   │   ├── auth.service.ts      # 认证服务
│   │   └── auth.module.ts       # 认证模块
│   ├── users/                   # 用户模块
│   │   ├── dto/                 # 数据传输对象
│   │   ├── entities/            # 数据库实体
│   │   ├── users.controller.ts  # 用户控制器
│   │   ├── users.service.ts     # 用户服务
│   │   └── users.module.ts      # 用户模块
│   ├── common/                  # 通用功能
│   │   ├── filters/             # 异常过滤器
│   │   ├── interceptors/        # 拦截器
│   │   └── middleware/          # 中间件
│   ├── app.module.ts            # 根模块
│   ├── app.controller.ts        # 根控制器
│   ├── app.service.ts           # 根服务
│   └── main.ts                  # 应用入口
├── .env.example                  # 环境变量示例
├── package.json                 # 项目依赖
├── tsconfig.json                # TypeScript 配置
└── README.md                    # 项目说明
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 文件为 `.env`：

```bash
cp .env.example .env
```

**默认使用 SQLite（无需安装数据库）**，`.env` 文件已经配置好了，可以直接使用。

### 数据库配置选项

#### 1. SQLite（默认，无需安装）

```env
DB_TYPE=better-sqlite3
DB_DATABASE=database.sqlite
```

#### 2. MySQL

```env
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=nestjs_demo
```

#### 3. MongoDB

首先确保 MongoDB 已安装并运行：

```bash
# macOS (使用 Homebrew)
brew services start mongodb/brew/mongodb-community

# 验证 MongoDB 是否运行
mongosh --eval "db.version()"
```

然后在 `.env` 文件中配置：

```env
DB_TYPE=mongodb
DB_HOST=localhost
DB_PORT=27017
DB_DATABASE=nestjs_demo
# 本地开发通常不需要用户名和密码
# DB_USERNAME=
# DB_PASSWORD=
```

**注意**：MongoDB 使用 Mongoose，而 SQLite/MySQL 使用 TypeORM。切换数据库类型时，需要相应调整实体定义（MongoDB 使用 Schema，TypeORM 使用 Entity）。

### 3. 启动应用

```bash
# 开发模式（支持热重载）
npm run start:dev

# 生产模式
npm run start:prod
```

应用将在 `http://localhost:3000` 启动。

## 📖 API 文档

### 基础端点

- `GET /api` - 欢迎消息
- `GET /api/health` - 健康检查

### 认证端点

- `POST /api/auth/login` - 用户登录
  ```json
  {
    "username": "testuser",
    "password": "password123"
  }
  ```
  响应：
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

- `POST /api/auth/profile` - 获取当前用户信息（需要认证）
  请求头：`Authorization: Bearer <token>`

### 用户端点（需要认证）

- `GET /api/users` - 获取所有用户列表
- `GET /api/users/:id` - 获取单个用户信息
- `POST /api/users` - 创建新用户
  ```json
  {
    "username": "newuser",
    "email": "newuser@example.com",
    "password": "password123"
  }
  ```
- `PATCH /api/users/:id` - 更新用户信息
- `DELETE /api/users/:id` - 删除用户

**注意**：所有用户端点都需要在请求头中携带 JWT token：
```
Authorization: Bearer <your-token>
```

## 🎯 核心概念说明

### 1. 模块（Module）

模块是 NestJS 中组织代码的基本单位。每个模块都有自己的 `@Module()` 装饰器，用于定义：
- `imports`: 导入其他模块
- `controllers`: 注册控制器
- `providers`: 注册服务提供者
- `exports`: 导出供其他模块使用的提供者

### 2. 控制器（Controller）

控制器负责处理 HTTP 请求并返回响应。使用 `@Controller()` 装饰器定义路由前缀，使用 `@Get()`, `@Post()` 等装饰器定义具体的路由。

### 3. 服务（Service）

服务包含业务逻辑。使用 `@Injectable()` 装饰器标记为可注入的服务，通过依赖注入在其他类中使用。

### 4. 实体（Entity）

实体类对应数据库表。使用 TypeORM 的装饰器（如 `@Entity()`, `@Column()`）定义表结构。

### 5. DTO（Data Transfer Object）

DTO 用于定义数据传输的格式和验证规则。使用 `class-validator` 装饰器进行数据验证。

### 6. 守卫（Guard）

守卫用于在路由处理器执行前进行权限检查。例如 `JwtAuthGuard` 用于验证 JWT token。

### 7. 策略（Strategy）

Passport 策略定义了认证方式。例如 `JwtStrategy` 用于验证 JWT token，`LocalStrategy` 用于验证用户名和密码。

### 8. 拦截器（Interceptor）

拦截器可以在请求处理前后执行额外逻辑。例如：
- `TransformInterceptor`: 统一包装响应格式
- `LoggingInterceptor`: 记录请求日志

### 9. 异常过滤器（Exception Filter）

异常过滤器用于统一处理异常，返回统一的错误响应格式。

### 10. 管道（Pipe）

管道用于转换和验证数据。`ValidationPipe` 会自动验证请求数据是否符合 DTO 定义。

## 🔐 认证流程

1. **用户注册/登录**：
   - 客户端发送用户名和密码到 `/api/auth/login`
   - 服务端验证用户名和密码
   - 验证成功后生成 JWT token 并返回

2. **访问受保护的路由**：
   - 客户端在请求头中携带 JWT token：`Authorization: Bearer <token>`
   - `JwtAuthGuard` 验证 token 的有效性
   - 验证通过后，用户信息会被附加到 `request.user`

## 📝 代码注释说明

项目中的所有代码都包含详细的中文注释，解释：
- 每个文件的作用
- 每个装饰器的含义
- 每个方法的功能
- 关键代码的逻辑

## 🛠️ 开发工具

- **NestJS CLI**: 用于生成代码和启动应用
- **TypeScript**: 类型安全的 JavaScript 超集
- **TypeORM**: 强大的 ORM 框架
- **Passport**: 认证中间件
- **class-validator**: 数据验证库

## 📚 学习资源

- [NestJS 官方文档](https://docs.nestjs.com/)
- [TypeORM 文档](https://typeorm.io/)
- [Passport.js 文档](http://www.passportjs.org/)

## 📄 许可证

MIT

