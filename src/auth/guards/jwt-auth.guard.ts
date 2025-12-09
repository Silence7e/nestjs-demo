import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JWT 认证守卫
 * 
 * 用于保护需要认证的路由
 * 使用此守卫的路由会要求请求携带有效的 JWT token
 * 
 * 使用方式：在控制器方法上添加 @UseGuards(JwtAuthGuard)
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

