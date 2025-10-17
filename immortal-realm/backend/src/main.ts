import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 安全头
  app.use(helmet());

  // CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  });

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // API前缀
  app.setGlobalPrefix('api');

  // Swagger配置
  const config = new DocumentBuilder()
    .setTitle('仙灵纪元 API')
    .setDescription('Immortal Realm Game API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('认证', '用户认证相关接口')
    .addTag('角色', '角色管理相关接口')
    .addTag('战斗', '战斗系统相关接口')
    .addTag('宠物', '宠物系统相关接口')
    .addTag('任务', '任务系统相关接口')
    .addTag('背包', '背包和物品相关接口')
    .addTag('体力', '体力系统相关接口')
    .addTag('静态数据', '游戏静态数据接口')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  // 保存OpenAPI JSON
  const docsPath = path.join(__dirname, '../../docs');
  if (!fs.existsSync(docsPath)) {
    fs.mkdirSync(docsPath, { recursive: true });
  }
  fs.writeFileSync(
    path.join(docsPath, 'openapi.json'),
    JSON.stringify(document, null, 2),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`
  🚀 服务器启动成功！
  
  📡 API服务: http://localhost:${port}/api
  📚 Swagger文档: http://localhost:${port}/api-docs
  📄 OpenAPI JSON: docs/openapi.json
  
  🎮 仙灵纪元后端服务已就绪！
  `);
}

bootstrap();
