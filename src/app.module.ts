import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';

/**
 * 应用根模块
 *
 * @Module 装饰器用于定义模块
 * - imports: 导入其他模块（如数据库模块、配置模块等）
 * - controllers: 注册控制器（处理 HTTP 请求）
 * - providers: 注册服务提供者（业务逻辑）
 * - exports: 导出供其他模块使用的提供者
 *
 * 模块初始化执行流程：
 * 1. main.ts 中调用 NestFactory.create(AppModule)
 * 2. NestJS 开始初始化 AppModule
 * 3. 按照 imports 数组的顺序初始化各个模块：
 *    a. ConfigModule.forRoot() - 读取环境变量和 .env 文件
 *    b. DatabaseModule - 初始化数据库模块
 *       - 当 DatabaseModule 被初始化时，会执行其 imports 中的内容
 *       - TypeOrmModule.forRootAsync() 会被调用
 *       - useFactory 函数被执行，创建数据库配置
 *       - TypeORM 根据配置建立数据库连接
 *       - DatabaseModule.onModuleInit() 生命周期钩子被调用
 *    c. UsersModule - 初始化用户模块
 *    d. AuthModule - 初始化认证模块
 * 4. 所有模块初始化完成后，应用启动完成
 */
@Module({
  imports: [
    // 配置模块 - 用于管理环境变量和配置
    // isGlobal: true 表示全局模块，其他模块可以直接使用 ConfigService
    // 执行时机：在 AppModule 初始化时立即执行
    ConfigModule.forRoot({
      isGlobal: true, // 全局可用
      envFilePath: '.env', // 环境变量文件路径
    }),

    // 数据库模块 - 独立的数据库配置模块
    // 将数据库配置从 AppModule 中分离出来，符合单一职责原则
    // 执行时机：当 AppModule 初始化时，会初始化 DatabaseModule
    // 具体执行位置：DatabaseModule 的 @Module({ imports: [TypeOrmModule.forRootAsync(...)] })
    // 执行内容：TypeOrmModule.forRootAsync() 中的 useFactory 函数会被调用
    DatabaseModule,

    // 用户模块
    UsersModule,

    // 认证模块
    AuthModule,
  ],
  controllers: [AppController], // 根控制器
  providers: [AppService], // 根服务
})
export class AppModule {}
