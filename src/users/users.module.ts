import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { User as UserMongo, UserSchema } from './schemas/user.schema';

/**
 * 用户模块
 *
 * 🔄 支持多数据库：
 * - TypeORM (SQLite/MySQL): 使用 TypeOrmModule.forFeature([User])
 * - Mongoose (MongoDB): 使用 MongooseModule.forFeature([{ name: UserMongo.name, schema: UserSchema }])
 *
 * 两个模块都会导入，但 UsersService 会根据 DB_TYPE 环境变量选择使用哪个
 */
@Module({
  imports: [
    // TypeORM: 用于 SQLite 和 MySQL
    TypeOrmModule.forFeature([User]),
    // Mongoose: 用于 MongoDB
    MongooseModule.forFeature([{ name: UserMongo.name, schema: UserSchema }]),
  ],

  // 注册控制器
  controllers: [UsersController],

  // 注册服务提供者
  providers: [UsersService],

  // 导出服务，供其他模块使用（如 AuthModule）
  exports: [UsersService],
})
export class UsersModule {}
