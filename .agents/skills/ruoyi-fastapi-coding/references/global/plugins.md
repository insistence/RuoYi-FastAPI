# RuoYi-FastAPI 插件开发

维护现有插件时，先读该插件的 `plugin.yaml`、README 和测试，沿用已有清单版本与入口。以下命令在 `ruoyi-fastapi-backend` 中使用项目的 Python 环境运行。

## 清单、生命周期与运行时

`plugin.yaml` 描述插件身份、兼容范围、后端入口、可选前端、菜单权限、依赖与迁移。后端安装与启用状态由宿主管理；同一插件提供多个 Web 框架的源码页面时，各宿主分别安装前端依赖并构建，共用一份后端清单。

| 维度 | 项目约定 | 改动会影响什么 |
| --- | --- | --- |
| 后端集成 | v1 在启动时扫描已启用插件的控制器；v2 由显式入口返回 `PluginDefinition`，按清单集成 router 或 ASGI 子应用。ASGI 网关提供插件上下文，端点自行声明动作权限。 | 改模块路径、入口函数或清单版本时，核对发现结果、依赖顺序和实际 worker 挂载的路由。 |
| 前端交付 | 源码页面通过 `plugin/<id>/…` 组件键进入选定 Web 宿主；独立 bundle 由宿主 `PluginFrame` 承载，页面通过桥接 SDK 调用插件能力。 | 改源码页面需要构建目标 Web 宿主；改独立页面需要重新生成插件的静态资源与交付目录。 |
| 状态与启用 | 生命周期状态包括 `discovered`、`installed`、`pending_upgrade`、`error`，`enabled` 单独表示启停。安装成功、已启用、当前进程可服务是不同的观察点。 | 新启用的后端路由在实例启动时挂载。停用后，已挂载路由的请求仍受状态检查约束。[状态推导](../../../../../ruoyi-fastapi-backend/plugins/core/state.py) |
| 数据与升级 | 清单按方言列出迁移与种子，宿主记录执行结果及校验值。签名制品通过维护流程选择部署目标，业务数据保存在数据库。 | 版本升级须同时核对结构、历史记录、已启用状态与新进程的实际版本。已执行迁移保留原内容，追加脚本描述增量；回退代码时单独评估结构兼容性。[迁移实现](../../../../../ruoyi-fastapi-backend/plugins/core/lifecycle/migration.py) · [维护发布实现](../../../../../ruoyi-fastapi-backend/plugins/core/deployment) |

后端入口类型、前端交付模式和宿主能力存在组合约束。决定采用哪一组时，对照项目[插件开发手册](../../../../../ruoyi-fastapi-backend/docs/plugin_development.md)对应的清单字段、SDK、依赖、生命周期及发布说明。

## 按交付方式选择脚手架

| 场景 | 项目入口 |
| --- | --- |
| v1 后端、定时任务或宿主源码页面 | 用 `ruoyi plugin create`，按需选 `backend-only`、`scheduled-job`、`crud-page` 或 `full-stack`。后端在 `plugins/<id>/`，页面在所选 Web 工程的 `plugins/<id>/`。可参考[内置 AI 插件](../../../../../ruoyi-fastapi-backend/plugins/ai/README.md)。 |
| v2 显式 ASGI 入口、独立页面包或原生扩展 | 选 `python-asgi`、`python-bundle`、`rust-asgi` 或 `rust-bundle`，源码在 `plugin-projects/<id>/`。按生成的 README 构建交付目录。持久化和迁移可参考[任务插件](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/README.md)，独立页面可参考[bundle 示例](../../../../../ruoyi-fastapi-backend/plugins/examples/python/bundle_demo/README.md)。 |

例如，为 Vue3 Web 创建源码 CRUD 插件时，先运行 `ruoyi plugin create demo --env=dev --template=crud-page --frontend-framework=vue3 --dry-run` 核对输出，再去掉 `--dry-run` 生成。替换实际 ID 和框架；同一插件支持多个宿主时，共用后端，给已有插件补其他框架的源码页面可用 `--frontend-only`。v2 模板保持默认的框架选项 `auto`。

