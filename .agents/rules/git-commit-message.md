---
alwaysApply: true
scene: git_message
---

# Git Commit 提交规范

提交格式：`<type>(<scope>): <subject>`。

- `type` 使用 Conventional Commits：`feat`、`fix`、`refactor`、`perf`、`docs`、`style`、`test`、`build`、`ci`、`chore`、`revert`、`security`。
- `scope` 使用受影响模块或技术域，例如 `api`、`database`、`redis`、`config`。
- `subject` 使用中文，简洁明确，不以句号结尾；一条提交只表达一个核心改动。
- 禁止使用 `update`、`test`、`修改`、`最终版`、`修复bug` 等无意义提交说明。
- 推荐分支命名：`feature/*`、`fix/*`、`hotfix/*`、`release/*`。
