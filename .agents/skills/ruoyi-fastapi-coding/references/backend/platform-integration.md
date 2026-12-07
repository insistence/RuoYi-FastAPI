# 业务模块接入平台能力

## 从请求权限追到实际数据

菜单、按钮和 `UserInterfaceAuthDependency` 使用同一操作权限。需求中若出现“仅本人”“本部门及下属部门”等限制，再注入 `DataScopeDependency(模型, user_alias=..., dept_alias=...)`，按模型实际的用户列、部门列配置别名。将返回的 SQLAlchemy 条件传入 service 和 DAO 的查询。生成的 CRUD 可作为起点；数据范围可沿部门管理追踪，它对列表、按 ID 读取、修改目标和父部门都做了相应处理。[部门控制器](../../../../../ruoyi-fastapi-backend/module_admin/controller/dept_controller.py) · [数据范围实现及测试](../../../../../ruoyi-fastapi-backend/tests/common/test_data_scope.py)

先区分角色配置的数据范围和业务本身的限制。若需求规定审批人始终只能处理本部门单据，在角色数据范围之外叠加审批人部门与单据部门的匹配条件。用同时拥有多个角色或较宽数据范围的账号验证这一规则。除列表外，核对详情、导出和批量操作是否也遵守本次需求的数据范围。

### 独立业务库的数据范围

`DataScopeDependency` 返回一个 SQLAlchemy 条件，实际执行它的是业务 DAO 的会话。“自定义部门”条件含 `sys_role_dept` 子查询，“本部门及下属”含 `sys_dept` 子查询。两张权限表位于平台默认库。业务表在物理独立的命名库时，直接传入这些条件会在业务库查询平台表。“本部门”和“本人”仅比较业务记录的部门列和用户列。[数据范围实现](../../../../../ruoyi-fastapi-backend/common/aspect/data_scope.py)

在这种部署中，由业务接入代码先用平台会话按当前有效角色解析可访问的部门 ID（含本部门及下属时包含本部门），再将 ID 集合用于业务 DAO 的本地列过滤。保留管理员及全部数据角色的既有语义，其他角色的部门范围和本人范围取并集，再与业务自身的限制取交集。无匹配范围时返回空结果，平台权限查询失败时终止操作。两库的归属字段应使用同一组平台部门或用户标识，如有独立编码则先映射。

