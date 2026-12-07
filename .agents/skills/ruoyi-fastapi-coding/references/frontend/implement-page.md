# 实现管理列表与移动编辑页

## 从接口确定页面需要的字段

使用生成器时，先合并所选 Web 框架的生成产物，再沿同一业务接口补充交互。由 Agent 直接实现时，参照目标框架的同类页面编写。下面以仓库现有的岗位管理为例。维护其他模块时，从它的 controller 核对方法、响应模型和权限，再在目标前端编写业务 API。表单绑定后端 VO 对外的字段名，例如 `postName`；状态用字典值 `'0'` 或 `'1'`，排序值 `postSort` 按数值提交。[岗位接口](../../../../../ruoyi-fastapi-backend/module_admin/controller/post_controller.py) · [前端岗位类型](../../../../../ruoyi-fastapi-frontend/vue3/web/src/types/api/system/post.types.ts)

| 页面动作 | 岗位接口 | 调用方取值与处理 |
| --- | --- | --- |
| 搜索和翻页 | `GET /system/post/list` | `listPost` 把筛选、`pageNum`、`pageSize` 作为 `params`。用 `PageResponse<Post>` 的顶层 `rows` 和 `total` 更新表格与分页器。 |
| 打开编辑 | `GET /system/post/{postId}` | 点击行取该行 ID，通过工具栏打开时取唯一选中 ID。调用 `getPost`，用 `DataResponse<Post>.data` 回填完整表单。 |
| 保存 | `POST /system/post`、`PUT /system/post` | 两者用 `data` 发 JSON。新增由后端分配 ID，更新带回原 `postId`。成功响应按 `ApiResponse` 处理，刷新列表取得数据库保存结果。 |
| 单条或批量删除 | `DELETE /system/post/{postIds}` | 已确认删除后交给 `delPost`。该 API 接受 `IdBatch`，按岗位接口的逗号分隔路径传递多个 ID。 |
| 导出当前条件 | `POST /system/post/export` | 复用本端 `download` 助手传筛选条件和文件名。controller 通过 `Form()` 接参并返回文件流。 |

新增 API 可对照以下类型和封装。若相邻接口使用 `RowsResponse` 或 `FlatResponse`，以对应后端响应结构为准。[API 封装](../../../../../ruoyi-fastapi-frontend/vue3/web/src/api/system/post.ts) · [响应类型](../../../../../ruoyi-fastapi-frontend/vue3/web/src/types/api/contracts.ts)

## 在目标 Web 框架搭起页面

| 目标 | 复用现有页面的连接方式 |
| --- | --- |
| Vue2 Web | 参考 `defineComponent` 的 `data`、`created`、`methods`。查询区、工具栏和对话框放进 `management-list` 相应插槽。分页以 `:page.sync`、`:limit.sync` 绑定查询状态，监听 `pagination` 加载。编辑通过 Element UI 的 `ElForm.validate` 校验，字典可用组件的 `dicts` 登记。[Vue2 岗位页](../../../../../ruoyi-fastapi-frontend/vue2/web/src/views/system/post/index.vue) |
| Vue3 Web | 参考 `<script setup lang="ts">`、`ref`、`reactive` 管理查询对象和编辑表单。分页组件绑定 `v-model:page` 和 `v-model:limit`，`useTemplateRef<FormInstance>` 取得表单，`useLocaleForm` 处理语言切换后的校验消息。`useDict` 提供状态选项。[Vue3 岗位页](../../../../../ruoyi-fastapi-frontend/vue3/web/src/views/system/post/index.vue) |
| React Web | 用 `ManagementList` 的 `filters`、`actions` 与子内容组合页面。查询和编辑各用一个 `Form.useForm`；已提交的查询条件放在 `queryParams` 状态，`useCallback` 和 `useEffect` 驱动读取。表格配置稳定的 `rowKey`，由项目 `Pagination` 负责翻页。保存通过 `validateFields` 取得值，`confirmLoading` 绑定保存状态。[React 岗位页](../../../../../ruoyi-fastapi-frontend/react/web/src/views/system/post/index.tsx) |

