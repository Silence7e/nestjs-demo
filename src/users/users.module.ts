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
  // 2. 自动创建 Repository 提供者：为 User 实体创建 Repository<User> 提供者
  // 3. 依赖注入：使 Repository<User> 可以在 UsersService 中注入使用
  //
  // ⚡ 关键机制：Repository 的自动注册
  //
  // TypeOrmModule.forFeature([User]) 内部会自动执行以下操作：
  // 1. 为 User 实体创建一个 Repository<User> 提供者
  // 2. 将这个提供者注册到当前模块的 providers 中（隐式注册）
  // 3. 提供者标识符为：getRepositoryToken(User)
  //
  // 所以虽然你在 providers 数组中看不到 Repository<User>，但它已经被自动注册了！
  // 这就是为什么可以在 UsersService 中使用 @InjectRepository(User) 注入的原因。
  //
  // 与 forRootAsync() 的区别：
  // - forRootAsync(): 在 DatabaseModule 中，建立数据库连接（全局，只执行一次）
  // - forFeature(): 在功能模块中，注册实体和 Repository（每个模块都可以使用）
  //
  // 工作流程：
  // 1. DatabaseModule 中使用 forRootAsync() 建立数据库连接
  // 2. UsersModule 中使用 forFeature([User]) 自动注册 Repository<User> 提供者
  // 3. UsersService 中使用 @InjectRepository(User) 注入 Repository<User>
  // 4. NestJS 依赖注入系统查找已注册的 Repository<User> 提供者
  // 5. 将 Repository<User> 实例注入到 UsersService 的构造函数中
  // 6. 通过 userRepository 进行数据库操作（find, save, delete 等）
  //
  // 📍 为什么不需要在 providers 中手动声明？
  // - TypeOrmModule.forFeature() 已经自动创建并注册了 Repository 提供者
  // - 手动声明反而会导致冲突（同一个提供者被注册两次）
  // - 这是 TypeORM 模块的封装机制，简化了使用方式
  imports: [TypeOrmModule.forFeature([User])],

  // 注册控制器
  controllers: [UsersController],

  // 注册服务提供者
  providers: [UsersService],

  // 导出服务，供其他模块使用（如 AuthModule）
  exports: [UsersService],
})
export class UsersModule {}
