# NestJS 项目企业级改造方案

## 🔧 项目基础信息

* **Node.js 版本**: v20.19.6

* **NestJS 版本**: ^11.0.1

* **TypeScript 版本**: ^5.7.3

* **数据库**: MySQL (mysql2 ^3.22.3)

***

## 📋 项目现状分析

### 当前问题清单

#### 🔴 严重问题（P0 - 必须修复）

1. **环境变量管理缺失**

   * 数据库配置硬编码在 `app.module.ts`

   * 敏感信息（用户名、密码）直接暴露

   * 无环境区分配置

2. **安全性问题**

   * 无 CORS 配置

   * 无 Helmet 安全中间件

   * 无请求限流保护

   * 无输入验证机制

3. **生产环境配置风险**

   * `synchronize: true` 会导致生产环境数据丢失风险

   * 无数据库迁移机制

#### 🟡 高优先级问题（P1 - 强烈建议）

1. **日志监控缺失**

   * 无结构化日志

   * 无日志级别管理

   * 无请求日志中间件

2. **异常处理不完善**

   * 无全局异常过滤器

   * 无统一错误响应格式

3. **API 文档缺失**

   * 无 Swagger/OpenAPI 文档

4. **配置管理不规范**

   * 未使用 `@nestjs/config`

   * 配置分散在各处

#### 🟢 中优先级问题（P2 - 建议完善）

1. **部署相关**

   * 无 Docker 配置

   * 无 docker-compose.yml

   * 无 CI/CD 配置

2. **代码质量**

   * TypeScript 配置不够严格

   * 无 commit lint 规范

   * 无 husky pre-commit hooks

***

## 🎯 改造目标

将当前 NestJS 演示项目改造为符合企业级生产环境标准的项目，具备：

* ✅ 完善的配置管理

* ✅ 严格的安全防护

* ✅ 可观测性（日志、监控）

* ✅ 健壮的异常处理

* ✅ 自动化部署能力

* ✅ 完整的 API 文档

***

## 📦 改造实施步骤

### 阶段一：基础配置与安全（P0）

#### 1.1 环境变量管理

**新增文件：**

* `.env.example` - 环境变量模板

* `.env` - 本地开发配置（加入 .gitignore）

* `src/config/*.ts` - 配置模块

**实施内容：**

```bash
# 安装依赖
npm install --save @nestjs/config
npm install --save-dev @types/node
```

**配置项清单：**

```env
# 应用配置
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=root
DB_DATABASE=nestjs_demo
DB_SYNCHRONIZE=false
DB_LOGGING=false

# JWT 配置（预留）
JWT_SECRET=your-secret-key
JWT_EXPIRATION=1d

# Redis 配置
REDIS_ENABLED=true
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# MySQL 配置开关
MYSQL_ENABLED=true
```

**代码变更：**

* 修改 `app.module.ts`，移除硬编码配置

* 创建 `ConfigModule` 和 `DatabaseModule`

* 使用 `ConfigService` 注入配置

***

#### 1.2 安全加固

**安装依赖：**

```bash
npm install --save @nestjs/throttler
npm install --save class-validator class-transformer
npm install --save helmet
```

**实施内容：**

1. **CORS 配置** - 在 `main.ts` 中添加
   - 开发/测试环境：允许跨域
   - 生产环境：禁止跨域（或严格限制域名）
2. **Helmet 中间件** - 设置安全 HTTP 头
3. **请求限流** - 配置 ThrottlerModule
4. **输入验证** - 配置 ValidationPipe

**代码变更：**

* 修改 `main.ts`，添加安全中间件

* 修改 `app.module.ts`，添加限流配置

* 创建全局管道配置

***

#### 1.3 数据库配置优化

**实施内容：**

1. 生产环境禁用 `synchronize`
2. 配置连接池参数
3. 启用 TypeORM 日志（开发环境）
4. 准备迁移配置
5. **添加 MySQL 开关和连通性验证**

