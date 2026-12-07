# 前后端共用的业务契约

## 管理接口的请求与响应

管理接口通过 Pydantic VO 对外发布 camelCase 字段。前端在 `src/types/api` 为各响应形状定义类型，通过 `src/api` 区分查询参数 `params` 和请求体 `data`。路由声明的 `response_model`、控制器传给 `ResponseUtil` 的参数，以及前端读取的位置应当一致。[后端响应模型](../../../../../ruoyi-fastapi-backend/common/vo.py) · [响应构造器](../../../../../ruoyi-fastapi-backend/utils/response_util.py) · [前端类型](../../../../../ruoyi-fastapi-frontend/vue3/web/src/types/api/contracts.ts)

| 接口结果 | 后端模型及调用方读取位置 |
| --- | --- |
| 操作结果 | `ResponseBaseModel` / `ApiResponse` 提供 `code`、`msg`、`success`、`time` 等公共字段。成功或业务拒绝在项目请求封装内处理，接口消息还可携带稳定的 `msgKey` 与参数。 |
| 单条详情、选项与树表结果 | `DataResponseModel[T]` 将业务值放在 `data`。`T` 既可能是详情对象，也可能是数组，按具体接口类型读取。 |
| 列表与分页 | `RowsResponseModel` 公开顶层 `rows`、`total`；`PageResponseModel` 还公开 `pageNum`、`pageSize`、`hasNext`。前端分别对应 `RowsResponse<T>`、`PageResponse<T>`。 |
| 展开业务字段的响应 | `DynamicResponseModel` 会把业务模型字段合并到响应顶层。当前用户、上传等接口应对照各自类型取值，参考 `FlatResponse<T>` 和 `UploadResponse`。 |
| 下载和导出 | HTTP 返回文件流，客户端按目标端的下载与文件名处理约定接收。常规生成器导出接口使用 POST 表单传筛选项，列表 GET 则从查询串读取同一组条件。[导出模板](../../../../../ruoyi-fastapi-backend/module_generator/templates/python/controller.py.jinja2) |

请求上下文里的**身份、语言、时区**有不同用途。宿主请求封装传递登录凭证、生效语言 `Accept-Language` 和 `X-Timezone`；服务端据此分别解析当前用户、选择消息译文、解释本地日期范围。登录回调、OIDC 协议错误、二进制下载分别遵循所属接口约定。公共请求封装有变更时，应同时核对这些调用方。[Web 请求封装](../../../../../ruoyi-fastapi-frontend/vue3/web/src/utils/request.ts) · [后端国际化](../backend/i18n.md) · [平台认证与文件服务](../backend/platform-domains.md)

## API 前缀与传输策略

管理端的开发代理前缀由目标前端环境和代理配置解释。OIDC 协议端点以配置的 Issuer 为基准，独立插件 API 挂在 `/apps/<id>/api` 下。检查外部 URL 时，要核对浏览器可见的部署前缀、代理改写和宿主注册路径。[本地环境与联调](local-development.md) · [插件体系](plugins.md)

宿主通过 `/transport/crypto/frontend-config` 发布当前传输策略，通过 `/transport/crypto/public-key` 发布公钥版本。后端结合启用开关、路径与 `off / optional / required` 模式处理命中的请求和 JSON 响应；前端请求层按同一策略封装和解包。上传、下载等排除场景走相应传输路径。配置生效范围、密钥轮换与缓存期限以项目的[传输配置手册](../../../../../ruoyi-fastapi-backend/docs/transport_crypto_config.md)为准。

## 时间字段从数据库到表单

