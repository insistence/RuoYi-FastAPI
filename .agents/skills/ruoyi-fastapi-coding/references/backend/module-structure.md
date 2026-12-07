# 后端分层与数据模型

本章说明模块内部的职责、数据库模型与代码约定。宿主的装配和依赖生命周期见[后端运行机制](runtime.md)，平台权限、文件等对象模型见[平台数据与服务](platform-domains.md)。

## 模块归属与启动

内置管理业务从 `module_admin` 入手，身份协议从 `module_identity` 入手，生成器在 `module_generator`，可调度任务在 `module_task`。宿主的插件管理 API 在 `module_plugin`，发现、生命周期和 SDK 在 `plugins/core`。插件业务写在插件自身，例如 v1 的 AI 插件有自己的 controller、service 和 DAO，v2 从显式 `PluginDefinition` 入口追踪。[插件开发](../global/plugins.md)

`server.py` 的 `create_app` 和 lifespan 组装应用。路由、请求上下文和共用类型在 `common/`，数据库、Redis 和调度配置在 `config/`，请求语言与传输处理在 `middlewares/`，异常到 HTTP 响应的转换在 `exceptions/`。新增普通控制器放在 `<模块>/controller/` 供宿主发现，按岗位示例用 `APIRouterPro` 声明前缀。[应用入口](../../../../../ruoyi-fastapi-backend/server.py) · [路由发现](../../../../../ruoyi-fastapi-backend/common/router.py)