1. **先跑通列表。** 配置筛选字段、列、分页和状态选项。提交新条件或重置时把页码恢复为 1；单独翻页时保留条件。列表加载结束后解除加载状态；失败时仍能重试。在 React 中，查询事件只需更新状态，由已绑定的 effect 发请求。
2. **分开新增与编辑。** 打开新增先重置表单、校验、ID 和默认值。编辑读取详情成功后再显示表单。保存前校验必填项和类型；成功后关闭并执行当前查询，失败时保留输入。测试“编辑 A → 取消 → 新增”能发现新表单误带 ID、走入更新接口的问题。
3. **接入权限和选择。** 工具栏与行内操作使用接口对应的新增、修改、删除和导出权限。Vue 用 `v-hasPermi`，React 用 `HasPermi`。修改限选一行，批量删除至少选一行。刷新后核对选中项属于当前结果，防止对上一页的数据执行操作。
4. **从菜单进入。** 以角色实际取得的菜单树为准。岗位菜单的组件键为 `system/post/index`；沿目标端的路由加载器核对它能找到实际页面。页面标题、字典标签和按钮文案的更新方式见[前端国际化](i18n.md)。[路由与页面登记](page-integration.md#按目标端登记页面)

## 增加移动端查看页或编辑页

以个人资料编辑为例，先在目标移动工程确定“从哪个页面进入、加载什么详情、保存后返回哪里”。Web 生成产物提供业务字段和接口契约，移动端的页面登记、表单与返回刷新由目标工程实现。

1. **登记入口。** Vue2/Vue3 在 `src/pages.json` 添加实际页面路径，在上一页接入导航；React 在 `src/app.config.ts` 的 `pages` 中登记，在页面旁沿用 `*.config.ts` 配置。新路径的运行时标题加入本端 `src/i18n/navigation.ts`。访问控制沿用 Vue 端导航拦截或 React 的 `usePageAuth()`；React 的受保护页面在未获准时跳过渲染。[React 页面登记](../../../../../ruoyi-fastapi-frontend/react/mobile/src/app.config.ts) · [页面配置示例](../../../../../ruoyi-fastapi-frontend/react/mobile/src/pages/mine/info/edit.config.ts) · [Vue 移动端导航标题](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/i18n/navigation.ts)
2. **回填可编辑字段。** Vue2 在 `onLoad` 中调用 API，Vue3 在组合式 `onLoad` 回调中加载。资料页从 `response.data` 提取昵称、手机号、邮箱和性别，把可空文本映射为输入框的初值；提交时只携带可编辑的字段。React/Taro 参考 `useLoad` 与 `ready` 状态，在读取完成后开放提交，失败时提供重新加载。[Vue2 表单](../../../../../ruoyi-fastapi-frontend/vue2/mobile/src/pages/mine/info/edit.vue) · [Vue3 表单](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/pages/mine/info/edit.vue) · [React 表单](../../../../../ruoyi-fastapi-frontend/react/mobile/src/pages/mine/info/edit.tsx)
3. **保存和返回。** 校验失败时保持页面可编辑，成功后按原页面栈返回。React 资料页用 `lock.current` 阻止同一提交重复进入，用 `busy` 控制按钮，保存后调用用户 store 的 `getInfo()` 刷新共享资料。若上一页需要显示最新业务值，按其显示生命周期重新取数；React 资料详情页可参考 `useDidShow(load)`。[React 资料详情](../../../../../ruoyi-fastapi-frontend/react/mobile/src/pages/mine/info/index.tsx)

## 从界面现象定位到实现

| 现象 | 第一处检查 |
| --- | --- |
| 有菜单却打不开页面 | 对照角色菜单的 `component` 与页面目录、文件名及大小写。若是源码插件页面，再核对插件组件键和宿主框架。[页面登记](page-integration.md#按目标端登记页面) |
| 网络请求成功，列表或详情仍为空 | 对照业务 API 的泛型与响应 JSON，分页读顶层 `rows/total`，岗位详情读 `data`。搜索后仍空时检查是否遗留了旧页码。 |
| 入口或按钮可见，写操作被拒绝 | 对照按钮权限、角色获授权限、controller 的操作权限和业务数据范围。[后端业务接入](../backend/platform-integration.md#从请求权限追到实际数据) |
| 桌面端可用，移动端新增页面找不到或返回后仍是旧值 | 核对目标平台页面清单、导航目的路径、返回页的取数时机，再按实际目标平台构建。[前端检查与测试](../testing/frontend.md) |

验收 Web 表单可沿现有岗位 E2E 操作：创建带唯一标识的记录，按条件搜索，通过详情 API 核对已保存的值，再编辑、重置筛选、删除。移动端则从实际入口验证首次加载、校验失败、成功返回和切换语言后的标题。[岗位端到端用例](../../../../../ruoyi-fastapi-test/system/test_post_management.py)
