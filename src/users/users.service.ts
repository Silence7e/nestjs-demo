import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

/**
 * 用户服务类
 *
 * 负责处理用户相关的业务逻辑
 * 包括用户的增删改查操作
 */
@Injectable()
export class UsersService {
  /**
   * 构造函数注入 User 实体的 Repository
   * Repository 提供了数据库操作方法（如 find, save, delete 等）
   *
   * ⚡ 依赖注入机制详解：
   *
   * @InjectRepository(User) 装饰器的作用：
   * 1. 告诉 NestJS 需要注入 Repository<User> 类型的依赖
   * 2. NestJS 会在依赖注入容器中查找对应的提供者
   * 3. 提供者是由 TypeOrmModule.forFeature([User]) 自动创建的
   *
   * 查找流程：
   * 1. @InjectRepository(User) 内部调用 getRepositoryToken(User)
   * 2. 生成一个唯一的 token（通常是字符串，如 "UserRepository"）
   * 3. NestJS 在 UsersModule 的 providers 中查找这个 token
   * 4. 找到由 TypeOrmModule.forFeature([User]) 自动注册的 Repository<User> 提供者
   * 5. 创建或返回已存在的 Repository<User> 实例
   * 6. 注入到构造函数参数中
   *
   * 为什么不需要手动在 providers 中声明？
   * - TypeOrmModule.forFeature([User]) 已经自动创建并注册了 Repository<User> 提供者
   * - 提供者标识符为 getRepositoryToken(User)
   * - @InjectRepository(User) 会自动使用这个 token 来查找提供者
   *
   * 等价的手动注册方式（不推荐，仅用于理解）：
   * ```typescript
   * providers: [
   *   {
   *     provide: getRepositoryToken(User),
   *     useFactory: (dataSource: DataSource) => dataSource.getRepository(User),
   *     inject: [DataSource],
   *   },
   * ]
   * ```
   * 但 TypeOrmModule.forFeature() 已经帮我们做了这些工作！
   */
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 创建新用户
   * @param createUserDto 创建用户的数据传输对象
   * @returns 创建的用户实体（不包含密码）
   */
  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    // 检查用户名是否已存在
    const existingUser = await this.userRepository.findOne({
      where: [
        { username: createUserDto.username },
        { email: createUserDto.email },
      ],
    });

    if (existingUser) {
      throw new ConflictException('用户名或邮箱已存在');
    }

    // 使用 bcrypt 加密密码
    // saltRounds: 10 表示加密强度，值越大越安全但越慢
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // 创建新用户实体
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    // 保存到数据库
    const savedUser = await this.userRepository.save(user);

    // 返回用户信息（排除密码字段）
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = savedUser;
    return result;
  }

  /**
   * 查找所有用户
   * @returns 用户列表（不包含密码）
   */
  async findAll(): Promise<Omit<User, 'password'>[]> {
    const users = await this.userRepository.find({
      select: ['id', 'username', 'email', 'createdAt', 'updatedAt'],
    });
    return users;
  }

  /**
   * 根据 ID 查找用户
   * @param id 用户 ID
   * @returns 用户实体（不包含密码）
   */
  async findOne(id: number): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: ['id', 'username', 'email', 'createdAt', 'updatedAt'],
    });

    if (!user) {
      throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
    }

    return user;
  }

  /**
   * 根据用户名查找用户（用于认证）
   * @param username 用户名
   * @returns 用户实体（包含密码）
   */
  async findByUsername(username: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { username },
      select: ['id', 'username', 'email', 'password', 'createdAt', 'updatedAt'], // 显式选择 password 字段
    });
  }

  /**
   * 更新用户信息
   * @param id 用户 ID
   * @param updateUserDto 更新用户的数据传输对象
   * @returns 更新后的用户实体（不包含密码）
   */
  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
    }

    // 如果更新密码，需要加密
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    // 合并更新数据
    Object.assign(user, updateUserDto);

    // 保存更新
    const updatedUser = await this.userRepository.save(user);

    // 返回更新后的用户（排除密码）
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = updatedUser;
    return result;
  }

  /**
   * 删除用户
   * @param id 用户 ID
   */
  async remove(id: number): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
    }

    await this.userRepository.remove(user);
  }
}