后端从 `ruoyi-fastapi-backend` 启动，按 MySQL 或 PostgreSQL 选择 `requirements.txt` 或 `requirements-pg.txt`。在项目 Python 环境运行 `ruoyi app doctor --env=dev` 检查环境。核对路由时可用 `ruoyi app routes --env=dev --path-prefix=/system`，替换实际前缀。插件路由按[交付验收](../testing/integration.md#插件交付验收)验证。[CLI 使用手册](../../../../../ruoyi-fastapi-backend/docs/cli_usage.md)

## 普通后端模块的职责

| 层 | 在这里做什么 |
| --- | --- |
| `controller/` | 用项目路由声明 URL、HTTP 方法和响应模型，接收 VO，从依赖取得会话和当前用户，绑定操作权限及需要的操作日志。调用 service 后用 `ResponseUtil` 返回该接口的响应结构。后端权限独立于页面的按钮可见性。[岗位控制器](../../../../../ruoyi-fastapi-backend/module_admin/controller/post_controller.py) |
| `entity/vo/` | 用 Pydantic 定义新增、编辑、查询等输入及响应字段，放字段长度、必填项、别名等接口校验。沿用 `CamelModel` 的命名映射，如 Python 的 `post_name` 对外为 `postName`。[岗位 VO](../../../../../ruoyi-fastapi-backend/module_admin/entity/vo/post_vo.py) |
| `service/` | 处理唯一性、状态转换、资源归属等业务约束，调用 DAO 或已有领域服务。普通模块在同一数据源内的多步写入共用一个 `AsyncSession`，由持有这次业务事务的 service 提交或回滚。对外业务错误携带可翻译的消息标识。[岗位 service](../../../../../ruoyi-fastapi-backend/module_admin/service/post_service.py) |
| `dao/` 与 `entity/do/` | DAO 接收上层传入的会话，构造和执行 SQLAlchemy 查询、过滤、分页和写入。需要数据库生成的 ID 时可 `flush`，使其在当前事务可用。DO 映射表名、列、约束和数据库类型。涉及表结构时同步检查初始化 SQL 和迁移。[岗位 DAO](../../../../../ruoyi-fastapi-backend/module_admin/dao/post_dao.py) · [岗位 DO](../../../../../ruoyi-fastapi-backend/module_admin/entity/do/post_do.py) |

普通模块的完整写入过程见[新增岗位的请求路径](../global/contracts.md#用新增岗位追踪字段和权限)。身份中心对这些职责有可执行的[架构测试](../testing/backend.md#按改动选择用例)。

## 数据库结构与迁移

生成包中 `<后端工程>/sql/*_menu.sql` 用于注册菜单和权限，`<后端工程>` 取本次生成使用的后端目录名。涉及业务表结构时，分别核对新环境初始化和已有环境升级。仓库的全新安装分别使用 [MySQL 初始化 SQL](../../../../../ruoyi-fastapi-backend/sql/ruoyi-fastapi.sql) 和 [PostgreSQL 初始化 SQL](../../../../../ruoyi-fastapi-backend/sql/ruoyi-fastapi-pg.sql)。按该模块支持的方言检查类型、默认值和索引。

1. **准备比较基线。** 生成代码的开发库需要新表结构。为默认数据源生成 Alembic 迁移时，将开发配置的默认连接指向同方言、保留上一版实际表结构的隔离副本，在后端目录用 `ruoyi db current --env=dev` 核对它的修订号，并检查目标表或列确实仍是旧状态。先做差异比较，再启动可能执行 `create_all` 的新版宿主，或另行验证全新安装脚本。

   **旧库只有初始化 SQL 时。** 两份初始化脚本都不创建 `alembic_version`。若 `db current` 报数据库错误，先运行 `ruoyi db check --env=dev`，检查同一默认库、schema、访问权限及版本表是否存在。用 `ruoyi db history --env=dev` 查看本地修订链，再把对应发布版 SQL、历史数据迁移和交付记录与副本的表、列、索引及数据逐项对照。只有能对应到确切修订时，才在后端目录确认 `alembic.ini` 的环境和默认连接指向该副本，用原生 `alembic stamp <已核实的修订号>` 登记，随后复查 `db current`。stamp 只写版本记录。若缺少历史修订或实库有偏差，先按已确认的旧结构补齐差异或编写可审查的增量迁移，再用旧数据验证升级。直接标记 `head` 会跳过本应执行的迁移。[版本查询实现](../../../../../ruoyi-fastapi-backend/cli/runtime/db/service.py) · [数据库命令入口](../../../../../ruoyi-fastapi-backend/cli/groups/db/command.py)
2. **生成并审查版本文件。** 当前版本的 DO 必须能由 `ImportUtil.find_models(Base)` 导入并登记到 `Base.metadata`。运行 `ruoyi db revision --env=dev --message="说明本次变更" --autogenerate --yes`。若数据库已与模型一致，项目会跳过空修订。预期变更缺失时检查连接、物理结构和模型发现，或省略 `--autogenerate` 创建修订后手写迁移。逐项审查 `upgrade()`、`downgrade()` 的表、列、索引和已有行的数据处理。
3. **验证已有环境升级。** 在上一版副本上执行 `ruoyi db upgrade --env=dev --yes`，核对实际结构、既有记录和新字段的读写，再用初始化 SQL 单独检查新安装。项目 Alembic 环境只比较默认数据源和对应的 `Base.metadata`。命名业务源需对照其模型基类，在该源单独交付并验证迁移。[Alembic 环境](../../../../../ruoyi-fastapi-backend/alembic/env.py) · [数据库 CLI](../../../../../ruoyi-fastapi-backend/docs/cli_usage.md)

## Python 注释与字段说明

- Python 类和函数使用中文 Sphinx/reST 文档，普通行注释也用中文。多行 docstring 的摘要从第二行开始。用 `:param 名称:` 说明显式参数，按实际行为写 `:return:`、`:yield:`、`:raises 异常类型:`。文件从导入或代码开始，省略说明性文件头和模块 docstring。
- FastAPI HTTP 路由在每次注册时写中文 `summary` 和 `description`；处理函数可以省略 docstring。Pydantic 字段用中文 `description`，SQLAlchemy 映射列用中文 `comment`。

涉及实现、测试或路由元数据时，按[后端静态检查](../testing/backend.md#静态检查)运行项目脚本。
