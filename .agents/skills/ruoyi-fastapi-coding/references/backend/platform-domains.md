# 平台业务对象与关系

## 组织、角色、菜单与当前用户

| 数据关系 | 在平台中的含义 |
| --- | --- |
| 用户、部门、岗位 | 用户有部门归属；`sys_user_post` 将用户和岗位关联。岗位用于组织任职，角色用于授权。变更部门可能改变业务记录的可见范围，删除已分配的岗位需要处理现有关联。[用户与岗位关系](../../../../../ruoyi-fastapi-backend/module_admin/entity/do/user_do.py) · [岗位服务](../../../../../ruoyi-fastapi-backend/module_admin/service/post_service.py) |
| 用户、角色、权限 | `sys_user_role` 将用户关联到角色，`sys_role_menu` 将角色关联到菜单和操作。菜单的 `perms` 是服务端动作权限的来源之一；`menu_type` 的 `M/C/F` 分别表示目录、页面和按钮。[角色关联表](../../../../../ruoyi-fastapi-backend/module_admin/entity/do/role_do.py) · [菜单模型](../../../../../ruoyi-fastapi-backend/module_admin/entity/do/menu_do.py) |
| 角色、部门与数据范围 | `sys_role_dept` 保存角色的自定义部门。`DataScopeDependency` 根据角色范围构造 SQLAlchemy 条件，可覆盖全部、自定义部门、本部门、本部门及下属、本人。多个角色贡献的可见范围由依赖合并。业务的额外限制仍需叠加到实际查询或写入目标上。[数据范围依赖](../../../../../ruoyi-fastapi-backend/common/aspect/data_scope.py) · [独立业务库的接入](platform-integration.md#独立业务库的数据范围) |
| 登录态、权限快照与导航 | 当前用户依赖解析账号、角色和权限；`/getInfo` 返回当前用户上下文，`/getRouters` 根据当前用户构建菜单树。动作权限、数据范围、菜单是否显示是三项不同判断。变更角色关系或菜单后，应在提交后刷新相应缓存，再用该角色读取结果。[登录服务](../../../../../ruoyi-fastapi-backend/module_admin/service/login_service.py) · [事务与缓存失效](platform-integration.md#选择数据库会话和缓存) |

### 字典与系统参数

`sys_dict_type` 定义字典类型，`sys_dict_data` 以 `dict_type` 组织 `dict_value`、显示标签、排序及逐语言译名。筛选和保存使用稳定业务值，页面和导出按当前语言解析显示文本。修改类型键时须追踪已有行、使用该键的表单与缓存；仅改显示名称时沿用[可编辑译名的补丁语义](../global/contracts.md#菜单和字典的可编辑译名)。系统参数通过配置键读写数据库及 Redis，进程级数据库或 Redis 连接则由环境配置装配。[字典数据模型](../../../../../ruoyi-fastapi-backend/module_admin/entity/do/dict_do.py) · [参数服务](../../../../../ruoyi-fastapi-backend/module_admin/service/config_service.py)

## 文件、引用、授权与保留期

| 对象 | 数据及生命周期 |
| --- | --- |
| 文件元数据与存储 | `sys_file_info` 记录所有者、所属部门、访问方式和文件状态。公开资源可使用 `/profile` URL；私有业务附件先上传到 `/common/files/upload`，返回 `fileId` 和下载地址。业务层以 ID 建立引用，移动或显示文件时仍由文件服务解析实际存储。[文件数据模型](../../../../../ruoyi-fastapi-backend/module_admin/entity/do/file_do.py) |
| 业务引用 | `sys_file_reference` 将文件关联到业务类型和业务 ID。业务表和平台文件表同库且使用同一会话时，可随业务事务替换引用。独立业务库的会话和失败处理见[附件接入](platform-integration.md#为业务单据接入附件)。详情回显从有效引用形成文件列表；删除业务记录时解除相应引用。仍被引用的文件受删除保护。[引用服务](../../../../../ruoyi-fastapi-backend/module_admin/service/file_business_service.py) |
| 下载权限 | `sys_file_acl` 提供用户、角色、部门的授权或拒绝。管理页面还受操作和数据范围限制。审批参与人能查看单据时，业务仍需按实际下载要求维护 ACL。文件到期、所有权、ACL、上传者等条件的判定顺序由访问服务统一管理。[访问服务](../../../../../ruoyi-fastapi-backend/module_admin/service/file_access_service.py) |
| 保留与对账 | `sys_file_retention_policy` 按业务类型对新建或重写的引用计算期限。历史引用不会随策略变更自动重算。到期限制下载，文件清理是独立操作。对账记录比较元数据和实际存储，回收、恢复、隔离与永久清理有各自的处理条件。[保留、回收与对账手册](../../../../../ruoyi-fastapi-backend/docs/file_management_usage_guide.md) |

接入表单时使用[前端附件约定](../frontend/page-integration.md#附件表单)，编写创建、编辑、删除逻辑时使用[引用与事务流程](platform-integration.md#为业务单据接入附件)。

## 统一认证与平台管理 API

| 接口面 | 主要对象与运行方式 |
| --- | --- |
| 管理后台与移动端 | 平台登录产生管理端会话。`/getInfo`、`/getRouters` 和 `/system/**` 使用平台用户与操作权限。`/system/oauth/**` 也是管理 API，用于维护客户端、资源、scope、授权、会话和密钥。[管理端登录接口](../../../../../ruoyi-fastapi-backend/module_admin/controller/login_controller.py) · [身份中心控制器](../../../../../ruoyi-fastapi-backend/module_identity/controller) |
| OIDC/OAuth 协议 | 外部应用按固定 Issuer 获取发现文档和验签公钥。用户登录采用授权码与 PKCE S256；服务间调用可使用客户端凭据。客户端标识对应调用应用，受众对应目标资源，scope 描述授予的能力。资源服务完成令牌与范围校验后，继续执行自己的业务数据权限。[统一认证接入手册](../../../../../ruoyi-fastapi-backend/docs/unified_authentication_developer_guide.md) |
| 浏览器交互与退出 | `/auth/interaction/**` 为认证中心自己的页面提供登录、同意等交互；协议回调、退出与撤销按身份中心服务管理会话。变更返回格式、重定向或代理配置时，分别核对管理 JSON、交互页面和协议端点的调用方。[交互服务](../../../../../ruoyi-fastapi-backend/module_identity/service/interaction_service.py) · [会话服务](../../../../../ruoyi-fastapi-backend/module_identity/service/session_service.py) |

## 任务配置、执行记录与操作审计

任务定义包含调用目标 `invokeTarget`、Cron、时区、位置参数与关键字参数。管理服务持久化配置并请求调度器同步；同步状态说明配置是否已应用，执行日志另行记录实际触发及运行结果。任务分组与调度存储可分别配置。系统普通任务调用 `module_task` 下的函数，插件任务的归属及启停跟随清单。[任务模型](../../../../../ruoyi-fastapi-backend/module_admin/entity/do/job_do.py) · [调度与业务接入](platform-integration.md#普通定时任务)

平台操作日志和登录日志分别保存在 `sys_oper_log`、`sys_logininfor`，回答“谁执行了什么管理动作”和“账号何时尝试登录”。任务执行、文件访问与 OAuth 审计分别有自己的记录与查询接口。定位一次故障时，先确定是管理动作、调度执行、下载判定还是协议访问，再读取相应记录。[平台日志模型](../../../../../ruoyi-fastapi-backend/module_admin/entity/do/log_do.py) · [OAuth 审计](../../../../../ruoyi-fastapi-backend/module_identity/service/audit_service.py)
