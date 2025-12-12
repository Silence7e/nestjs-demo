import {
  Injectable,
  ConflictException,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { User as UserMongo, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';

/**
 * 用户服务类
 *
 * 负责处理用户相关的业务逻辑
 * 包括用户的增删改查操作
 *
 * 🔄 支持多数据库：
 * - TypeORM (SQLite/MySQL): 使用 Repository<User>
 * - Mongoose (MongoDB): 使用 Model<UserDocument>
 *
 * 根据 DB_TYPE 环境变量自动选择使用的数据库
 */
@Injectable()
export class UsersService {
  private readonly dbType: string;
  private readonly useMongoDB: boolean;

  constructor(
    @Optional()
    @InjectRepository(User)
    private readonly userRepository: Repository<User> | null,
    @Optional()
    @InjectModel(UserMongo.name)
    private readonly userModel: Model<UserDocument> | null,
    private readonly configService: ConfigService,
  ) {
    this.dbType = this.configService.get<string>('DB_TYPE') || 'better-sqlite3';
    this.useMongoDB = this.dbType === 'mongodb';

    if (this.useMongoDB && !this.userModel) {
      throw new Error(
        'MongoDB mode requires Mongoose Model. Make sure MongooseModule.forFeature([User]) is imported in UsersModule.',
      );
    }
    if (!this.useMongoDB && !this.userRepository) {
      throw new Error(
        'TypeORM mode requires Repository. Make sure TypeOrmModule.forFeature([User]) is imported in UsersModule.',
      );
    }
  }

  /**
   * 创建新用户
   * @param createUserDto 创建用户的数据传输对象
   * @returns 创建的用户响应 DTO（不包含密码，Date 已转换为时间戳）
   */
  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    if (this.useMongoDB) {
      // MongoDB implementation
      const existingUser = await this.userModel!.findOne({
        $or: [
          { username: createUserDto.username },
          { email: createUserDto.email },
        ],
      });

      if (existingUser) {
        throw new ConflictException('用户名或邮箱已存在');
      }

      const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
      const user = new this.userModel!({
        ...createUserDto,
        password: hashedPassword,
      });
      const savedUser = await user.save();

      // Convert to plain object and remove password
      const userObj = savedUser.toObject();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, _id, ...rest } = userObj;
      const userData = {
        id: _id.toString(),
        ...rest,
      };
      // 使用 plainToInstance 转换为 DTO，@Transform 装饰器会自动转换 Date 为时间戳
      return plainToInstance(UserResponseDto, userData, {
        excludeExtraneousValues: false,
      });
    } else {
      // TypeORM implementation
      const existingUser = await this.userRepository!.findOne({
        where: [
          { username: createUserDto.username },
          { email: createUserDto.email },
        ],
      });

      if (existingUser) {
        throw new ConflictException('用户名或邮箱已存在');
      }

      const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
      const user = this.userRepository!.create({
        ...createUserDto,
        password: hashedPassword,
      });
      const savedUser = await this.userRepository!.save(user);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...result } = savedUser;
      // 使用 plainToInstance 转换为 DTO，@Transform 装饰器会自动转换 Date 为时间戳
      return plainToInstance(UserResponseDto, result, {
        excludeExtraneousValues: false,
      });
    }
  }

  /**
   * 查找所有用户
   * @returns 用户响应 DTO 列表（不包含密码，Date 已转换为时间戳）
   */
  async findAll(): Promise<UserResponseDto[]> {
    if (this.useMongoDB) {
      // MongoDB implementation
      const users = await this.userModel!.find(
        {},
        'username email createdAt updatedAt',
      ).lean();
      return users.map((user) => {
        const { _id, ...rest } = user;
        const userData = {
          id: _id.toString(),
          ...rest,
        };
        // 使用 plainToInstance 转换为 DTO
        return plainToInstance(UserResponseDto, userData, {
          excludeExtraneousValues: false,
        });
      });
    } else {
      // TypeORM implementation
      const users = await this.userRepository!.find({
        select: ['id', 'username', 'email', 'createdAt', 'updatedAt'],
      });
      // 使用 plainToInstance 转换为 DTO
      return plainToInstance(UserResponseDto, users, {
        excludeExtraneousValues: false,
      });
    }
  }

  /**
   * 根据 ID 查找用户
   * @param id 用户 ID (number for TypeORM, string for MongoDB)
   * @returns 用户响应 DTO（不包含密码，Date 已转换为时间戳）
   */
  async findOne(id: number | string): Promise<UserResponseDto> {
    if (this.useMongoDB) {
      // MongoDB implementation
      const user = await this.userModel!.findById(id)
        .select('username email createdAt updatedAt')
        .lean();

      if (!user) {
        throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
      }

      const { _id, ...rest } = user;
      const userData = {
        id: _id.toString(),
        ...rest,
      };
      // 使用 plainToInstance 转换为 DTO
      return plainToInstance(UserResponseDto, userData, {
        excludeExtraneousValues: false,
      });
    } else {
      // TypeORM implementation
      const user = await this.userRepository!.findOne({
        where: { id: id as number },
        select: ['id', 'username', 'email', 'createdAt', 'updatedAt'],
      });

      if (!user) {
        throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
      }

      // 使用 plainToInstance 转换为 DTO
      return plainToInstance(UserResponseDto, user, {
        excludeExtraneousValues: false,
      });
    }
  }

  /**
   * 根据用户名查找用户（用于认证）
   * @param username 用户名
   * @returns 用户实体（包含密码）
   */
  async findByUsername(username: string): Promise<User | null> {
    if (this.useMongoDB) {
      // MongoDB implementation
      const user = await this.userModel!.findOne({ username })
        .select('username email password createdAt updatedAt')
        .lean();

      if (!user) {
        return null;
      }

      const { _id, ...rest } = user;
      return { id: _id.toString(), ...rest } as unknown as User;
    } else {
      // TypeORM implementation
      return await this.userRepository!.findOne({
        where: { username },
        select: [
          'id',
          'username',
          'email',
          'password',
          'createdAt',
          'updatedAt',
        ],
      });
    }
  }

  /**
   * 更新用户信息
   * @param id 用户 ID (number for TypeORM, string for MongoDB)
   * @param updateUserDto 更新用户的数据传输对象
   * @returns 更新后的用户响应 DTO（不包含密码，Date 已转换为时间戳）
   */
  async update(
    id: number | string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    if (this.useMongoDB) {
      // MongoDB implementation
      if (updateUserDto.password) {
        updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
      }

      const user = await this.userModel!.findByIdAndUpdate(
        id,
        { $set: updateUserDto },
        { new: true, runValidators: true },
      ).select('username email createdAt updatedAt');

      if (!user) {
        throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
      }

      const userObj = user.toObject();
      const { _id, ...rest } = userObj;
      const userData = {
        id: _id.toString(),
        ...rest,
      };
      // 使用 plainToInstance 转换为 DTO
      return plainToInstance(UserResponseDto, userData, {
        excludeExtraneousValues: false,
      });
    } else {
      // TypeORM implementation
      const user = await this.userRepository!.findOne({
        where: { id: id as number },
      });

      if (!user) {
        throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
      }

      if (updateUserDto.password) {
        updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
      }

      Object.assign(user, updateUserDto);
      const updatedUser = await this.userRepository!.save(user);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...result } = updatedUser;
      // 使用 plainToInstance 转换为 DTO
      return plainToInstance(UserResponseDto, result, {
        excludeExtraneousValues: false,
      });
    }
  }

  /**
   * 删除用户
   * @param id 用户 ID (number for TypeORM, string for MongoDB)
   */
  async remove(id: number | string): Promise<void> {
    if (this.useMongoDB) {
      // MongoDB implementation
      const user = await this.userModel!.findByIdAndDelete(id);

      if (!user) {
        throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
      }
    } else {
      // TypeORM implementation
      const user = await this.userRepository!.findOne({
        where: { id: id as number },
      });

      if (!user) {
        throw new NotFoundException(`ID 为 ${id} 的用户不存在`);
      }

      await this.userRepository!.remove(user);
    }
  }
}