验收时把平台表和业务表放在各自的库中，分别使用仅有自定义部门、仅有本部门及下属范围的普通账号。用可见和不可见的记录验证列表、详情、导出及批量修改，并覆盖不同范围角色叠加的情况。[角色与部门的关系](platform-domains.md#组织角色菜单与当前用户) · [数据范围用例](../../../../../ruoyi-fastapi-backend/tests/common/test_data_scope.py)

## 选择数据库会话和缓存

- 命名数据源由 `DB_SOURCES` 声明，`DB_DEFAULT_SOURCE` 指定默认项。使用其他源时，让 DO 的 `get_data_source_base(name)` 与请求的 `DBSessionDependency(name)` 指向同一名称。后台任务自行使用 `async with DataSourceRegistry.session(name)` 获取会话。一次业务写入的 DAO 共享 service 传入的会话。涉及多个源时，分别设计提交和失败处理。[生成的 DO 模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/do.py.jinja2) · [请求会话依赖](../../../../../ruoyi-fastapi-backend/common/aspect/db_session.py) · [数据源注册测试](../../../../../ruoyi-fastapi-backend/tests/config/test_database_registry.py)
- 缓存读取接口时复用 `ApiCache`。结果随用户变化时保留默认用户隔离；缓存键还区分请求参数、时区、语言和词库版本。写操作沿用 `ApiCacheEvict` 清理受影响的命名空间，包括复用该数据的列表、详情或选项接口。[缓存实现](../../../../../ruoyi-fastapi-backend/common/annotation/cache_annotation.py) · [岗位读写示例](../../../../../ruoyi-fastapi-backend/module_admin/controller/post_controller.py)
- **受数据范围限制的响应缓存。** `ApiCache` 按用户 ID 区分缓存，同一用户的角色或部门范围收窄后，原请求仍能匹配原键。给列表、详情或选项启用缓存时，将实际的读取命名空间接入权限变更的清理路径。角色数据范围和部门变更可对照 `ApiGroup.DATA_SCOPE_MUTATION`，同时核对业务中其他改变可见范围的写入口。权限快照的失效与接口响应缓存的清理各有入口。若当前模块无法覆盖所有相关写入口，先保留直接查询。回归时让普通账号先读到跨部门记录并命中缓存，再通过角色管理收窄其数据范围，保留列表操作权限，用同一账号和相同参数重读，确认返回中只保留仍可见的记录。[缓存分组](../../../../../ruoyi-fastapi-backend/common/constant.py) · [部门变更入口](../../../../../ruoyi-fastapi-backend/module_admin/controller/dept_controller.py)
- **撤权后新请求必须立即使用新范围时，优先直接查询。** 该接口省略 `@ApiCache`，从平台库读取已提交的有效角色、部门归属和授权范围，据此构造本次业务查询条件。`DataScopeDependency` 使用的当前用户可能来自 Redis 快照。若要复用该快照，须用与权限变更在同一事务中更新的权限版本校验，版本不匹配或无法确认时重新从平台库读取。清理命名空间后，已在执行的旧查询仍可能回填旧结果。现有装饰器在写入前只复核词库版本。若这类接口确需响应缓存，应先扩展缓存逻辑，让权限变更与权限版本一同提交，查询及缓存读写绑定同一份权限快照的版本。验收标准是撤权提交后的新请求只能读取新范围，即使旧查询随后才完成。[当前用户权限快照](../../../../../ruoyi-fastapi-backend/module_admin/service/login_service.py) · [响应缓存的读取与写入](../../../../../ruoyi-fastapi-backend/common/annotation/cache_annotation.py)
- 用户资料、角色关系和菜单还影响“当前用户”缓存。修改这些数据时沿用项目 session 的事务监听；若扩展权限快照的输入表，核对 `CurrentUserCacheSession` 跟踪的表和失效范围。回归应覆盖外层提交后失效、回滚后保留旧缓存。[会话实现](../../../../../ruoyi-fastapi-backend/config/database.py) · [缓存事务用例](../../../../../ruoyi-fastapi-backend/tests/config/test_current_user_cache_transactions.py)

## 为业务单据接入附件

前端表单提交的完整文件 ID 列表见[附件表单](../frontend/page-integration.md#附件表单)。

**业务表和平台文件表同库。** 先验证业务对象权限，并按 `SysFileInfo.owner_user_id` 取得文件数据范围。用同一 `AsyncSession` 写业务记录，`flush()` 取得业务 ID 后调用 `FileReferenceService.replace_business_file_references_services` 替换完整引用集合。删除业务记录时调用 `remove_business_file_references_services`。文件服务使用传入的会话读取文件、检查保留策略并写引用，由调用方提交或回滚。验证任一步失败时，业务记录和引用都恢复到原状态。[文件引用服务](../../../../../ruoyi-fastapi-backend/module_admin/service/file_business_service.py) · [引用测试](../../../../../ruoyi-fastapi-backend/tests/module_admin/service/test_file_reference.py)

**业务表和平台文件表分库。** 业务会话写单据，平台默认库会话在授权范围内检查文件并维护引用。两侧各自提交。一种接入方式是在业务事务中同时保存待同步的目标文件 ID 集合和单据版本，提交后再由平台会话替换引用，删除时同步空集合。成功后确认该版本，暂时失败时保留待办并重试，文件已失效或无权引用时记录失败并让调用方更正。重试应识别已处理和过期版本，避免重复处理或用旧集合覆盖后续编辑。验收时模拟平台写入失败以及平台提交后确认失败，恢复后核对引用与最新单据一致、旧引用已解除。

业务引用用于保护文件免于误删。下载由文件 ACL 等规则单独授权。审批人需要下载他人上传的合同时，按需求维护相应用户、角色或部门的授权。

## 普通定时任务

普通任务用 `module_task.<模块>.<函数>` 中可导入的函数，复用现有 service。按函数签名传 JSON 数组 `jobArgs` 和 JSON 对象 `jobKwargs`；Cron 使用任务的 IANA 时区。`jobGroup` 表示业务分组，`jobStore` 指定调度存储。插件任务从插件清单的任务声明接入。[文件定时任务示例](../../../../../ruoyi-fastapi-backend/module_task/file_task.py) · [调度参数校验](../../../../../ruoyi-fastapi-backend/config/scheduler/job_adapter.py)

管理接口通过 `JobService` 提交配置后请求调度同步。验证时分别检查配置保存结果和 `syncStatus`：`pending` 等待应用，`failed` 查看同步错误，`applied` 表示配置已应用。需要证明任务执行成功时再核对执行记录。[任务 service](../../../../../ruoyi-fastapi-backend/module_admin/service/job_service.py) · [调度同步测试](../../../../../ruoyi-fastapi-backend/tests/config/test_scheduler_job_sync.py)

## 统一认证与协议

管理后台和 App 的登录使用平台会话及菜单权限。外部应用单点登录或资源 API 授权从 `module_identity` 入手，按客户端类型、资源受众与 scope 选择协议流程。管理 API 保持项目的 camelCase JSON，协议端点保留 OAuth/OIDC 参数名、错误格式和 HTTP 状态。变更时运行对应协议测试和架构测试，后者检查 controller、service、DAO 的职责及事务归属。[统一认证接入手册](../../../../../ruoyi-fastapi-backend/docs/unified_authentication_developer_guide.md) · [认证模块测试](../../../../../ruoyi-fastapi-backend/tests/module_identity)

## CLI 子命令

按项目默认方式安装依赖后，`ruoyi` 使用当前 Python 环境中安装的 CLI 副本。修改 `cli/` 源码或 `pyproject.toml` 中的命令入口后，激活项目虚拟环境，在含 `pyproject.toml` 的后端工程根目录重新安装 CLI，即使版本号未变也要执行。

```sh
python -m pip install --force-reinstall --no-deps .
```

用 `ruoyi` 验证改动。例如新增 `gen` 子命令后，运行 `ruoyi gen --help` 确认命令已列出，再运行该子命令验证行为。

扩展 `ruoyi` 子命令时，从相邻 `cli/groups/<group>/` 查看参数、环境、只读或写操作保护，执行逻辑放在 `cli/runtime/<group>/`。保留调用方依赖的退出码和 `--output=json` 输出，失败路径也应可解析。用命令契约测试检查实际入口。[job 命令控制器](../../../../../ruoyi-fastapi-backend/cli/groups/job/controller.py) · [CLI 契约测试](../../../../../ruoyi-fastapi-backend/tests/cli/root)
