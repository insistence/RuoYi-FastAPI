# 普通模块的代码生成

## 生成模型与产物归属

生成器维护两类状态：指定数据源中的**业务表结构**，以及平台默认库保存的**生成配置**。导入时从物理表读取元数据，`gen_table` 保存包名、模块名、业务名、模板、目标框架等表级配置，`gen_table_column` 保存代码字段、查询方式、表单控件和参与生成的操作。业务表调整后，通过同步重新对照列信息，再复核人工配置。修改生成模板只影响之后的预览和导出，已合入业务模块的代码有独立生命周期。[生成配置模型](../../../../../ruoyi-fastapi-backend/module_generator/entity/do/gen_do.py) · [生成服务](../../../../../ruoyi-fastapi-backend/module_generator/service/gen_service.py)

| 输入 | 被哪些产物使用 |
| --- | --- |
| `packageName`、`moduleName`、`businessName` | Python 包名决定后端模块落点；模块名和业务名共同生成路由前缀、菜单组件路径、动作权限前缀、前端 API 和类型文件名。重命名时需核对已有菜单、角色授权和调用方。[模板上下文与文件映射](../../../../../ruoyi-fastapi-backend/utils/template_util.py) |
| 主键、字段名、代码别名、查询与编辑标记 | DO 绑定物理列，VO 与 TypeScript 类型公开接口字段；筛选方式进入 DAO 和页面控件。物理列和已发布的接口名可以不同，前端类型与序列化须保留接口别名的大小写。 |
| 单表、树表、主子表模板 | 普通列表有分页，树表返回完整节点列表，主子表在详情和写入时处理关联明细。子表外键、树的编码/父编码/名称列与界面显示的层级必须指向同一组字段。 |
| 方言、前端框架和启用语言 | 数据源决定 SQL 类型、菜单方言及 DO 绑定；前端模板决定 Vue2、Vue3 或 React 页面。语言资源随生成包发布，`pending.json` 记录未完成的翻译。[模板目录](../../../../../ruoyi-fastapi-backend/module_generator/templates) · [语言资源生成](../../../../../ruoyi-fastapi-backend/utils/gen_i18n_util.py) |

## 选择模板与导入业务表

1. 根据需求确定包名、模块名、业务名、权限前缀和目标数据源。单表维护选 CRUD；层级结构可用树表模板；一对多明细可用主子表模板。核对主键、字段注释、字典、查询条件、树字段或子表外键。目标 Web 模板分别为 Vue2 的 `element-ui`、Vue3 的 `element-plus`、React 的 `react-antd`。

   **先看一条记录由哪些列唯一确定。** 直接采用生成的详情、编辑和删除接口，前提是业务记录有单列主键。主表和子表各自只选一个 `pk_column`，多列标记主键时取第一个，缺少标记时还可能退回首列。复合主键表可复用列表、字段和表单模板，由 Agent 补齐完整键的 VO、API 入参、页面行标识与 DAO 条件。每项都要提供全部键列。批量操作传完整键的列表，DAO 按各项的键组合匹配。验收时准备两条首列相同、次列不同的记录，按完整键读取、编辑和删除其中一条，每一步都核对另一条仍在且内容未变。[主键选择](../../../../../ruoyi-fastapi-backend/module_generator/service/gen_service.py) · [详情与删除模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/dao.py.jinja2)
2. 在后台「代码生成」选择数据源，导入已有开发表并编辑生成配置。默认数据源也可使用下列 CLI 命令。命令在 `ruoyi-fastapi-backend` 中使用项目 Python 环境执行，`demo_item` 和 `1` 分别替换为实际表名和生成配置的表 ID。首次查表、导入再查 ID；已导入的表直接复用。多数据源场景用支持选择 `dataSourceName` 的管理页面完成导入、同步与导出。[CLI 使用手册](../../../../../ruoyi-fastapi-backend/docs/cli_usage.md)

   ```sh
   ruoyi gen db-list --env=dev
   ruoyi gen import-table demo_item --env=dev --yes
   ruoyi gen list --env=dev
   ```