**配置项：**
```typescript
{
  type: 'mysql',
  host: config.get('DB_HOST'),
  port: config.get('DB_PORT'),
  username: config.get('DB_USERNAME'),
  password: config.get('DB_PASSWORD'),
  database: config.get('DB_DATABASE'),
  synchronize: config.get('DB_SYNCHRONIZE') === 'true',
  logging: config.get('NODE_ENV') === 'development',
  extra: {
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60000,
  },
}
```

**MySQL 开关与连通性验证：**

1. **环境变量配置**
   ```env
   MYSQL_ENABLED=true  # MySQL 开关
   ```

2. **启动时验证**
   - 在 `main.ts` 或独立的服务中检查 `MYSQL_ENABLED`
   - 如果为 `true`，尝试连接 MySQL
   - 连接失败则抛出错误并终止启动
   - 连接成功则记录日志

3. **实现方式**
   ```typescript
   // src/common/database/database.health.service.ts
   // 检查 MySQL 连接
   // 在应用启动时调用
   ```

***

### 阶段二：可观测性与异常处理（P1）

#### 2.1 结构化日志系统

**安装依赖：**

```bash
npm install --save nest-winston winston winston-daily-rotate-file
npm install --save-dev @types/winston
```

**新增文件：**

* `src/common/logger/logger.module.ts`

* `src/common/logger/logger.service.ts`

* `src/common/logger/logger.config.ts`

* `src/modules/log/log.entity.ts`（日志表实体）

* `src/modules/log/log.service.ts`（日志服务）

**实施内容：**

1. **配置 Winston 日志**
   - 按日切分日志文件
   - 区分错误日志、访问日志
   - 配置日志级别（error/warn/info/debug）

2. **创建日志表（log）**
   ```sql
   CREATE TABLE `log` (
     `id` bigint(20) NOT NULL AUTO_INCREMENT,
     `trace_id` varchar(32) NOT NULL COMMENT '请求追踪 ID（32 位唯一标识）',
     `level` varchar(20) NOT NULL COMMENT '日志级别：error/warn/info/debug',
     `module` varchar(50) DEFAULT NULL COMMENT '模块名称',
     `action` varchar(100) DEFAULT NULL COMMENT '操作动作',
     `method` varchar(10) DEFAULT NULL COMMENT 'HTTP 方法',
     `path` varchar(500) DEFAULT NULL COMMENT '请求路径',
     `status_code` int(11) DEFAULT NULL COMMENT '响应状态码',
     `request_ip` varchar(50) DEFAULT NULL COMMENT '请求 IP',
     `user_agent` varchar(500) DEFAULT NULL COMMENT 'User-Agent',
     `request_params` longtext COMMENT '请求参数（JSON 格式）',
     `response_data` longtext COMMENT '响应数据（JSON 格式）',
     `error_message` longtext COMMENT '错误信息',
     `stack_trace` longtext COMMENT '堆栈跟踪',
     `execute_time` int(11) DEFAULT NULL COMMENT '执行耗时（毫秒）',
     `create_time` int(10) NOT NULL COMMENT '创建时间（10 位时间戳）',
     PRIMARY KEY (`id`),
     KEY `idx_trace_id` (`trace_id`),
     KEY `idx_level` (`level`),
     KEY `idx_create_time` (`create_time`),
     KEY `idx_module` (`module`)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统日志表';
   ```

3. **日志表设计原则**
   - 所有字段使用非 JSON 类型
   - 需要存储 JSON 数据的字段使用 `longtext`
   - 时间字段使用 `int(10)` 存储 10 位时间戳
   - 索引覆盖常用查询字段

4. **日志服务功能**
   - 异步写入日志表（避免阻塞请求）
   - 支持按模块、级别、时间范围查询
   - 定期清理旧日志（可配置保留天数）

**日志目录结构：**

```
logs/
  - error/
    - error.2026-05-21.log
  - access/
    - access.2026-05-21.log
  - combined/
    - combined.2026-05-21.log
```

***

#### 2.2 全局异常过滤器

**新增文件：**

