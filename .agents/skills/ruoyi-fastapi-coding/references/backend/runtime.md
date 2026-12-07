# 后端应用与运行时

路径以 `ruoyi-fastapi-backend/` 为根。应用有三个不同的初始化时机：导入配置、工厂组装 FastAPI 实例、ASGI lifespan 启动当前 worker。只构造一个应用实例可以检查内置路由，数据库状态、插件路由和后台任务要到 lifespan 中才能观察。

## 入口与配置

| 位置 | 归属与生效时机 |
| --- | --- |
| `app.py` | 该入口先运行 `compile_catalogs(isolate_plugin_errors=True)`。作为模块导入时暴露 `app`；直接启动时，按 `AppConfig` 把主机、端口、代理根路径、reload 和 worker 数传给 Uvicorn，以 `server:create_app` 工厂创建实例。[进程入口](../../../../../ruoyi-fastapi-backend/app.py) |
| `config/env.py` | 模块加载时，`GetConfig` 选择并加载后端工作目录中的 `.env.<环境>`，再创建应用、数据库、Redis、语言、日志、传输和身份协议等配置对象。普通入口可用 `--env` 选择文件，未指定时读取 `APP_ENV`，缺省为 `dev`。Uvicorn 与 Alembic 各有解析分支，已有进程环境变量优先于 dotenv 中的同名值。新增配置时修改所属 Settings 模型，并核对各部署环境的配置来源。[配置入口](../../../../../ruoyi-fastapi-backend/config/env.py) |
| `server.create_app` | 准备 API 文档资源并构造 FastAPI，传入 lifespan 和文档 URL。随后依次设置文档路由、挂载子应用、安装中间件、注册异常处理器、发现内置接口，最后把插件运行时绑定到 `app.state`。公开上传路径由静态子应用管理，业务附件的授权访问走文件模块。[应用工厂](../../../../../ruoyi-fastapi-backend/server.py) · [静态文件挂载](../../../../../ruoyi-fastapi-backend/sub_applications/staticfiles.py) · [业务附件](platform-integration.md#为业务单据接入附件) |

## 生命周期与资源所有者

| 阶段 | 当前 worker 执行的操作 | 对实现的影响 |
| --- | --- | --- |
| 取得运行环境 | lifespan 首先校验运行时词库，再创建 `app.state.redis`，让数据源注册表借用它做缓存失效。使用 Redis 获取 Application leader 租约，持有者立即开始续期，然后校验传输配置。 | 每个 worker 拥有本地连接资源。租约标识可接管的全局职责。初始化工作是否需要在每个 worker 执行，要按资源归属决定。 |
| 数据库与身份协议 | `DataSourceRegistry.initialize` 并行检查命名数据源和数据库会话的 UTC 设置。插件运行时先准备平台元数据，`init_create_table(stage='platform')` 在默认源处理已导入表。随后刷新 OIDC 允许来源的快照并检查协议就绪状态。 | 默认源或标为必需的源失败会终止启动。可选源可降级，后续访问按冷却期重查。OIDC 已启用但缺少可用签名密钥时，会保存未就绪状态，管理端仍可启动以配置密钥。[数据库注册表](../../../../../ruoyi-fastapi-backend/config/database.py) · [OIDC 运行时](../../../../../ruoyi-fastapi-backend/module_identity/service/runtime_service.py) |
| 插件激活 | `PluginApplicationRuntime.startup` 协调同一发布代际的写入者和等待就绪的 worker。写入者需要同步插件实体时调用传入的建表回调。其他 worker 在就绪后完成本地激活，例如挂载本进程的路由。 | 插件写入者由插件生命周期锁决定，可以与 Application leader 分属不同进程。启动建表显式跳过带 `plugin_artifact` 标记的表，签名制品的结构由维护迁移准备。[插件应用运行时](../../../../../ruoyi-fastapi-backend/plugins/core/runtime/application.py) · [分阶段建表](../../../../../ruoyi-fastapi-backend/config/lifecycle.py) |
| 后台资源与就绪 | 复查 Redis，装入系统字典与参数缓存，再初始化 Scheduler、创建日志流消费任务，并启动已启用的 OIDC 后台循环。启动摘要输出前再次检查租约，lifespan 在 `yield` 处进入对外服务阶段。 | Scheduler 由持有租约的 worker 激活，其他 worker 可等待接管。OIDC 启用时各 worker 保有待命循环，仅当前 leader 执行相应作业。运行期间判断领导权使用 `SchedulerManager.is_application_leader()`。[缓存预热](../../../../../ruoyi-fastapi-backend/config/get_redis.py) · [调度管理器](../../../../../ruoyi-fastapi-backend/config/scheduler/manager.py) |
| 关闭与部分启动失败 | 已完成启动的插件先执行 shutdown，随后取消并等待日志消费者，停止 OIDC 后台循环。调度器停止并释放租约后，解绑数据库缓存所用 Redis、关闭 Redis 池、释放各数据源引擎，最后等待日志写完。多层 `finally` 覆盖启动中断或退出钩子失败时的清理。 | 新增后台任务时记录句柄和所有者，并在其依赖的连接关闭前停止。改变释放顺序应验证插件钩子失败、调度器关闭失败及数据库初始化失败的路径。[生命周期与清理顺序测试](../../../../../ruoyi-fastapi-backend/tests/server/test_plugin_runtime.py) |

## 请求进入和退出的顺序

`middlewares/handle.py` 给出注册顺序。Starlette 中后注册的应用中间件先接收请求。以下是本项目自定义中间件的入站顺序，响应沿已进入的链向外返回。演示模式和 OIDC 专用 CORS 按配置注册，传输中间件依据启用状态与路径决定是否处理。[中间件组装](../../../../../ruoyi-fastapi-backend/middlewares/handle.py)

```text
语言协商 → 传输加解密 → 演示模式（可选）→ Trace → 补充响应头
        → gzip → OIDC CORS（可选）→ 通用 CORS → 请求上下文 → 路由依赖与处理函数
```

- **语言与时区。** 外层语言中间件协商 `Accept-Language`，把结果暂存在请求状态和 `RequestContext`，使传输层返回的提示也能使用当前语言。内层上下文中间件校验 `X-Timezone`，保存本次请求的时区并在退出时清理用户、认证规则和上下文；外层最后恢复语言。异步导出或调度任务需要发起者语言或时区时，在提交任务时传入快照。[语言中间件](../../../../../ruoyi-fastapi-backend/middlewares/locale_middleware.py) · [时区与上下文清理](../../../../../ruoyi-fastapi-backend/middlewares/context_middleware.py) · [后端国际化](i18n.md)
- **鉴权与资源范围。** 管理路由依赖 `PreAuthDependency` 调用登录服务，`CurrentUserDependency` 提供当前用户。操作权限依赖检查权限标识，数据范围依赖生成可随查询传递的 SQLAlchemy 条件。处理函数获取与业务表同源的 `DBSessionDependency(name)`，每次请求从注册表取得会话，持有写事务的 service 负责提交或回滚。[前置认证](../../../../../ruoyi-fastapi-backend/common/aspect/pre_auth.py) · [会话依赖](../../../../../ruoyi-fastapi-backend/common/aspect/db_session.py) · [接口与数据权限](platform-integration.md#从请求权限追到实际数据)
- **状态作用域。** `request.app.state` 持有 worker 生命周期内复用的 Redis、协议快照和后台任务句柄。单次 HTTP 调用需要透传的信息用 `request.state`；例如响应头中间件从 `request.state.api_response_headers` 取附加头。深层函数读取本次用户、语言或时区时有 `RequestContext`，其中的 `ContextVar` 隔离并发请求。跨 worker 共享的业务状态存放于数据库或 Redis。[上下文变量](../../../../../ruoyi-fastapi-backend/common/context.py) · [响应头中间件](../../../../../ruoyi-fastapi-backend/middlewares/api_response_header_middleware.py)

## 路由注册与模块依赖

| 模块或入口 | 宿主如何使用 | 变更时一起核对 |
| --- | --- | --- |
| 内置管理与生成器 | `RouterRegister` 扫描后端根目录下的 `*/controller/[!_]*.py`，导入并检查模块变量。启用自动注册的 `APIRouterPro` 按 `order_num`、变量名排序，之后才是按变量名排序的普通 `APIRouter`。这个发现入口覆盖 `module_admin`、`module_identity`、`module_generator` 和 `module_plugin` 的宿主控制器。 | 改路径先核对路由变量是否启用、文件是否处在发现范围、相同方法的静态路径与动态路径注册顺序。CLI 的 `ruoyi app routes --env=dev` 构造应用读取路由快照，适合检查工厂阶段的结果。[路由发现](../../../../../ruoyi-fastapi-backend/common/router.py) · [CLI 快照](../../../../../ruoyi-fastapi-backend/cli/runtime/app/service.py) |
| 可选插件 | `module_plugin` 提供宿主管理接口，插件发现、安装、激活和停用由 `plugins/core` 负责。v1 由启动管理器收集已启用插件的控制器文件，v2 从显式插件入口取得路由。宿主侧运行时集中处理启动顺序。 | 管理 API 的可见性和已安装插件业务 API 的可见性分别验证。业务路由要用完成 lifespan 的目标实例检查；清单、迁移和发布目录按[插件开发](../global/plugins.md)核对。[v1 启动管理器](../../../../../ruoyi-fastapi-backend/plugins/core/runtime/startup.py) · [v2 显式入口](../../../../../ruoyi-fastapi-backend/plugins/core/runtime/explicit.py) |
| 调度、日志与身份中心 | `config/scheduler` 拥有租约、调度器资源和作业同步；`module_task` 提供可调度函数，任务内可从注册表取得自己的会话并复用业务 service。管理日志由 `module_admin` 的消费服务处理。身份中心自己维护协议就绪状态与后台任务，宿主通过 `OidcRuntimeService` 启停。 | 新任务要考虑执行进程和失败重试；身份协议修改同时检查协议响应、管理接口和模块已有的分层约束。[任务实现](../../../../../ruoyi-fastapi-backend/module_task/file_task.py) · [调度业务接入](platform-integration.md#普通定时任务) · [身份中心分层测试](../../../../../ruoyi-fastapi-backend/tests/module_identity/architecture) |

## 响应和异常的边界

| 场景 | 调用方收到什么 |
| --- | --- |
| 普通管理接口 | `ResponseUtil` 构造 JSON，以 `data` 表达详情，通过 `model_content` 把分页模型按别名展开到顶层，统一处理时间和本地化消息。它的 `failure`、`unauthorized`、`forbidden`、`error` 方法均使用 HTTP 200 携带业务 `code` 和 `success`；客户端和测试需要检查响应体。限流方法另外使用 HTTP 429。[响应构造](../../../../../ruoyi-fastapi-backend/utils/response_util.py) |
| 领域错误与输入校验 | 异常处理器把 `ServiceException` 映射到业务错误，把 `PermissionException` 映射到权限错误。FastAPI 的 `RequestValidationError` 返回 HTTP 422 和本地化的 `detail`，项目的字段验证异常另有对应处理器。改字段错误格式要先确认异常发生在哪一层。[异常映射](../../../../../ruoyi-fastapi-backend/exceptions/handle.py) |
| 协议响应、重定向和文件 | OAuth 协议异常保留协议字段、真实 HTTP 状态与必要响应头。已允许重定向的协议错误走重定向分支。无效文件范围按 HTTP 416 返回范围头；下载、流式导出直接交付内容。回归时同时断言 HTTP 状态、响应头和相应的协议体或文件内容。[协议错误测试](../../../../../ruoyi-fastapi-backend/tests/module_identity/security/test_protocol_exception_handler.py) |

涉及工厂与启动顺序，在后端目录运行 `python -m pytest tests/server tests/common/test_router_register.py tests/config/test_lifecycle.py -q`。改动多 worker 调度租约时增加 `tests/config/test_scheduler_leader_lease.py`，改动数据源可用性时增加 `tests/config/test_database_registry.py`。具体运行环境见[后端测试](../testing/backend.md)。
