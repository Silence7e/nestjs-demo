import { Module, OnModuleInit, Optional } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { MongooseModule, MongooseModuleOptions } from '@nestjs/mongoose';
import { DataSource } from 'typeorm';
import { Connection } from 'mongoose';
import { InjectConnection } from '@nestjs/mongoose';
import { User } from '../users/entities/user.entity';

/**
 * 数据库模块
 *
 * 将数据库配置独立出来，符合单一职责原则
 * 便于维护和测试
 *
 * 🔄 数据库切换机制：
 *
 * 通过环境变量 DB_TYPE 控制使用哪个数据库：
 * - better-sqlite3: 使用 TypeORM + SQLite（默认）
 * - mysql: 使用 TypeORM + MySQL
 * - mongodb: 使用 Mongoose + MongoDB
 *
 * 切换方式：
 * 1. 修改 .env 文件中的 DB_TYPE 值
 * 2. 重启应用即可切换数据库
 *
 * ⚠️ 重要提示：
 * - 当前实现：TypeORM 和 Mongoose 都会初始化，但只有配置的数据库会真正连接
 * - 当 DB_TYPE=mongodb 时：
 *   - Mongoose 会连接到 MongoDB
 *   - TypeORM 会使用内存数据库（不实际使用）
 *   - UsersService 仍然使用 TypeORM Repository（需要迁移到 Mongoose 才能完全使用 MongoDB）
 * - 当 DB_TYPE=better-sqlite3 或 mysql 时：
 *   - TypeORM 会连接到相应的数据库
 *   - Mongoose 会使用虚拟连接（不实际连接）
 * - 如需完全切换到 MongoDB，需要：
 *   1. 创建 Mongoose Schema（替代 TypeORM Entity）
 *   2. 更新 UsersService 使用 Mongoose 模型
 *   3. 更新 UsersModule 使用 MongooseModule.forFeature()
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
 * 5. 根据 DB_TYPE 配置，初始化相应的数据库模块：
 *    - 如果 DB_TYPE !== 'mongodb': 初始化 TypeOrmModule
 *    - 如果 DB_TYPE === 'mongodb': 初始化 MongooseModule
 *    ↓
 * 6. 数据库连接建立成功
 *    ↓
 * 7. onModuleInit() 生命周期钩子被调用（连接已建立）
 *
 * 📍 关键点：
 * - 执行位置：forRootAsync() 在 DatabaseModule 初始化时自动执行
 * - 不需要手动调用，NestJS 的依赖注入系统会自动处理
 * - useFactory 函数会在模块初始化时被调用一次
 * - 未使用的 ORM 会使用虚拟配置，不会真正连接数据库
 */
