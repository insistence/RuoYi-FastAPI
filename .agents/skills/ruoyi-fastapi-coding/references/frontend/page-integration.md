# 前端分层与页面接入

页面、业务 API 和组件归属由目标端决定。初始化、工作区、请求层与状态共享见[前端应用手册](application.md)，各框架的表单写法见[页面实现参考](implement-page.md)。

在目标 `ruoyi-fastapi-frontend/<framework>/{web,mobile}` 工程开发。六个工程共用后端接口，各有自己的构建、路由和状态。这些工程的 Node 版本见仓库 `.nvmrc`，pnpm 版本见目标工程 `package.json` 的 `packageManager`，安装依赖用 `pnpm install --frozen-lockfile`。沿用同目录组件与 TypeScript 的命名、注释和组织方式。

## 前端从页面到请求

| 层 | 该放的代码 |
| --- | --- |
| 页面与组件 | Web 页面在 `src/views/`，移动页面在 `src/pages/`。表单、弹窗和当前列表的加载状态放在使用它的页面，复用的 UI 放在 `src/components/`。菜单注册、移动页面入口和权限显隐按目标端接入。[按目标端登记页面](#按目标端登记页面) |
| 业务 API 与类型 | 页面调用 `src/api/<领域>/` 下的函数，由函数确定 URL、方法、查询参数或请求体。`src/types/api/` 定义与后端 VO 对应的字段，沿用本端 `contracts.ts` 的响应类型。岗位列表读顶层 `rows/total`，详情读 `data`，写入读取操作结果。[岗位 API](../../../../../ruoyi-fastapi-frontend/vue3/web/src/api/system/post.ts) · [岗位类型](../../../../../ruoyi-fastapi-frontend/vue3/web/src/types/api/system/post.types.ts) · [响应类型](../../../../../ruoyi-fastapi-frontend/vue3/web/src/types/api/contracts.ts) |
| 请求与共享状态 | `src/utils/request.ts` 统一处理登录态、请求语言、`X-Timezone` 和响应错误。账号、权限等跨页面状态沿用 `src/store/` 现有实现，Vue2 用 Vuex，Vue3 用 Pinia，React 用 Zustand。[Web 请求封装](../../../../../ruoyi-fastapi-frontend/vue3/web/src/utils/request.ts) · [移动请求封装](../../../../../ruoyi-fastapi-frontend/react/mobile/src/utils/request.ts) |

## 按目标端登记页面

| 目标 | 实现与验证 |
| --- | --- |
| Vue2 / Vue3 Web | 普通菜单由 `getRouters` 返回，菜单的 `component`（如 `system/post/index`）要能解析到目标工程 `src/views/` 下的页面。检查菜单授权、组件路径与按钮的 `v-hasPermi`。验证时从菜单进入并刷新页面。[Vue2 路由解析](../../../../../ruoyi-fastapi-frontend/vue2/web/src/store/modules/permission.ts) · [Vue3 路由解析](../../../../../ruoyi-fastapi-frontend/vue3/web/src/store/modules/permission.ts) |
| React Web | 使用同一后端菜单契约，在本工程 `src/views/` 下提供 TSX 页面，对照路由解析器和同类页面的 `HasPermi`。源码插件的组件键按[插件约定](../global/plugins.md)解析。[React 路由入口](../../../../../ruoyi-fastapi-frontend/react/web/src/router/index.tsx) |
| Vue2 / Vue3 移动端 | 在本工程 `src/pages.json` 登记 uni-app 页面。核对 `src/permission.ts` 的导航拦截，设置标题时沿用 `src/i18n/navigation.ts` 的映射。用目标平台的导航入口验证登录态、返回和标题。[Vue3 页面清单](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/pages.json) · [导航拦截](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/permission.ts) |
| React 移动端 | 在 Taro 的 `src/app.config.ts` 登记页面。受保护页面参考设置页使用 `usePageAuth()` 控制渲染，并通过 `usePageLocale()` 处理页面语言。[页面清单](../../../../../ruoyi-fastapi-frontend/react/mobile/src/app.config.ts) · [设置页](../../../../../ruoyi-fastapi-frontend/react/mobile/src/pages/mine/setting/index.tsx) |

## 附件表单

合同、审批材料等需要引用保护的附件使用目标 Web 工程的 `BusinessFileUpload`。前端表单保留 `{ fileId, name, url }` 对象列表供回显；提交时从对象取出要保留的完整 `fileId` 列表，空列表表示移除全部。公开图片、旧式 URL 附件和简单私有下载各有对应的组件模式，按业务访问方式选择。[文件管理接入指南](../../../../../ruoyi-fastapi-backend/docs/file_management_usage_guide.md)

后端需同步维护[业务附件引用与下载权限](../backend/platform-integration.md#为业务单据接入附件)。
