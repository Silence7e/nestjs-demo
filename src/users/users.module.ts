import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';

/**
 * 用户模块
 *
 * 模块是 NestJS 中组织代码的基本单位
 * 每个功能模块都应该有自己的 Module 文件
 */
@Module({
  // TypeOrmModule.forFeature([User]) 的作用：
  //
  // 1. 注册实体：将 User 实体注册到当前模块
  // 2. 创建 Repository：为 User 实体创建 Repository 提供者
  // 3. 依赖注入：使 UserRepository 可以在 UsersService 中注入使用
  //
  // 与 forRootAsync() 的区别：
  // - forRootAsync(): 在 DatabaseModule 中，建立数据库连接（全局，只执行一次）
  // - forFeature(): 在功能模块中，注册实体和 Repository（每个模块都可以使用）
  //
  // 工作流程：
  // 1. DatabaseModule 中使用 forRootAsync() 建立数据库连接
  // 2. UsersModule 中使用 forFeature([User]) 注册 User 实体
  // 3. UsersService 中使用 @InjectRepository(User) 注入 UserRepository
  // 4. 通过 userRepository 进行数据库操作（find, save, delete 等）
  //
  // 这样 UsersService 就可以使用 UserRepository 进行数据库操作
  imports: [TypeOrmModule.forFeature([User])],

  // 注册控制器
  controllers: [UsersController],

  // 注册服务提供者
  providers: [UsersService],

  // 导出服务，供其他模块使用（如 AuthModule）
  exports: [UsersService],
})
export class UsersModule {}