* `src/common/filters/http-exception.filter.ts`

* `src/common/filters/all-exceptions.filter.ts`

**实施内容：**

1. 创建统一错误响应格式
2. 处理 HTTP 异常
3. 处理未知异常
4. 记录异常日志

**错误响应格式：**
```json
{
  "statusCode": 400,
  "timestamp": "2026-05-21T10:00:00.000Z",
  "path": "/api/v1/users",
  "message": "参数验证失败",
  "traceId": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
}
```

**说明：**
- 对外仅返回基础信息，不暴露详细错误原因
- 详细错误信息记录在内部日志中（通过日志服务查看）
- `traceId` 为随机生成的 32 位唯一 ID，用于关联请求和日志

***

#### 2.3 请求日志中间件

**新增文件：**
- `src/common/middleware/logging.middleware.ts`

**实施内容：**

1. **记录请求信息**
   - 请求方法、路径、参数
   - 请求 IP、User-Agent
   - 记录响应状态码、耗时

2. **纯记录原则**
   - 仅负责记录日志，不对原有数据进行任何处理
   - 不修改请求/响应内容
   - 不影响原有业务流程

3. **异步写入**
   - 使用异步方式写入日志，避免阻塞请求
   - 日志写入失败不影响主流程

***

### 阶段三：API 文档与验证（P1）

#### 3.1 Swagger 文档

**安装依赖：**

```bash
npm install --save @nestjs/swagger
```

**实施内容：**

1. 配置 Swagger 模块
2. 添加装饰器到 Controller
3. 添加 DTO 类并标注验证规则
4. 配置 Swagger UI 路径

**访问地址：**

* 开发环境：`http://localhost:3000/api/docs`

* 生产环境：需配置访问权限

***

#### 3.2 DTO 与验证

**新增文件：**

* `src/common/dtos/pagination.dto.ts`

* `src/common/dtos/response.dto.ts`

**实施内容：**

1. 创建基础分页 DTO
2. 创建统一响应 DTO
3. 配置全局验证管道

***

### 阶段四：部署与 CI/CD（P2）

#### 4.1 Redis 配置与连通性验证

**新增文件：**
- `src/common/redis/redis.module.ts`
- `src/common/redis/redis.service.ts`
- `src/common/redis/redis.health.service.ts`

**实施内容：**

1. **安装依赖**
   ```bash
   npm install --save @nestjs/cache-manager cache-manager cache-manager-redis-yet
   ```

2. **环境变量配置**
   ```env
   REDIS_ENABLED=true
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=
   REDIS_DB=0
   ```

3. **Redis 开关与连通性验证**
   - 检查 `REDIS_ENABLED` 环境变量
   - 如果为 `true`，尝试连接 Redis
   - 连接失败则抛出错误并终止启动
   - 连接成功则记录日志

4. **Redis 服务封装**
   - 提供常用的缓存操作方法
   - 支持设置过期时间
   - 支持批量操作

---

#### 4.2 Docker 化

**新增文件：**
- `Dockerfile`
- `.dockerignore`
- `docker-compose.yml`
- `docker-compose.dev.yml`
- `docker-compose.prod.yml`

**实施内容：**

1. 多阶段构建优化镜像大小
2. 配置开发环境（热重载）
3. 配置生产环境（静态资源）
4. 配置 MySQL 服务
5. 配置 Redis 服务（可选）

***

#### 4.3 CI/CD 配置

**说明：** 本项目使用 Jenkins 进行 CI/CD，无需在项目中添加 CI 配置文件

**实施内容：**

1. 提供 Jenkins 配置说明文档
2. 提供标准的构建、测试、部署命令
3. 配合 Jenkins 流水线配置

---

#### 4.4 健康检查

**新增文件：**

* `src/health/health.controller.ts`

* `src/health/health.module.ts`

**实施内容：**

1. 添加 `/health` 端点
2. 检查数据库连接
3. 检查内存使用
4. 返回服务状态

***

### 阶段五：代码质量提升（P2）