3. 在开发库准备需求对应的新结构，再同步字段、复查人工配置及目标框架。已有环境需要升级时，另备上一版本结构的同方言隔离库用于[生成并验证迁移](../backend/module-structure.md#数据库结构与迁移)。开发库暂不可用时，指出缺少的生成前提，继续依据现有实现和模板完成可验证的部分。
4. 按 ID 预览模板，按表名导出并检查实际文件路径。普通模块使用宿主自动发现时，显式设置顶层 `packageName`。默认值 `module_admin.system` 会把控制器生成到 `module_admin/system/controller/`，超出宿主的 `*/controller/[!_]*.py` 扫描范围。例如 `packageName=module_purchase`、`moduleName=purchase`、`businessName=request` 应导出 `backend/module_purchase/controller/request_controller.py`。[生成配置默认值](../../../../../ruoyi-fastapi-backend/config/env.py) · [文件映射](../../../../../ruoyi-fastapi-backend/utils/template_util.py) · [路由发现](../../../../../ruoyi-fastapi-backend/common/router.py)

   ```sh
   ruoyi gen preview 1 --env=dev
   ruoyi gen export demo_item --env=dev --mode=zip --output-file=./build/demo_item.zip --yes
   ```

## 合并产物与手写扩展

1. 从独立生成包按差异合并。将 `backend/` 合入后端，`frontend/src/` 合入目标 Web 工程的 `src/`。核对菜单 SQL、权限标识、TypeScript API 与类型、页面和词库，保留已有手写逻辑及译文。按包中 `i18n/generated.*.README.md` 与对应的 `.pending.json` 补译，后端 PO 更新后按[后端国际化](../backend/i18n.md)编译词库。需要同时支持多个 Web 框架时，分别合并各自模板的前端产物，共用后端实现。
2. 合入后先在后端目录运行 `ruoyi app routes --env=dev --path-prefix=/purchase/request`，将前缀替换为实际值。逐项核对所选模板的 HTTP 方法与路径，例如列表 `GET /purchase/request/list` 和导出 `POST /purchase/request/export`。结果为空时，先检查控制器层级、模块导入与 `APIRouterPro` 的自动注册设置，再联调页面。[后端路由检查](../backend/runtime.md) · [控制器模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/controller.py.jinja2)
3. 按需求补齐模板之外的行为。例如采购单审批可复用生成的单据管理，在 service 里实现允许的状态转换，在接口和按钮上使用对应的审批权限，并用测试覆盖重复审批、越权及失败回滚。纯业务算法、移动端交互等无适用模板的部分直接参照目标工程实现。需要调整生成器本身时，对照[现有模板](../../../../../ruoyi-fastapi-backend/module_generator/templates)和[生成器产物测试](../../../../../ruoyi-fastapi-backend/tests/module_generator)验证受影响的组合。

生成器按所选业务数据源的方言渲染 `*_menu.sql`，而 `sys_menu` 和角色菜单关系 `sys_role_menu` 位于 `DB_DEFAULT_SOURCE` 指向的平台库。先核对平台库的父菜单和权限标识。若两库方言不同，用平台库方言重新渲染或调整整份菜单脚本，包括取新菜单 ID 的语法（MySQL 的 `LAST_INSERT_ID()`、PostgreSQL 的 `RETURNING menu_id`）和时间函数。然后在平台库登记菜单、按钮并给目标角色授权。业务表的 DDL 在其所属数据源交付。使用独立业务库时，同时核对[跨库数据范围](../backend/platform-integration.md#独立业务库的数据范围)。[菜单 SQL 模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/sql/sql.jinja2) · [平台菜单接口](../../../../../ruoyi-fastapi-backend/module_admin/controller/menu_controller.py)

修改已生成的功能时，沿[新增岗位的请求路径](contracts.md#用新增岗位追踪字段和权限)比对现有定制。

## 将采购申请作为普通模块交付

假设用户已选普通模块和 Vue3 Web。以下用 `purchase` 作为模块名、`request` 作为业务名、`module_purchase` 作为后端包名。这些是示例配置，仓库中的岗位、生成模板和产物测试可作为实际对照。

1. **先把字段语义录入生成配置。** 单据仅有表头时选单表，有需要随主记录一起保存的多行明细时选主子表，填写子表名和关联主表的外键。树表的对应配置是 `treeCode`、`treeParentCode`、`treeName`。在字段页分别决定哪些字段允许新增、编辑、列表展示和查询，选择 `queryType`、`htmlType` 与字典。申请人归属、审批状态等由业务规则决定的字段，还要在后端写入逻辑中约束其来源。[生成配置页面](../../../../../ruoyi-fastapi-frontend/vue3/web/src/views/tool/gen/editTable.vue) · [配置校验用例](../../../../../ruoyi-fastapi-backend/tests/module_generator/test_gen_service.py)
2. **用预览核对名称是否贯穿三处。** 这组配置的接口前缀是 `/purchase/request`，菜单组件键是 `purchase/request/index`，操作权限前缀是 `purchase:request`。生成的 `C` 类型菜单用 `:list`，详情查询等按钮为 `F` 类型，分别有 `:query`、`:add`、`:edit`、`:remove`、`:export`。菜单 SQL 引用的父菜单必须与目标环境一致；既有菜单升级时按差异应用，重复执行整份 INSERT 会新增记录。[菜单模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/sql/sql.jinja2) · [控制器模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/controller.py.jinja2)
3. **按文件验证生成结果。** 后端应出现 `backend/module_purchase/controller/request_controller.py` 及同业务的 service、DAO、DO、VO。前端应有 `frontend/src/api/purchase/request.ts`、`types/api/purchase/request.types.ts` 和 `views/purchase/request/index.vue`（后两项相对 `frontend/src`）。普通分页列表读 `rows/total`；树表模板的 `/list` 返回 `data` 数组。导出使用 `POST /purchase/request/export`、表单查询条件和文件流。核对列表与导出使用同一组筛选语义。[文件命名规则](../../../../../ruoyi-fastapi-backend/utils/template_util.py) · [前端 API 模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/typescript/api.ts.jinja2)
4. **在适当的层补审批。** 例如需求是“待审批单仅允许有权限的本部门审批人通过一次”，为审批动作单独约定权限，登记菜单按钮并在接口校验。service 用同一事务约束单据归属和原状态；需处理并发审批时，可让 DAO 按单号、允许的数据范围及原状态有条件地更新，并由 service 处理未命中的结果。普通编辑接口也要限制客户端直接写入审批状态。表单成功后重新查询，核实实际保存值。[接口实现](../backend/implement-api.md) · [页面实现](../frontend/implement-page.md)
5. **让需求决定验收数据。** 准备本部门和其他部门的待审批单。用有权限的账号确认状态落库；换只读账号或其他部门账号验证拒绝，再重复审批确认只发生一次状态转换。若同时接入附件，按业务库与平台库的部署方式验证同库回滚或跨库重试。字段有自定义别名时，加一次从实际 SQL 列到 API 字段再到页面的往返检查。[附件事务边界](../backend/platform-integration.md#为业务单据接入附件) · [编写回归用例](../testing/write-tests.md) · [字段别名往返测试](../../../../../ruoyi-fastapi-backend/tests/module_generator/test_generated_field_aliases.py)
