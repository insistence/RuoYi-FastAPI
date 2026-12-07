# 项目组成、运行配置与交付边界

## 工程组成与运行边界

RuoYi-FastAPI 有一个 FastAPI 宿主、六个可分别构建的前端工程和一个跨工程测试工程。Web 管理端采用服务端菜单，移动端通过各自的平台清单编译页面。它们共享管理 API 和持久化业务数据，页面路由、组件与构建产物归各前端工程维护。[仓库总览](../../../../../README.md) · [前端应用手册](../frontend/application.md)

| 边界 | 管理的内容 | 与其他部分如何连接 |
| --- | --- | --- |
| `ruoyi-fastapi-backend` | 应用工厂、业务模块、插件宿主、CLI、数据源、调度和后端词库 | 对外提供管理 JSON API、身份协议端点、文件传输和插件应用挂载。CLI 和 HTTP 可以调用同一业务能力。资源初始化和释放见[后端运行机制](../backend/runtime.md)。 |
| `ruoyi-fastapi-frontend/<framework>/web` | 各框架独立的布局、动态路由、页面、API 类型、词库和源码插件 | 登录后读取用户及授权菜单，把菜单的组件键解析为当前宿主的页面。Web 的构建结果由开发服务器或 nginx 提供。 |
| `ruoyi-fastapi-frontend/<framework>/mobile` | uni-app 或 Taro 的页面、导航、平台组件和构建配置 | 复用后端业务接口，以目标平台的路由和生命周期管理页面。新增 Web 菜单不会在移动端生成页面。 |
| `ruoyi-fastapi-test` 和 `.github/workflows` | 跨工程契约、浏览器验收、测试环境和 CI 分类 | 工程内测试使用本工程的配置。端到端环境通过目标框架、前后端地址、数据库和 Redis 实例把真实服务连起来。[测试体系](../testing/test-system.md) |

## 平台能力的归属

| 功能域 | 维护位置 | 依赖与输出 |
| --- | --- | --- |
| 系统管理及监控 | `module_admin` 的用户、角色、部门、菜单、字典、参数、日志、文件和任务模块 | 用户、角色、菜单关联形成当前用户权限与 Web 导航。岗位、部门等关系参与业务约束；业务数据范围通过服务端查询落实。[平台数据与服务](../backend/platform-domains.md) |
| 统一认证 | `module_identity` | 管理员通过宿主管理 API 登记客户端与资源，外部应用使用固定 Issuer 下的 OIDC/OAuth 端点。平台权限标识、OAuth scope 与资源受众各有用途。[统一认证手册](../../../../../ruoyi-fastapi-backend/docs/unified_authentication_developer_guide.md) |
| 普通模块生成 | `module_generator`、`utils/template_util.py` 和目标 Web 的生成配置页面 | 从指定数据源读取表元数据，保存生成配置，产出可审查的 Python、TypeScript、Vue/React 页面、菜单 SQL 及语言资源。[生成模型与产物](code-generation.md) |
| 插件 | `module_plugin` 提供管理接口；`plugins/core` 实现发现、清单、运行时和发布；具体业务随插件交付 | v1 可随源码宿主构建页面；v2 通过显式入口和清单加载独立交付物。插件有自己的目录、版本、迁移历史及启用状态。[插件体系](plugins.md) |
| 后台任务 | `module_task` 的任务函数、`module_admin` 的任务管理和 `config/scheduler` | 任务配置、调度器应用配置的结果、任务实际执行日志分别记录不同阶段。插件也可从清单登记任务。[后端业务接入](../backend/platform-integration.md) |

## 配置的来源与生效范围

| 配置 | 由谁读取 | 修改时的影响 |
| --- | --- | --- |
| 启动环境、数据源和基础服务 | `config/env.py` 选择 `.env.<环境>`，缺省环境为 `dev`，已有进程环境变量优先于 dotenv 文件。CLI、Uvicorn、Alembic 的入口选择方式见配置加载实现。`DB_SOURCES` 定义命名源，`DB_DEFAULT_SOURCE` 指定默认源。[设置定义与加载](../../../../../ruoyi-fastapi-backend/config/env.py) | 这些设置在进程启动时建立，影响连接、应用挂载和后台资源。登记非默认源时须核对模型基类和会话依赖使用的源名。 |
| 可在线维护的系统参数与字典 | 管理 API 持久化业务值，相关 service 按参数键或字典类型发布到 Redis；宿主启动时初始化相关缓存。[参数服务](../../../../../ruoyi-fastapi-backend/module_admin/service/config_service.py) · [字典服务](../../../../../ruoyi-fastapi-backend/module_admin/service/dict_service.py) | 修改配置键、字典类型或标签时追踪数据库原值、旧键失效以及当前会话看到的显示值。字典业务值被表单、筛选和导出共同使用。 |
| 前端构建与代理 | 六个工程分别读取自己的 `package.json` 和构建配置。本地 Web 代理把业务 API 前缀转给宿主，独立插件和认证协议另有路径。[本地环境与联调](local-development.md) | 改公共路径、后端地址或宿主框架时，同步核对开发代理、发布用 nginx 和插件宿主配置；按受影响端构建。 |
| 数据库结构与初始数据 | 全新环境读取对应方言的 `sql/ruoyi-fastapi*.sql`；普通模块存量结构、插件迁移分别有自己的升级路径。[数据库结构与迁移](../backend/module-structure.md#数据库结构与迁移) | ORM 的启动建表用于补齐相应元数据表。已有库的列、索引、约束与历史数据转换需要显式迁移；角色菜单、字典等初始数据有独立的交付内容。 |

## 构建物与部署关系

根目录 `docker-compose.my.yml` 和 `docker-compose.pg.yml` 分别组合 Web、后端、对应数据库及 Redis。`docker.env` 的 `FRONTEND_FRAMEWORK` 选择 Web 构建目录、该工程的 nginx 配置，并作为 `RUOYI_PLUGIN_FRONTEND_FRAMEWORK` 进入后端容器。支持的框架值为 `vue2`、`vue3`、`react`。根目录的 `docker.env` 需要通过 `--env-file docker.env` 显式加载，例如运行 `docker compose --env-file docker.env -f docker-compose.my.yml config` 可在启动前核对解析后的构建目录与环境变量；使用 PostgreSQL 时替换为 `docker-compose.pg.yml`。测试工程另有独立的 Compose 与端口配置。修改 Dockerfile、代理或框架枚举时，用 `python .github/scripts/check_compose.py` 解析三种 Web 框架的应用与测试配置。[MySQL Compose](../../../../../docker-compose.my.yml) · [PostgreSQL Compose](../../../../../docker-compose.pg.yml) · [组合校验实现](../../../../../.github/scripts/check_compose.py)

普通模块随后端和选定的前端发布。插件的交付单元由清单决定，源码页面依赖宿主构建，独立 bundle 依赖插件自身的页面构建产物。移动端分别构建 H5、小程序或原生目标。验收某个目标时，区分源代码检查、构建目录检查、在实际宿主运行三种结果。[插件交付](plugins.md) · [跨工程验证](../testing/integration.md)