## 对齐插件清单与实现

- v1 的 `backend.module` 使用 `plugins.<id>`，控制器前缀放在本插件命名空间。v2 用显式入口返回 `PluginDefinition`。在 API 入口校验具体操作权限；v2 参考 SDK 的 `plugin_endpoint` 或 `require_permission`。持久化逻辑参照任务插件使用请求事务。
- 菜单使用的权限在清单顶层 `permissions` 声明。源码页面组件键 `plugin/<id>/<view_path>` 对应目标 Web 插件的 `views/`，独立 bundle 页面使用 `PluginFrame`。各源码宿主用到的额外依赖分别写入 `dependencies.frontend.<framework>`。
- 业务数据和文案跟随插件交付。迁移及种子在清单声明，按数据库方言提供脚本，升级由迁移历史和校验值控制重放；已成功执行的迁移保留原文件，新变更追加迁移。v1 源码插件可注册[后端 gettext 消息域](../backend/i18n.md#插件消息域)。v2 Python 默认发行清单对文件类型有限制，独立页面词库随 `web/dist` 构建，具体目录和桥接事件见[插件前端国际化](../frontend/i18n.md#插件页面)。

## 修改插件框架或排查升级失败

- 改插件宿主本身时，区分管理 API 所在的 `module_plugin/` 与发现、清单校验、生命周期和 SDK 所在的 `plugins/core/`。以一个实际插件走通受影响的路径。改清单字段要验证现有清单和新建脚手架，改前端桥接要验证目标宿主与独立 bundle。[宿主实现](../../../../../ruoyi-fastapi-backend/plugins/core) · [运行时测试](../../../../../ruoyi-fastapi-backend/tests/plugins/core) · [v2 脚手架测试](../../../../../ruoyi-fastapi-backend/tests/cli/runtime/plugin/test_runtime_scaffold_v2.py)
- 安装或升级中断时，先查迁移记录和目标库的实际结构。MySQL DDL 可能已经提交；`running` 或 `unknown` 需先核实，`failed` 查错误和重试次数，已成功的迁移出现 checksum 变化时恢复原脚本并追加新迁移。按现有恢复手册处理状态。[迁移故障处理手册](../../../../../ruoyi-fastapi-backend/docs/plugin_migration_failure_runbook.md)

## 构建与验收

按[插件交付验收](../testing/integration.md#插件交付验收)运行所选版本的检查与构建，验证启停后的菜单和接口权限。

## 在 v1 宿主中增加管理页面

以现有 AI 模型页为例，跟踪一次列表查询。对新插件，先生成选定 Web 框架的 `crud-page` 脚手架，在插件自己的后端目录和目标 Web 的 `plugins/<id>/` 中完成下面四处改动。

| 修改位置 | 模型页如何实现，以及新增页面时要对齐什么 |
| --- | --- |
| `plugin.yaml` | `backend.module` 指向 `plugins.ai`，`routers.autoScan` 开启控制器发现。菜单的 `component` 为 `plugin/ai/model/index`，`perms` 为 `ai:model:list`。把新页面的真实组件键及所需权限分别登记到菜单与顶层 `permissions`，同步菜单语言字段。[AI 插件清单](../../../../../ruoyi-fastapi-backend/plugins/ai/plugin.yaml) |
| 后端控制器与 service | 控制器前缀是 `/ai/model`，`GET /list` 校验 `ai:model:list`；新增、编辑、删除各有权限。用此结构在插件内扩展 VO、DAO、service 和路由，业务数据范围按需求进入服务端查询。[模型控制器](../../../../../ruoyi-fastapi-backend/plugins/ai/controller/ai_model_controller.py) |
| 源码页面与请求 | 目标宿主的插件页面从本插件 API 函数调用 `/ai/model/list`。组件路径相对于插件 `views/`，依赖与资源跟随对应框架。新增操作时一起改按钮、API 函数和后端动作权限。[Vue3 插件 API](../../../../../ruoyi-fastapi-frontend/vue3/web/plugins/ai/api/model.ts) · [模型页面](../../../../../ruoyi-fastapi-frontend/vue3/web/plugins/ai/views/model/index.vue) |
| 联调 | 从授权角色的菜单进入页面。菜单缺失先查清单与角色授权，菜单能打开但请求失败时查接口路径、动作权限和插件启用状态。涉及插件路由的启用按[插件交付验收](../testing/integration.md#插件交付验收)重启并验证；页面随宿主源码构建。 |

## 在 v2 独立插件中增加字段

`task_demo` 演示了从旧表升级到带 `priority` 的可运行插件。直接阅读这条变更路径，可以看清字段、清单、打包和页面为什么要一起改。

1. **声明插件版本与宿主兼容范围。** 给已发布插件追加迁移时，提高 `plugin.yaml` 顶层的 `version`，例如 `1.0.0` 升至 `1.1.0`。同版本的签名制品只有在已准备的版本与摘要均匹配时才能作为重试。另按所调用的 SDK 能力填写 `compatibility.hostApiVersion`。默认 v2 Python 脚手架声明 `^1.2.0`，首次使用 `context.transaction()` 时至少需要 `^1.3.0`。若还使用 `host.read_config()`，则保留或提高到 `^1.4.0`。`task_demo` 已声明 `^1.4.0`。[签名制品版本校验](../../../../../ruoyi-fastapi-backend/plugins/core/deployment/service.py) · [v2 脚手架](../../../../../ruoyi-fastapi-backend/cli/runtime/plugin/scaffold/v2.py) · [宿主 API 兼容约定](../../../../../ruoyi-fastapi-backend/docs/plugin_development.md)
2. **交付数据库变更。** 在两种方言下各追加 `002_priority.sql`，让已有行使用 `normal` 默认值。`plugin.yaml` 按顺序登记 `001` 与 `002`，`release-files.json` 显式列出新增 SQL 及业务源文件。升级时由宿主依据方言与迁移历史执行新增脚本。[插件清单](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/plugin.yaml) · [迁移目录](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/migrations) · [交付文件清单](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/release-files.json)
3. **把字段接进真实读写。** `models.py` 中同步表列与 `TaskInput`，在 `service.py` 中通过 `context.transaction()` 读写，在 `create_plugin` 中为相对路由注册 `plugin_endpoint`。示例读接口需要 `task_demo:view`，写接口单独需要 `task_demo:write`。对非法输入验证响应，对写入异常或取消验证回滚。[模型](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/models.py) · [事务与 CRUD](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/service.py) · [ASGI 入口](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/__init__.py)
4. **把字段接进独立页面。** 在编辑表单、列表显示和提交体中使用同一字段名。bundle 页面经 `createPluginClient` 使用相对路径 `tasks`，查询条件放 `params`。宿主将其映射到 `/apps/task_demo/api/tasks`。页面依据 `canWrite` 显示只读状态，打开宿主的 `PluginFrame` 验证真实权限与持久化结果。[任务页面实现](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/web/src/main.js)
5. **从交付目录验证升级。** 在后端目录按示例 README 先构建 `web`，再用 `build_release.py --output` 指向一个全新的输出目录。从输出内的 `task_demo/plugin.yaml` 回读 `version` 和 `compatibility.hostApiVersion`，核对两种方言的迁移和 `web/dist/index.html`。按[插件交付验收](../testing/integration.md#插件交付验收)选择目录升级命令或签名制品发布流程，用已有记录验证升级后默认值、编辑后重新读取，以及只读账号写入被拒绝。修改构建或迁移时，同时选取业务用例和交付用例。[示例构建命令](../../../../../ruoyi-fastapi-backend/plugins/examples/python/task_demo/README.md) · [业务测试](../../../../../ruoyi-fastapi-backend/tests/plugins/examples/test_task_demo.py) · [交付测试](../../../../../ruoyi-fastapi-backend/tests/plugins/core/deployment/test_task_delivery.py)
