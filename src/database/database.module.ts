import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';

/**
 * 数据库模块
 *
 * 将数据库配置独立出来，符合单一职责原则
 * 便于维护和测试
 *
 * ConfigService 的值来源（按优先级从高到低）：
 * 1. 系统环境变量 (process.env) - 最高优先级
 *    例如：export DB_TYPE=mysql
 * 2. .env 文件（项目根目录）
 *    在 app.module.ts 中配置了 envFilePath: '.env'
 *    例如：DB_TYPE=better-sqlite3
 * 3. 代码中的默认值 - 最低优先级
 *    例如：configService.get('DB_TYPE') || 'better-sqlite3'
 *
 * ⚡ 执行流程详解：
 *
 * 1. main.ts 中调用 NestFactory.create(AppModule)
 *    ↓
 * 2. AppModule 被初始化，开始处理 imports 数组
 *    ↓
 * 3. 当遇到 DatabaseModule 时，NestJS 开始初始化 DatabaseModule
 *    ↓
 * 4. DatabaseModule 的 @Module({ imports: [...] }) 被执行
 *    ↓
 * 5. TypeOrmModule.forRootAsync({ ... }) 被调用 ⭐ 这里就是执行的地方！
 *    ↓
 * 6. NestJS 执行以下步骤：
 *    a. 初始化 imports 中的 ConfigModule（如果还没初始化）
 *    b. 创建 ConfigService 实例
 *    c. 调用 useFactory 函数，传入 ConfigService 实例
 *    d. useFactory 返回 TypeOrmModuleOptions 配置对象
 *    e. TypeOrmModule 接收配置对象，内部调用 TypeORM 的 DataSource.create()
 *    f. TypeORM 根据配置对象（type, host, database 等）建立数据库连接
 *    g. TypeOrmModule 将 DataSource 注册为 provider，供依赖注入使用
 *    ↓
 * 7. DatabaseModule 初始化完成
 *    ↓
 * 8. onModuleInit() 生命周期钩子被调用（连接已建立）
 *
 * 📍 关键点：
 * - 执行位置：TypeOrmModule.forRootAsync() 在 DatabaseModule 初始化时自动执行
 * - 不需要手动调用，NestJS 的依赖注入系统会自动处理
 * - useFactory 函数会在模块初始化时被调用一次
 *
 * @Module 装饰器用于定义模块
 * - imports: 导入 TypeOrmModule，当模块初始化时会执行 forRootAsync
 */
@Module({
  imports: [
    // TypeOrmModule 是 NestJS 官方提供的 TypeORM 集成模块
    // 作用：将 TypeORM（数据库 ORM）集成到 NestJS 应用中
    //
    // TypeOrmModule 的主要功能：
    // 1. 管理数据库连接（通过 forRoot/forRootAsync）
    // 2. 注册实体和 Repository（通过 forFeature）
    // 3. 提供依赖注入支持（可以在服务中注入 Repository）
    //
    // forRootAsync() 方法：
    // - 作用：建立全局数据库连接（整个应用共享一个连接）
    // - 位置：通常在根模块或专门的数据库模块中使用
    // - 时机：应用启动时执行一次，建立数据库连接
    // - 配置：通过 useFactory 动态创建配置对象
    //
    // 与 forFeature() 的区别：
    // - forRootAsync(): 建立数据库连接，配置全局设置
    // - forFeature(): 注册特定实体，使 Repository 可以在服务中注入
    //
    // 使用 forRootAsync 异步配置，可以注入 ConfigService
    TypeOrmModule.forRootAsync({
      // imports: 导入模块，使模块中的 providers 可用
      // 这里导入 ConfigModule，使得 ConfigService 可以被注入
      imports: [ConfigModule],

      // useFactory: 工厂函数，用于动态创建配置对象
      //
      // 作用：
      // 1. 允许在运行时动态创建配置（而不是静态配置）
      // 2. 可以注入其他服务（如 ConfigService）来获取配置值
      // 3. 支持异步操作（可以返回 Promise）
      // 4. 可以根据不同条件返回不同的配置
      //
      // 与其他配置方式的区别：
      // - useValue: 直接使用静态值（不能注入依赖）
      // - useClass: 使用类来创建配置（需要实现接口）
      // - useFactory: 使用函数来创建配置（最灵活，可以注入依赖）
      //
      // ⚡ 连接建立流程：
      // 1. useFactory 函数被调用，返回 TypeOrmModuleOptions 配置对象
      // 2. NestJS 的 TypeOrmModule 接收这个配置对象
      // 3. TypeOrmModule 内部调用 TypeORM 的 DataSource.create() 方法
      // 4. TypeORM 根据配置对象（type, host, port, database 等）建立数据库连接
      // 5. 连接建立后，TypeOrmModule 将 DataSource 注册为 provider
      // 6. 可以在应用中通过依赖注入使用 DataSource（如 constructor(private dataSource: DataSource)）
      //
      // 📍 关键点：
      // - useFactory 返回的配置对象会被 TypeORM 使用（不是 NestJS 直接使用）
      // - 连接建立是由 TypeORM 完成的，但由 NestJS 的 TypeOrmModule 自动触发
      // - 整个过程是自动的，不需要手动调用连接方法
      //
      // 参数 configService 会通过 inject 数组注入
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
        const dbType = configService.get<string>('DB_TYPE') || 'better-sqlite3';
        const nodeEnv = configService.get<string>('NODE_ENV') || 'development';

        // SQLite configuration (default)
        if (dbType === 'better-sqlite3') {
          return {
            type: 'better-sqlite3',
            database:
              configService.get<string>('DB_DATABASE') || 'database.sqlite',
            entities: [User],
            synchronize: nodeEnv !== 'production',
            logging: nodeEnv === 'development',
          } as TypeOrmModuleOptions;
        }

        // MySQL configuration
        if (dbType === 'mysql') {
          const password = configService.get<string>('DB_PASSWORD');
          return {
            type: 'mysql',
            host: configService.get<string>('DB_HOST') || 'localhost',
            port: parseInt(configService.get<string>('DB_PORT') || '3306', 10),
            username: configService.get<string>('DB_USERNAME') || 'root',
            password: password !== undefined ? password : '',
            database: configService.get<string>('DB_DATABASE') || 'nestjs_demo',
            entities: [User],
            synchronize: nodeEnv !== 'production',
            logging: nodeEnv === 'development',
          } as TypeOrmModuleOptions;
        }

        // Fallback to SQLite
        return {
          type: 'better-sqlite3',
          database: 'database.sqlite',
          entities: [User],
          synchronize: nodeEnv !== 'production',
          logging: nodeEnv === 'development',
        } as TypeOrmModuleOptions;
      },

      // inject: 指定要注入到 useFactory 函数中的依赖项
      // 数组中的顺序对应 useFactory 函数参数的顺序
      // 这里注入 ConfigService，所以 useFactory 的第一个参数就是 ConfigService 实例
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule implements OnModuleInit {
  constructor(private dataSource: DataSource) {}

  /**
   * 模块初始化时的生命周期钩子
   * 当数据库连接建立成功后，这个方法会被调用
   * 这里可以验证连接状态或执行初始化操作
   */
  onModuleInit() {
    // 验证数据库连接是否成功建立
    if (this.dataSource.isInitialized) {
      console.log('✅ Database connection established successfully');
      console.log(`📊 Database: ${this.dataSource.options.database}`);
      console.log(`🔌 Database type: ${this.dataSource.options.type}`);
    } else {
      console.error('❌ Database connection failed');
    }
  }
}
