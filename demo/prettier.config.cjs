/**
 * @description 通用 Prettier 配置（参考 Prettier 官方文档推荐项）。
 * @see https://prettier.io/docs/configuration
 * @see https://prettier.io/docs/options
 * @type {import('prettier').Config}
 */
module.exports = {
  // 语句末尾添加分号（官方默认 true）。
  semi: true,
  // 字符串使用单引号（官方提供的常用选项）。
  singleQuote: true,
  // 多行结构尽可能添加尾随逗号（官方支持：none | es5 | all）。
  trailingComma: 'all',
  // 常见团队配置：控制换行目标宽度。
  printWidth: 160,
  // 使用 2 空格缩进（官方默认 2）。
  tabWidth: 2,
  // 对象大括号内保留空格，可读性更好（官方默认 true）。
  bracketSpacing: true,
  // 箭头函数参数始终保留括号（通用可读性策略）。
  arrowParens: 'always',
};
