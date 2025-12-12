import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

/**
 * 应用启动入口文件
 * 这是 NestJS 应用的引导文件，负责创建应用实例并启动服务器
 */
async function bootstrap() {
  // 创建 NestJS 应用实例
  // AppModule 是应用的根模块，包含了所有其他模块的引用
  const app = await NestFactory.create(AppModule);

  // 启用全局验证管道
  // ValidationPipe 会自动验证所有传入的请求数据
  // whitelist: true - 自动移除 DTO 中未定义的属性
  // forbidNonWhitelisted: true - 如果请求包含未定义的属性，返回错误
  // transform: true - 自动将请求数据转换为 DTO 实例
  // transformOptions.enableImplicitConversion: true - 启用隐式类型转换
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true, // 启用隐式类型转换
        exposeDefaultValues: true, // 暴露默认值
      },
    }),
  );

  // 注册全局异常过滤器
  // 统一处理所有 HTTP 异常，返回统一的错误响应格式
  app.useGlobalFilters(new HttpExceptionFilter());

  // 注册全局拦截器
  // TransformInterceptor: 统一包装成功响应格式
  // LoggingInterceptor: 记录请求日志
  app.useGlobalInterceptors(
    new TransformInterceptor(),
    new LoggingInterceptor(),
  );

  // 启用 CORS（跨域资源共享）
  // 允许前端应用从不同域名访问 API
  app.enableCors();

  // 设置全局前缀
  // 所有路由都会自动添加 /api 前缀
  // 例如：/users 会变成 /api/users
  app.setGlobalPrefix('api');

  // 启动服务器，监听指定端口
  // process.env.PORT 从环境变量读取端口号，默认为 3000
  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}/api`);
}

// 启动应用
bootstrap();