#### 5.1 TypeScript 配置优化

**修改文件：**

* `tsconfig.json`

**调整项：**

```json
{
  "compilerOptions": {
    "strictNullChecks": true,
    "noImplicitAny": true,  // 改为 true
    "strictBindCallApply": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

***

#### 5.2 字段命名转换（下划线转驼峰）

**说明：** 数据库字段使用下划线命名（`user_name`），API 返回使用驼峰命名（`userName`）

**方案选择：**

**方案 A：数据库层转换（已确认使用）**
- 使用 TypeORM 的 `namingStrategy` 功能
- 在查询时自动完成字段名转换
- 性能最优，代码侵入性最小
- **已确认：使用此方案**

**方案 B：应用层转换（备选）**
- 使用拦截器和管道进行转换
- 灵活控制转换逻辑
- 适用于复杂业务场景

**实施内容：**

1. **方案 A：TypeORM NamingStrategy**
   ```typescript
   // src/config/database-naming-strategy.ts
   // 继承 DefaultNamingStrategy
   // 重写 columnName 方法，自动将 camelCase 转为 snake_case
   ```

   **配置方式：**
   ```typescript
   TypeOrmModule.forRoot({
     // ...其他配置
     namingStrategy: new SnakeNamingStrategy(),
   })
   ```

   **实体类定义：**
   ```typescript
   @Entity('user')
   export class User {
     @Column()
     userName: string;  // 自动映射到 user_name 字段
   }
   ```

2. **方案 B：应用层转换（如数据库层不可行）**
   - 创建命名转换工具函数 `src/common/utils/naming.ts`
   - 创建响应转换拦截器 `src/common/interceptors/transform.interceptor.ts`
   - 创建请求转换管道 `src/common/pipes/transform.pipe.ts`

**决策依据：**
- **已确认使用方案 A（数据库层转换）**
- 优势：
  - 性能更好（无需额外处理）
  - 代码更简洁（实体类使用驼峰，自动映射）
  - 维护成本更低

**转换示例：**

```typescript
// 数据库 -> 前端
{ user_name: '张三', created_at: '2026-05-21' }
// 转换为
{ userName: '张三', createdAt: '2026-05-21' }

