# AI 管理前端插件

AI 管理前端插件提供 Vue 2 版模型管理页面和 AI 对话页面。本工程位于 `ruoyi-fastapi-frontend/vue2/web`，与 Vue3 Web 共用后端 `ruoyi-fastapi-backend/plugins/ai/plugin.yaml`，由此清单统一声明菜单、组件路径和 npm 依赖。

## 页面

菜单与组件路径对应关系：

```text
模型管理：plugin/ai/model/index -> plugins/ai/views/model/index.vue
AI 对话：plugin/ai/chat/index  -> plugins/ai/views/chat/index.vue
```

功能入口：

- 「AI 管理 / 模型管理」：维护供应商、模型编码、模型名称、API Key、Base URL、温度、最大 Token、推理能力、图片能力和状态。
- 「AI 管理 / AI 对话」：选择已启用模型进行会话，支持会话历史、全局参数配置、系统提示词、历史上下文、图片输入和流式输出。

## 目录说明

```text
plugins/ai/
  api/
    model.ts
    chat.ts
    types.ts
  views/
    model/index.vue
    chat/index.vue
  README.md
```

- `api/model.ts`：模型管理接口封装。
- `api/chat.ts`：AI 对话、会话历史和用户配置接口封装。
- `views/model/index.vue`：模型管理页面。
- `views/chat/index.vue`：AI 对话页面。

## 权限

页面和按钮权限由后端插件清单写入系统菜单：

- `ai:model:list`：进入模型管理页面。
- `ai:model:add`：新增模型。
- `ai:model:edit`：修改模型。
- `ai:model:remove`：删除模型。
- `ai:model:query`：查询模型。
- `ai:chat:list`：进入 AI 对话页面。

前端页面继续使用系统原有的 `v-hasPermi` 指令控制按钮可见性。

## 依赖

前端依赖按框架完整声明在共用后端 `plugin.yaml` 的 `dependencies.frontend.<framework>.npm/npmDev` 中，本工程使用 `vue2` 分类，包括 Markdown 渲染、代码高亮、图表和 Monaco 编辑器相关包。检查与安装只读取当前框架分类，不跨分类合并；未声明该分类时没有 npm 依赖，旧顶层 `dependencies.npm/npmDev` 会被清单校验拒绝。从后端执行依赖检查或安装时，先设置 `RUOYI_PLUGIN_FRONTEND_FRAMEWORK=vue2`，或将 `RUOYI_PLUGIN_FRONTEND_ROOT` 指向本 Web 工程。

涉及的主要依赖：

- `markstream-vue2@2.0.19`
- `stream-diffs`
- `shiki`
- `mermaid`
- `katex`
- `@antv/infographic`
- `@terrastruct/d2`

Markstream 2.x 统一使用 `stream-diffs` 渲染增强代码块，正文和思考过程均通过 `:final="!loading"` 同步流式结束状态。全局注册 `MarkdownRender`，不再设置旧的 `code-renderer="shiki"` 或覆盖 `MarkdownCodeBlockNode`。公式样式继续使用 KaTeX。升级说明见 [Markstream 2.0 迁移指南](https://markstream.simonhe.me/guide/migration-2-0)。

开发模式保留 ESM 和动态 `import()`，由 webpack 5 完成打包；不要重新开启 `VUE_CLI_BABEL_TRANSPILE_MODULES` 或 `dynamic-import-node`，否则 ESM 依赖可能在浏览器中报 `require is not defined`。`stream-diffs` 使用不依赖 Vue 的核心入口，不使用其 Vue 3 专用入口。

## 开发约定

- 插件页面必须放在 `plugins/ai/views` 下，组件路径使用 `plugin/ai/...`。
- 插件接口封装放在 `plugins/ai/api` 下，保持与页面同目录管理。
- 新增页面时，需要同步更新后端 `plugins/ai/plugin.yaml` 的 `frontend.menus`。
- 新增按钮权限时，需要同步更新后端 `permissions`，并在页面中使用 `v-hasPermi`。
- 不要在前端源码中硬编码 API Key 或模型密钥；模型凭证由后端模型管理页面维护。

## 验证

修改插件路径解析或页面后，建议执行插件测试和项目构建验证：

```bash
# 从仓库根目录进入本工程
cd ruoyi-fastapi-frontend/vue2/web
pnpm run test:plugin
pnpm run build:prod
```

若只修改文档，不需要执行前端构建。

## 国际化

本插件通过 `i18n.ts` 导出的 `t` / `useI18n` 读取独立 i18next 实例。
`locale-meta.json` 声明本插件的语言集合、默认语言和回退链，词库位于 `locales/`。
宿主切换语言时插件重新匹配；宿主新增语言不要求本插件同步新增，网络请求仍使用宿主语言。

应用的 `pnpm run i18n:check` 会发现本插件的 `x18n.config.mjs`，按插件声明的语言检查词库。
也可以在应用目录运行 `pnpm exec x18n --root plugins/ai check` 单独检查插件。
新增插件语言时同步更新本插件元数据、词库和 `i18n.ts` 中的导入。
会话内卸载时调用 `removePluginLocales()`，重新启用时调用 `registerPluginLocales()`；两者不修改宿主或其他插件资源。
