import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * 本地认证守卫
 *
 * 用于登录接口，验证用户名和密码
 *
 * 使用方式：在控制器方法上添加 @UseGuards(LocalAuthGuard)
 */
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {}
