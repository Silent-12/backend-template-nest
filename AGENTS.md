# 规则加载

- 在新增或修改代码前，先检查项目根目录是否存在 `.agents` 目录；存在时必须读取与任务匹配的 `rules` 和 `skills`。
- 修改前先搜索已有实现、工具和常量；能够复用时不得重复实现。

# 模板通用规则

- 当前模板技术栈为 NestJS、MySQL、Redis、TypeORM 与 TypeScript；调试命令必须兼容 Windows。
- 新增或修改函数、方法、类时，保留既有注释，并使用 `/** */` JSDoc。方法 JSDoc 必须包含 `@description`、`@param` 和 `@returns`。
- 函数保持单一职责；在入口处对非法输入、异常状态和不满足条件提前返回或抛错，避免深层嵌套。
- 新增跨模块常量前，先检索 `src/common/constants`。公共常量使用普通对象字面量和 JSDoc，禁止散落同义常量。
- 详细异常只能写入当前类的 `Logger`；不得用 `console` 输出，也不得向接口响应透传原始错误、堆栈、SQL 或第三方响应细节。
- 所有接口响应必须使用 `ApiResponseDto`，固定包含 `code`、`message`、`data`。列表接口统一返回 `data: { list, pagination: { page, pageSize, total, totalPages } }`。
- TypeScript 类型定义统一放在 `.d.ts` 文件：公共类型放 `src/common/types`，模块类型放 `src/types`。
- 数据库表和 TypeORM 实体禁止使用 `char`，统一使用 `varchar`；语义上非空的字段应同时在业务层和数据库层约束。
- 删除内部实现可直接清理；删除对外接口、DTO 或响应字段属于破坏性变更，必须保留兼容版本或先确认调用方。
- 全局 API 前缀由 `.env` 的 `API_PREFIX` 提供，当前模板默认 `backend`；Controller 必须显式使用 `v1/...`。破坏性接口变更新增 `v2/...`，不得覆盖 `v1`。
- 所有 Controller 必须使用 `@ApiTags` 和 `@ApiOperation`；方法 JSDoc 标题与 `@ApiOperation` 的业务动作保持一致。
- 涉及表结构、字段、索引、约束或初始化数据时，在 `src/database/migrations` 新增可执行 SQL 迁移文件；已有库迁移与新库初始化脚本必须同时更新。
- `src/config/app.config.ts` 新增实际生效的配置项时，同步补充 `.env`、`.env.example` 与非空校验策略。
- 新增或修改源码文件使用 UTF-8 无 BOM；中文注释不得乱码。
- 完成代码修改后必须执行 `npm run lint`；涉及 TypeScript 逻辑时同时执行 `npm run build`，并修复错误。
