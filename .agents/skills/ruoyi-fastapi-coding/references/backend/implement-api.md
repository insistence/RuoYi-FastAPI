# 实现普通管理接口

选择使用生成器时，先按[代码生成与合并](../global/code-generation.md)准备代码。选择由 Agent 直接实现时，参照岗位模块组织控制器、服务和数据访问代码。下面用岗位管理说明如何从可运行的 CRUD 增加字段、筛选和业务约束。主子表、树表与单表的差异在对应步骤标明。

## 从页面调用确定接口形状

先打开目标页面的 `src/api/` 文件，核对 HTTP 方法、路径、参数位置和返回值，再改控制器。以 `/system/post` 为前缀，岗位的真实调用如下。[岗位前端 API](../../../../../ruoyi-fastapi-frontend/vue3/web/src/api/system/post.ts) · [岗位控制器](../../../../../ruoyi-fastapi-backend/module_admin/controller/post_controller.py)

| 操作 | 请求 | 后端实现与对外结果 |
| --- | --- | --- |
| 查询列表 | `GET /list`，查询串 | `Annotated[PostPageQueryModel, Query()]`，调用 service 时传 `is_page=True`。用 `ResponseUtil.success(model_content=page)` 将 `rows` 和 `total` 展开到顶层。生成树表时，同一路径按树表模板返回 `data` 内的完整列表。 |
| 打开编辑表单 | `GET /{post_id}`，路径参数 | `:query` 权限，使用 `DataResponseModel[PostModel]`，通过 `ResponseUtil.success(data=detail)` 返回详情。岗位的管理详情可读取停用记录，DAO 另有仅查在用记录的方法，按调用目的选择。 |
| 新增、保存 | `POST`、`PUT` 到前缀本身，JSON 请求体 | 分别绑定 `:add`、`:edit`。保存编辑时，主键在请求体中。读取 `CurrentUserDependency()` 填写操作人，service 返回 `CrudResponseModel` 后把其 `message` 交给 `ResponseUtil.success(msg=...)`。 |
| 批量删除 | `DELETE /{post_ids}`，逗号分隔主键 | `:remove` 权限，使用删除 VO 接收 ID 串，按本业务主键类型解析并在同一事务中处理。 |
| 导出 | `POST /export`，表单 | `:export` 权限，按 `Form()` 解析筛选项，复用同一列表查询并传 `is_page=False`。用 `ResponseUtil.streaming` 返回 Excel 字节流。 |

## 定义字段并接入查询