@Module({
  imports: [
    // TypeORM configuration for SQL databases (SQLite, MySQL)
    // 当 DB_TYPE !== 'mongodb' 时，使用 TypeORM
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService): TypeOrmModuleOptions => {
        const dbType = configService.get<string>('DB_TYPE') || 'better-sqlite3';
        const nodeEnv = configService.get<string>('NODE_ENV') || 'development';

        // If MongoDB is selected, use a minimal config with entities
        // This allows TypeOrmModule.forFeature() to work, but won't actually use the connection
        // The entities are included so that Repository can be created, but the database is in-memory
        if (dbType === 'mongodb') {
          return {
            type: 'better-sqlite3',
            database: ':memory:',
            entities: [User], // Include User entity so Repository can be created
            synchronize: false, // Don't sync schema
            logging: false, // Don't log queries
            autoLoadEntities: false, // Don't auto-load entities
            // This connection won't be used for actual operations when using MongoDB
          } as TypeOrmModuleOptions;
        }

        // SQLite configuration (default)
        if (dbType === 'better-sqlite3') {
          return {
            type: 'better-sqlite3',
            database:
              configService.get<string>('DB_DATABASE') || 'database.sqlite',
            entities: [User],
            synchronize: nodeEnv !== 'production',
            logging: nodeEnv === 'development',
            autoLoadEntities: true,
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
            autoLoadEntities: true,
          } as TypeOrmModuleOptions;
        }

        // Fallback to SQLite
        return {
          type: 'better-sqlite3',
          database: 'database.sqlite',
          entities: [User],
          synchronize: nodeEnv !== 'production',
          logging: nodeEnv === 'development',
          autoLoadEntities: true,
        } as TypeOrmModuleOptions;
      },
      inject: [ConfigService],
    }),
    // Mongoose configuration for MongoDB
    // 当 DB_TYPE === 'mongodb' 时，使用 Mongoose
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService): MongooseModuleOptions => {
        const dbType = configService.get<string>('DB_TYPE') || 'better-sqlite3';

        // If not MongoDB, use a dummy URI that won't actually connect
        // This prevents Mongoose from initializing when using TypeORM
        if (dbType !== 'mongodb') {
          return {
            uri: 'mongodb://127.0.0.1:27017/__dummy__',
            // Connection options to prevent actual connection
            bufferCommands: false,
            // Don't auto-connect
            autoIndex: false,
            // Set a very short connection timeout so it fails fast if it tries to connect
            serverSelectionTimeoutMS: 100,
            socketTimeoutMS: 100,
            connectTimeoutMS: 100,
          };
        }

        // MongoDB configuration (only used when DB_TYPE === 'mongodb')
        const host = configService.get<string>('DB_HOST') || 'localhost';
        const port = configService.get<string>('DB_PORT') || '27017';
        const database =
          configService.get<string>('DB_DATABASE') || 'nestjs_demo';
        const username = configService.get<string>('DB_USERNAME');
        const password = configService.get<string>('DB_PASSWORD');

        // Build connection URI
        let uri: string;
        if (username && password) {
          // With authentication
          uri = `mongodb://${username}:${password}@${host}:${port}/${database}?authSource=admin`;
        } else {
          // Without authentication (default for local development)
          uri = `mongodb://${host}:${port}/${database}`;
        }

        return {
          uri,
          // Additional MongoDB options
          retryWrites: true,
          w: 'majority',
        };
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule implements OnModuleInit {
  constructor(
    @Optional()
    @InjectConnection()
    private mongooseConnection: Connection | null,
    @Optional() private dataSource: DataSource | null,
    private configService: ConfigService,
  ) {}

  /**
   * 模块初始化时的生命周期钩子
   * 当数据库连接建立成功后，这个方法会被调用
   * 这里可以验证连接状态或执行初始化操作
   *
   * 🔄 切换数据库说明：
   * 1. 修改 .env 文件中的 DB_TYPE 值（better-sqlite3 / mysql / mongodb）
   * 2. 重启应用
   * 3. 系统会根据 DB_TYPE 自动选择相应的数据库连接
   */
  async onModuleInit() {
    const dbType =
      this.configService.get<string>('DB_TYPE') || 'better-sqlite3';

    console.log(`\n🔧 Database Type: ${dbType.toUpperCase()}\n`);

    if (dbType === 'mongodb') {
      // MongoDB connection check
      if (this.mongooseConnection && this.mongooseConnection.readyState === 1) {
        console.log('✅ MongoDB connection established successfully');
        console.log(`📊 Database: ${this.mongooseConnection.db?.databaseName}`);
        console.log(`🔌 Database type: mongodb`);
        console.log(
          `💡 Using Mongoose ORM (TypeORM is not active for MongoDB mode)`,
        );
      } else {
        console.error('❌ MongoDB connection failed');
        console.log(
          '💡 Make sure MongoDB is running: brew services start mongodb-community',
        );
      }
    } else {
      // TypeORM connection check (for SQL databases)
      if (this.dataSource && this.dataSource.isInitialized) {
        console.log('✅ TypeORM connection established successfully');
        console.log(`📊 Database: ${this.dataSource.options.database}`);
        console.log(`🔌 Database type: ${this.dataSource.options.type}`);
        console.log(
          `💡 Using TypeORM (Mongoose is not active for SQL database mode)`,
        );
      } else {
        console.error('❌ TypeORM connection failed');
        if (dbType === 'mysql') {
          console.log(
            '💡 Make sure MySQL is running and credentials are correct',
          );
        }
      }
    }
    console.log('');
  }
}