// 前端 -> 数据库
{ userName: '张三', age: 25 }
// 转换为
{ user_name: '张三', age: 25 }
```

***

#### 5.3 移除测试相关配置

**说明：** 项目不需要自动化测试，移除 test 目录及相关配置

**删除文件/目录：**
- `test/` 目录
- `src/**/*.spec.ts` 文件

**修改文件：**
- `package.json` - 移除 test 相关脚本和依赖
- `tsconfig.json` - 移除 test 相关配置
- `eslint.config.mjs` - 移除 test 相关 globals

**移除的依赖：**
```json
{
  "devDependencies": {
    "@types/jest": "^30.0.0",  // 移除
    "@types/supertest": "^7.0.0",  // 移除
    "jest": "^30.0.0",  // 移除
    "supertest": "^7.0.0",  // 移除
    "ts-jest": "^29.2.5"  // 移除
  }
}
```

---

#### 5.4 ESLint 与 Prettier 规范化

**说明：** 基于 Node 20.19.6 和项目现有配置，实现符合主流的 ESLint 校验和 Prettier 格式化

**修改文件：**
- `eslint.config.mjs`
- `.prettierrc`
- `package.json`

**实施内容：**

1. **ESLint 配置优化**
   - 使用 `typescript-eslint` 最新配置
   - 添加 NestJS 专用规则
   - 配置 Node.js 环境规则
   - 统一代码风格要求

2. **Prettier 配置优化**
   - 统一缩进（2 空格）
   - 单引号
   - 行尾逗号
   - 行宽限制（100 字符）
   - 适配 Windows 换行符

3. **package.json 脚本优化**
   - 移除 test 相关脚本
   - 优化 lint 和 format 命令

---

#### 5.5 执行规范

**说明：** 所有代码变更严格遵循 `karpathy-guidelines` 规范

**实施原则：**

1. **Think Before Coding**
   - 实施前明确假设
   - 存在多种解释时主动确认
   - 有疑惑时及时提问

2. **Simplicity First**
   - 最少代码解决问题
   - 不添加未请求的功能
   - 不为单一使用场景创建抽象

3. **Surgical Changes**
   - 只修改必要的代码
   - 不"优化"相邻代码
   - 保持现有代码风格

4. **Goal-Driven Execution**
   - 定义可验证的成功标准
   - 每个步骤都有验证方式

***

## 📁 项目结构规划

```
nestjs-demo/
├── src/
│   ├── common/                    # 公共模块
│   │   ├── decorators/            # 自定义装饰器
│   │   ├── dtos/                  # 基础 DTO
│   │   ├── filters/               # 异常过滤器
│   │   ├── guards/                # 守卫
│   │   ├── interceptors/          # 拦截器
│   │   ├── middleware/            # 中间件
│   │   ├── pipes/                 # 管道
│   │   └── logger/                # 日志模块
│   ├── config/                    # 配置模块
│   │   ├── database.config.ts
│   │   └── app.config.ts
│   ├── modules/                   # 业务模块
│   │   └── user/
│   │       ├── user.controller.ts
│   │       ├── user.service.ts
│   │       ├── user.entity.ts
│   │       ├── user.module.ts
│   │       └── dto/
│   ├── health/                    # 健康检查
│   ├── app.module.ts
│   └── main.ts
├── test/                          # 测试文件
├── logs/                          # 日志目录（.gitignore）
├── .env                           # 环境变量（.gitignore）
├── .env.example                   # 环境变量模板
├── Dockerfile
├── docker-compose.yml
├── .github/workflows/ci.yml
├── .husky/
├── .commitlintrc.json
├── .eslintignore
├── .gitignore
└── README.md
```

***

## 📋 依赖清单

**注意：** 移除测试相关依赖后，最终保留的依赖清单如下

### 生产环境依赖

```json
{
  "dependencies": {
    "@nestjs/common": "^11.0.1",
    "@nestjs/core": "^11.0.1",
    "@nestjs/platform-express": "^11.0.1",
    "@nestjs/config": "^4.0.0",        // 新增
    "@nestjs/typeorm": "^11.0.1",
    "@nestjs/swagger": "^11.0.0",      // 新增
    "@nestjs/throttler": "^6.0.0",     // 新增
    "typeorm": "^1.0.0",
    "mysql2": "^3.22.3",
    "class-validator": "^0.14.0",      // 新增
    "class-transformer": "^0.5.1",     // 新增
    "helmet": "^8.0.0",                // 新增
    "winston": "^3.11.0",              // 新增
    "nest-winston": "^1.9.0",          // 新增
    "winston-daily-rotate-file": "^5.0.0", // 新增
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1"
  }
}
```

### 开发环境依赖

```json
{
  "devDependencies": {
    "@eslint/eslintrc": "^3.2.0",
    "@eslint/js": "^9.18.0",
    "@nestjs/cli": "^11.0.0",
    "@nestjs/schematics": "^11.0.0",
    "@types/node": "^24.0.0",
    "@types/express": "^5.0.0",
    "typescript": "^5.7.3",
    "eslint": "^9.18.0",
    "prettier": "^3.4.2",
    "eslint-config-prettier": "^10.0.1",
    "eslint-plugin-prettier": "^5.2.2",
    "globals": "^17.0.0",
    "typescript-eslint": "^8.20.0",
    "source-map-support": "^0.5.21",
    "ts-node": "^10.9.2",
    "tsconfig-paths": "^4.2.0",
    "ts-loader": "^9.5.2"
  }
}
```

**移除的测试依赖：**

* `@types/jest`

* `@types/supertest`

* `jest`

* `supertest`

* `ts-jest`

* `@nestjs/testing`（仅开发环境需要，生产环境可选保留）

***

## 🚀 实施计划

### 第一周：基础改造

* [ ] 环境变量管理

* [ ] 安全加固（CORS、Helmet、限流）

* [ ] 数据库配置优化

* [ ] 全局异常处理

### 第二周：可观测性

* [ ] 结构化日志系统

* [ ] 请求日志中间件

* [ ] Swagger API 文档

* [ ] DTO 与验证

### 第三周：部署与质量
- [ ] Redis 配置与连通性验证
- [ ] MySQL 开关与连通性验证
- [ ] Docker 化
- [ ] CI/CD 配置（Jenkins）
- [ ] 健康检查端点
- [ ] TypeScript 配置优化
- [ ] ESLint 与 Prettier 规范化
- [ ] 字段命名转换（数据库层方案 A）
- [ ] 移除测试相关配置
- [ ] karpathy-guidelines 规范执行

***

## ✅ 验收标准

### 功能验收

* [ ] 应用可正常启动（开发/生产环境）

* [ ] API 接口可正常访问

* [ ] Swagger 文档可访问

* [ ] 健康检查端点返回正常

### 安全验收
- [ ] CORS 配置正确（生产环境禁止跨域）
- [ ] 请求限生效
- [ ] 输入验证生效
- [ ] 敏感配置已移至环境变量
- [ ] MySQL 开关功能正常
- [ ] Redis 开关功能正常
- [ ] 连通性验证正常工作

### 质量验收

* [ ] ESLint 无错误

* [ ] TypeScript 编译无错误

* [ ] Prettier 格式化检查通过

* [ ] 字段命名转换正常工作

### 部署验收

* [ ] Docker 镜像可构建

* [ ] docker-compose 可启动

* [ ] CI 流水线可执行

### 代码规范验收

* [ ] 数据库字段使用下划线命名

* [ ] API 响应使用驼峰命名

* [ ] 代码风格统一

* [ ] 注释规范完整

***

## 📝 注意事项

1. **数据迁移**：生产环境严禁使用 `synchronize: true`，必须使用迁移
2. **密钥管理**：JWT\_SECRET 等密钥需使用安全的密钥管理服务
3. **日志轮转**：生产环境需配置日志轮转，避免磁盘占满
4. **监控告警**：建议接入 APM 监控（如 Sentry、New Relic）
5. **备份策略**：数据库需配置定期备份
6. **字段命名**：
   - 数据库表名、字段名统一使用下划线命名（snake_case）
   - API 请求/响应统一使用驼峰命名（camelCase）
   - 优先使用 TypeORM NamingStrategy 在数据库层转换
7. **测试策略**：本项目不强制要求自动化测试，但建议保留手动测试流程
8. **代码规范**：
   - 遵循 ESLint + Prettier 统一配置
   - 所有函数必须编写 JSDoc 注释
   - 代码风格保持一致
9. **日志规范**：
   - 日志表禁止使用 JSON 类型字段
   - 需要存储 JSON 数据时使用 longtext
   - 时间字段使用 int(10) 存储 10 位时间戳
10. **安全策略**：
    - 生产环境禁止跨域访问
    - 错误信息不对外暴露详情
    - 内部日志记录完整错误信息

***

## 🔗 参考资料

* [NestJS 官方文档](https://docs.nestjs.com/)

* [NestJS 最佳实践](https://docs.nestjs.com/recipes/recipes-intro)

* [TypeORM 最佳实践](https://typeorm.io/best-practices)

* [12-Factor App](https://12factor.net/zh_cn/)

***

**文档版本：** v4.0  
**创建时间：** 2026-05-21  
**最后更新：** 2026-05-21  
**更新记录：**
- v4.0: 新增 traceId 字段、确认使用数据库层命名转换方案、添加 karpathy-guidelines 执行规范
- v3.0: 补充 CORS 环境区分、日志表设计、Redis/MySQL 开关验证、异常过滤器简化、移除 CI/CD 配置、字段命名转换方案优化
- v2.0: 补充 Node 20 环境适配、ESLint/Prettier 规范、字段命名转换、移除测试配置
- v1.0: 初始版本