1. **从一列走通映射。** DO 的 `mapped_column` 指定真实表列、类型、空值、默认值及注释。VO 通过 `CamelModel` 和 `Field` 表达公开字段。已有接口可能使用自定义别名，例如生成器用例把物理列 `item_name` 对外命名为 `displayURL`。保留精确拼写，分别核对创建入参、列表行、详情与导出键。涉及新增列时按[数据库结构与迁移](module-structure.md#数据库结构与迁移)处理新装与升级。[DO 模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/do.py.jinja2) · [VO 模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/vo.py.jinja2) · [字段别名往返用例](../../../../../ruoyi-fastapi-backend/tests/module_generator/test_generated_field_aliases.py)
2. **区分表单规则和筛选项。** 岗位新增、编辑共用 `PostModel.validate_fields()` 校验编码、名称和排序。控制器的 `@ValidateFields(validate_model='edit_post')` 对应具体参数 `edit_post`。查询模型继承业务字段并增加 `page_num/page_size`。列表继续允许省略筛选项。生成模块含 JSON 筛选时，HTTP 查询专用 VO 负责解码查询串及导出表单，写入接口继续接收结构化 JSON。[岗位 VO](../../../../../ruoyi-fastapi-backend/module_admin/entity/vo/post_vo.py) · [JSON 查询与导出用例](../../../../../ruoyi-fastapi-backend/tests/module_generator/test_generated_json_queries.py)
3. **让 DAO 真正使用筛选项。** 例如给岗位列表增加“按显示顺序精确筛选”。已有 `PostModel.post_sort`，可将以下条件加入 `PostDao.get_post_list` 的现有 `.where(...)` 中。这样 `GET /system/post/list?postSort=0` 只命中排序为零的记录，省略参数则沿用原查询。类似的布尔筛选也应保留 `False`。[岗位 DAO](../../../../../ruoyi-fastapi-backend/module_admin/dao/post_dao.py) · [生成器 DAO 模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/dao.py.jinja2)

   ```python
   SysPost.post_sort == query_object.post_sort if query_object.post_sort is not None else true(),
   ```

4. **选对分页结果类型。** 对实体查询调用 `PageUtil.paginate(db, query, page_num, page_size, is_page)`。列表跨表只需若干列时，为同名列指定清晰标签，使用 `as_mappings=True` 输出按列命名的字典。多个完整实体的外连接则按实体位置返回，关联缺失处可能为 `None`。先在 SQL 中完成筛选、排序和行级数据范围约束，再交给分页函数计算总数。按一条业务记录展示时，还要核对一对多关联是否放大了行数。[文件列表投影](../../../../../ruoyi-fastapi-backend/module_admin/dao/file_info_dao.py) · [分页实现](../../../../../ruoyi-fastapi-backend/utils/page_util.py) · [投影与外连接分页测试](../../../../../ruoyi-fastapi-backend/tests/utils/test_page_util.py)

## 在 service 完成一次业务写入

- **新增。** 岗位 service 先检查编码和名称，业务冲突抛出带 `msg_key`、`msg_params` 的 `ServiceException`。DAO 通过传入的 `AsyncSession` 执行 `add` 和 `flush`。同库明细使用返回的主记录 ID 写入。业务表与平台文件表共用同一会话时，在本次事务中建立附件引用，由 service 统一提交或回滚。独立业务库通过平台会话维护附件引用，按下文链接处理单侧提交失败。需要数据库保证唯一的字段同步落库唯一约束，以覆盖两个请求同时通过预查的情况。[岗位 service](../../../../../ruoyi-fastapi-backend/module_admin/service/post_service.py) · [附件引用](platform-integration.md#为业务单据接入附件)
- **编辑。** 先确认待更新记录存在且当前用户能操作。以公开的可编辑字段构造更新字典，保留主键供 DAO 定位，`model_dump(exclude_unset=True)` 区分“未传”和“显式传空”。对允许清空的字段保留显式 `None`，审计时间交给模型维护。更新岗位名称的唯一性查询会排除当前岗位自身。普通编辑表单仍执行其既有必填规则。[岗位写入与校验](../../../../../ruoyi-fastapi-backend/module_admin/service/post_service.py)
- **主子表更新。** 生成模板查询详情时用 `selectinload` 取明细，写父表时排除明细列表。编辑请求中明细列表缺省或为 `null` 时保留原明细；传 `[]` 时清空；传非空列表时按新列表替换，并由服务端回填主表外键。若业务要求保留原明细 ID 或存在其他单据引用明细，需要按 ID 比较并更新相应记录。[DAO 模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/dao.py.jinja2) · [主子表写入模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/service.py.jinja2)
- **删除。** 单列主键的生成接口依据 `<业务名>Key` 解析批量 ID。复合主键表按[生成模板的主键前提](../global/code-generation.md#选择模板与导入业务表)核对每项的完整键。岗位在删除每个目标前统计已分配的用户，遇到被引用的岗位时回滚整批。树表还需考虑下级是否存在、移动父节点是否形成循环、删除是标记还是物理移除；参照具体领域的删除策略。将“第二项被拒绝时第一项仍存在”作为批量写入回归场景。[部门控制器](../../../../../ruoyi-fastapi-backend/module_admin/controller/dept_controller.py) · [树结构与事务用例](../../../../../ruoyi-fastapi-backend/tests/module_admin/service/test_dept_service.py)

## 挂载接口并定位联调问题

在普通模块的 `<模块>/controller/` 下定义模块级路由。默认发现匹配 `*/controller/[!_]*.py` 的文件；`APIRouterPro` 通过 `auto_register` 和 `order_num` 控制自动注册和顺序。组级 `PreAuthDependency()` 和各操作的 `UserInterfaceAuthDependency(...)` 与菜单权限配套。涉及行级范围时，把范围条件用于详情、导出和写操作的目标检查。复用写入日志和缓存的模块，在对应操作标明 `BusinessType`，核对本次写入应失效的列表、详情或选项缓存。[路由发现](../../../../../ruoyi-fastapi-backend/common/router.py) · [数据范围与缓存](platform-integration.md)

| 联调现象 | 验证位置 |
| --- | --- |
| 新接口找不到 | 在后端目录用 `ruoyi app routes --env=dev --path-prefix=/system/post` 核对实际方法和前缀，换成自己的模块路径。再查模块发现目录、路由依赖、目标环境。 |
| 请求有记录但表格空白 | 查看真实 JSON 的 `rows/total` 或树表的 `data`。对照页面使用的分页或树形组件，核对 controller 返回参数、DAO 查询模式和别名大小写。 |
| 更新成功但重新打开仍为旧值 | 在测试库中从新会话按 ID 读一遍。库值已更新时查接口缓存和页面刷新；库值仍旧时查编辑字段清单、更新字典、目标主键和业务事务。 |
| 列表和导出的筛选不一致 | 对相同筛选分别发送 GET 查询串和 POST 表单，检查日期范围、JSON、`0`、`False`、权限范围，并确认导出读取全部命中项。 |

新增业务的用例写在所属模块。改动公共分页时，从后端目录运行 `python -m pytest tests/utils/test_page_util.py -q`；改动生成器别名或 JSON 查询行为时，执行对应的 `tests/module_generator/test_generated_field_aliases.py` 或 `test_generated_json_queries.py` 用例。风格命令见[后端与 Python 测试](../testing/backend.md)。
