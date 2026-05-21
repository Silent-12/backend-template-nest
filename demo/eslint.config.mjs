import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

/**
 * @description 创建工作区共享 ESLint 配置（基于 ESLint Flat Config + typescript-eslint 官方推荐）。
 * @param {{ packageDir: string; extraConfigs?: import('eslint').Linter.Config[] }} options 配置参数。
 * @return {import('eslint').Linter.Config[]} 返回可复用的 ESLint 配置数组。
 */
export function createBaseConfig (options) {
  const { packageDir, extraConfigs = [] } = options;

  return [
    {
      ignores: [
        '**/dist/**',
        '**/node_modules/**',
        '**/.trae/**',
        '**/*.d.ts.map',
        '**/*.js.map',
      ],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      files: [`${packageDir}/**/*.{ts,tsx,vue,mts,cts}`],
      languageOptions: {
        parserOptions: {
          ecmaVersion: 'latest',
          sourceType: 'module',
        },
      },
      rules: {
        // 来自 typescript-eslint 官方规则：禁止显式 any。
        '@typescript-eslint/no-explicit-any': 'error',
      },
    },
    // 来自 eslint-config-prettier：关闭与 Prettier 冲突的格式化规则。
    eslintConfigPrettier,
    ...extraConfigs,
  ];
}

export default [
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/.trae/**',
      '**/*.d.ts.map',
      '**/*.js.map',
    ],
  },
];
