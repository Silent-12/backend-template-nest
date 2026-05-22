import { NestFactory, Reflector } from '@nestjs/core'
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import helmet from 'helmet'
import { AppModule } from './app.module.js'
import { DatabaseHealthService } from './common/database/database.health.service.js'
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js'
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js'

async function main() {
  // 初始化 Nest 应用实例
  const app = await NestFactory.create(AppModule)
  const configService = app.get(ConfigService)
  const reflector = app.get(Reflector)

  // 设置全局路由前缀（仅在 API_PREFIX 配置非空时生效）
  const apiPrefix = configService.get<string>('app.apiPrefix')
  if (apiPrefix?.trim()) app.setGlobalPrefix(apiPrefix)

  // 启用 Helmet 安全中间件
  app.use(helmet())

  // CORS 配置：仅开发/测试环境允许跨域
  const nodeEnv = configService.get<string>('app.nodeEnv')
  if (nodeEnv === 'development' || nodeEnv === 'test') {
    app.enableCors()
  }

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
  )

  // 全局异常过滤器
  app.useGlobalFilters(new HttpExceptionFilter(), new AllExceptionsFilter())

  // 全局序列化拦截器（自动转换 null 为 undefined）
  app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector))

  // Swagger API 文档配置（仅开发/测试环境启用）
  if (nodeEnv === 'development' || nodeEnv === 'test') {
    const config = new DocumentBuilder()
      .setTitle('Backend Template Nest API')
      .setDescription('Backend Template Nest  API 文档')
      .setVersion('1.0')
      .addBearerAuth()
      .build()

    const document = SwaggerModule.createDocument(app, config)
    SwaggerModule.setup('api/docs', app, document)
  }

  // MySQL 连通性验证
  const dbHealthService = app.get(DatabaseHealthService)
  try {
    await dbHealthService.checkConnection()
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('❌ Database connection check failed:', errorMessage)
    process.exit(1)
  }

  const port = configService.get<number>('app.port') || 3000
  await app.listen(port)

  console.log(`✅ Application is running http://localhost:${port}`)
  console.log(`✅ Swagger API 文档地址: http://localhost:${port}/api/docs`)
}
void main()
