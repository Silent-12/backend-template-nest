import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import redisConfig from './config/redis.config';
import { SnakeNamingStrategy } from './config/database-naming-strategy';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseHealthService } from './common/database/database.health.service';
import { LoggingMiddleware } from './common/middleware/logging.middleware';
import { RedisService } from './common/redis/redis.service';
import { HealthController } from './health/health.controller';

/**
 * 应用根模块
 * 负责配置和导入全局模块，注册控制器和服务提供者
 */
@Module({
  imports: [
    /**
     * 配置模块
     * 加载环境变量和配置文件，提供全局配置服务
     */
    ConfigModule.forRoot({
      isGlobal: true, // 设置为全局模块，其他模块无需再次导入
      envFilePath: ['.env', '.env.local'], // 环境变量文件路径，按优先级加载
      load: [appConfig, databaseConfig, redisConfig], // 加载自定义配置对象
      cache: true, // 启用配置缓存，提升性能
    }),
    /**
     * 限流模块
     * 防止 API 被滥用，限制请求频率
     */
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => [
        {
          ttl: 60000, // 时间窗口：60 秒
          limit: 60, // 每个 IP 在时间窗口内最多请求 60 次
        },
      ],
      inject: [ConfigService],
    }),
    /**
     * TypeORM 数据库模块
     * 配置 MySQL 数据库连接和选项
     */
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const dbConfig = configService.get('database') as {
          host: string;
          port: number;
          username: string;
          password: string;
          database: string;
          synchronize: boolean;
          logging: boolean;
          extra: {
            connectionLimit: number;
            maxIdle: number;
            idleTimeout: number;
          };
        };
        return {
          type: 'mysql', // 数据库类型
          host: dbConfig.host, // 数据库主机地址
          port: dbConfig.port, // 数据库端口
          username: dbConfig.username, // 数据库用户名
          password: dbConfig.password, // 数据库密码
          database: dbConfig.database, // 数据库名称
          synchronize: dbConfig.synchronize, // 是否自动同步实体与数据库表结构
          logging: dbConfig.logging, // 是否启用 SQL 日志
          extra: dbConfig.extra, // 连接池额外配置
          namingStrategy: new SnakeNamingStrategy(), // 使用蛇形命名策略
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AppController, HealthController], // 注册应用控制器
  providers: [AppService, DatabaseHealthService, RedisService], // 注册服务提供者
})
export class AppModule implements NestModule {
  /**
   * 配置中间件
   * @param consumer 中间件消费者，用于注册和配置中间件
   */
  configure(consumer: MiddlewareConsumer): void {
    // 为所有路由应用日志中间件
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}
