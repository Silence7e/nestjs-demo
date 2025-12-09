import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * 用户控制器
 *
 * @Controller('users') 定义路由前缀为 /users
 * 完整的路由路径会是 /api/users（因为 main.ts 中设置了全局前缀 /api）
 */
@Controller('users')
export class UsersController {
  // 依赖注入 UsersService
  constructor(private readonly usersService: UsersService) {}

  /**
   * 创建新用户
   * @Post() 处理 POST 请求
   * @Body() 获取请求体中的数据
   * 访问路径：POST /api/users
   */
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  /**
   * 获取所有用户列表
   * @Get() 处理 GET 请求
   * @UseGuards(JwtAuthGuard) 使用 JWT 认证守卫，需要登录才能访问
   * 访问路径：GET /api/users
   * TODO: 临时移除守卫用于调试，生产环境需要恢复
   */
  @Get()
  // @UseGuards(JwtAuthGuard) // 临时注释，用于调试查看数据库用户
  findAll() {
    return this.usersService.findAll();
  }

  /**
   * 根据 ID 获取单个用户
   * @Get(':id') 处理带参数的 GET 请求
   * @Param('id', ParseIntPipe) 将路径参数 id 转换为数字类型
   * 访问路径：GET /api/users/:id
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  /**
   * 更新用户信息
   * @Patch(':id') 处理 PATCH 请求（部分更新）
   * 访问路径：PATCH /api/users/:id
   */
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  /**
   * 删除用户
   * @Delete(':id') 处理 DELETE 请求
   * 访问路径：DELETE /api/users/:id
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