| 字段语义 | 项目约定 |
| --- | --- |
| 创建时间、审批完成时间等真实时刻 | ORM 用 `DbUtcDateTime` 或现有审计时间 mixin，VO 用 `ApiUtcDateTime`。带时区输入在服务端规范为 UTC 毫秒，接口返回带 `Z` 的 RFC 3339 时间。页面使用本工程 `src/utils/time.ts` 的 `formatDisplayTime`。 |
| 业务日期、每天的营业时间 | VO 分别使用 `BusinessDate`、`BusinessTime`。日期按日历值传递，时分秒保留一天内的含义，避免将生日、到期日做 UTC 转换后显示为前一天。 |
| 按用户选定日期查询时间戳 | 参考 `DateRangeQueryMixin` 和现有 DAO，将 `beginTime/endTime` 按请求时区转换为 UTC 半开区间，查询下界包含、上界为结束日期次日零点。命中夏令时切换的本地日可能有 23 或 25 小时。 |

涉及可编辑的真实时刻时，复用 `prepareTimeFields` 和目标工程现有的序列化流程，保留未编辑的原时刻并处理夏令时重复或不存在的本地时间。[后端时间类型](../../../../../ruoyi-fastapi-backend/common/types.py) · [日期查询测试](../../../../../ruoyi-fastapi-backend/tests/common/test_query_time.py) · [表单时间工具](../../../../../ruoyi-fastapi-frontend/vue3/web/src/utils/time.ts) · [跨时区验证](../testing/integration.md#跨时区契约)

## 菜单和字典的可编辑译名

菜单名、字典类型名和字典标签分别使用 `menuNameI18n`、`dictNameI18n`、`dictLabelI18n`。源语言写原名字段，其他语言以补丁提交。省略语言或提交空对象会保留已有译文，单项 `null` 删除该语言的译文。显示时用 `resolveText` 或路由标题解析器走回退链，提交筛选或字典值时保留业务键。[前端译名补丁](../../../../../ruoyi-fastapi-frontend/vue3/web/src/i18n/names.ts) · [后端译名测试](../../../../../ruoyi-fastapi-backend/tests/i18n/test_translations.py)

普通用户输入（如岗位名）保留原值。界面固定标签按[前端词库](../frontend/i18n.md)处理，接口产生的业务提示按[后端消息契约](../backend/i18n.md)处理。[译名合并与回退](../../../../../ruoyi-fastapi-backend/i18n/translation.py)

## 用新增岗位追踪字段和权限

从 Vue3 Web 的 `submitForm` 进入 `addPost(form)`，它发送 `POST /system/post`。后端的 `add_system_post` 校验 `system:post:add` 并接收 `PostModel`，再调用 `add_post_services`。岗位名或编码重复由 service 拒绝。成功时 `add_post_dao` 写入 `SysPost` 并 flush，随后 service 提交事务，控制器把结果交给 `ResponseUtil`。[岗位表单](../../../../../ruoyi-fastapi-frontend/vue3/web/src/views/system/post/index.vue) · [岗位写入与响应](../../../../../ruoyi-fastapi-backend/module_admin/controller/post_controller.py)

扩展持久化字段时，核对数据库结构、DO、VO、DAO 读写条件和前端 API 类型。岗位列表返回顶层 `rows/total`，详情从 `data` 读取，写入返回操作结果。菜单和按钮使用与后端接口一致的操作权限。可按目标框架对照现有岗位页面，并用保存后重新查询的值验证往返。[Vue2 页面](../../../../../ruoyi-fastapi-frontend/vue2/web/src/views/system/post/index.vue) · [Vue3 页面](../../../../../ruoyi-fastapi-frontend/vue3/web/src/views/system/post/index.vue) · [React 页面](../../../../../ruoyi-fastapi-frontend/react/web/src/views/system/post/index.tsx) · [岗位管理 E2E](../../../../../ruoyi-fastapi-test/system/test_post_management.py)

接口和页面两侧的实现位置分别见[后端分层](../backend/module-structure.md)与[前端分层](../frontend/page-integration.md)。调整传输加密策略时，同步核对后端中间件和目标端请求封装。[传输配置手册](../../../../../ruoyi-fastapi-backend/docs/transport_crypto_config.md)
