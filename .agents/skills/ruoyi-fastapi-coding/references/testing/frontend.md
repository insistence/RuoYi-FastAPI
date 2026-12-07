# 前端检查与测试

## 工程内的静态检查与 Vitest

从受影响的 `ruoyi-fastapi-frontend/<framework>/{web,mobile}` 工程运行命令。测试放在本工程 `tests/`，复用相邻用例、Vitest 配置和测试工具，并对齐组件、类型和注释风格。环境和依赖见[前端分层与页面接入](../frontend/page-integration.md)。

依次按改动选择 `pnpm run format:check`（Prettier）、`pnpm run lint`（ESLint）、`pnpm run typecheck` 和 `pnpm run typecheck:tests`。运行受影响的 Vitest 用例，全量使用 `pnpm run test:vitest`。[前端 CI](../../../../../.github/workflows/ci-frontend.yml)

## 国际化检查

在受影响的工程运行 `pnpm run i18n:check` 和 `pnpm run test:i18n`。从同一页面切换中英文，检查新标签、插值和数量提示。涉及移动导航时一并核对标题与 Tab。词库注册方式见[前端国际化](../frontend/i18n.md)。[Vue3 Web 国际化测试](../../../../../ruoyi-fastapi-frontend/vue3/web/tests/i18n)

## 目标平台构建

Web 生产与 Docker 构建在对应 Web 工程运行 `pnpm run build:prod`、`pnpm run build:docker`。移动端按交付目标选择 H5、小程序或原生检查；例如 Vue 移动端用 `pnpm run build:h5`，React/Taro 的 H5 构建及入口检查用 `pnpm check:platforms h5`。[前端 CI](../../../../../.github/workflows/ci-frontend.yml)
