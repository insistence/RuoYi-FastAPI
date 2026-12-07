---
name: ruoyi-fastapi-coding
description: 在 RuoYi-FastAPI 仓库开发或维护普通业务模块、插件、前后端和测试时使用。按全局、前端、后端、测试四层说明项目架构、运行机制、数据契约、代码生成、国际化与工程规范。
---

# RuoYi-FastAPI 项目开发手册

## 全局约定

- **交付方式。** 用户已指定普通模块或插件时沿用该选择。尚未指定的新功能，先结合需求说明推荐理由，并与用户确认“随主应用交付，还是做成可独立安装、启停和升级的插件？”。确认后再建表或生成脚手架；修复现有功能沿用其归属。
- **普通模块的实现方式。** 新建普通模块时，沿用用户已指定的实现方式。若用户尚未指定，结合需求说明现有模板能覆盖哪些部分，并询问“使用项目代码生成器生成基础代码，再由 Agent 补齐业务逻辑，还是由 Agent 参照现有模块直接实现？”用户选定后再开始生成或编写业务代码。
- **实现与维护。** 前后端及测试沿用相邻代码的命名、注释和测试风格，并运行项目检查。架构或功能变化后复核对应指引，仅在出现明确冲突或严重缺漏时更新 skill，并以当前实现验证修订。

### 按任务选入口

| 当前任务 | 首先查阅 |
| --- | --- |
| 维护已有功能 | 从[平台能力的归属](references/global/project.md#平台能力的归属)定位负责该行为的模块，再沿页面、接口和对应测试追踪变更。 |
| 开发普通业务模块 | 使用生成器时，从[选择模板与导入业务表](references/global/code-generation.md#选择模板与导入业务表)开始。由 Agent 直接实现时，参照[后端接口](references/backend/implement-api.md)和[前端页面](references/frontend/implement-page.md)的同类模块示例。 |
| 开发或升级插件 | 新插件从[交付方式与脚手架](references/global/plugins.md#按交付方式选择脚手架)进入。升级现有插件先核对[版本与迁移](references/global/plugins.md#在-v2-独立插件中增加字段)（v2），再按[交付验收](references/testing/integration.md#插件交付验收)验证发行目录。 |

### 跨工程约定

| 主题 | 正文 |
| --- | --- |
| 系统架构 | 工程组成、内置功能的归属、配置来源、数据和部署边界。[项目架构与配置](references/global/project.md) |
| 跨端契约 | 管理 API 的请求与响应、协议路径、传输策略、日期与时区、菜单字典译名。[公共接口与数据契约](references/global/contracts.md) |
| 开发环境 | 数据库及 Redis 准备、目标端启动、开发代理和首次联调。[本地开发](references/global/local-development.md) |

## 前端

| 主题 | 正文 |
| --- | --- |
| 应用架构 | 六端的入口、初始化、路由与布局、会话状态、请求层和平台差异。[前端应用手册](references/frontend/application.md) |
| 页面与组件 | 页面、API 和类型各自的目录，Web 与移动端的页面登记、权限和附件表单。[分层与页面接入](references/frontend/page-integration.md) |
| 国际化 | 命名空间注册差异、响应式文案、语言偏好、后台消息和插件词库。[前端国际化](references/frontend/i18n.md) |

目标端从需求和同类功能判断，只有选择会影响交付且信息不足时再向用户确认。需要对照各框架的页面代码时，参阅[列表、表单与移动编辑页](references/frontend/implement-page.md)。

## 后端

| 主题 | 正文 |
| --- | --- |
| 宿主运行机制 | 应用组装、资源初始化与关闭、路由发现、请求上下文及异常处理。[FastAPI 宿主手册](references/backend/runtime.md) |
| 模块与数据模型 | controller、service、DAO 和 VO/DO 的职责，数据库版本与迁移，Python 注释规范。[模块分层与模型](references/backend/module-structure.md) |
| 平台业务 | 组织、角色、菜单、数据范围、字典与参数、文件、统一认证、任务及审计的对象关系。[平台数据与服务](references/backend/platform-domains.md) |
| 公共能力接入 | 命名数据源、事务与缓存、业务附件、调度、认证和 CLI。[业务接入约定](references/backend/platform-integration.md) |
| 国际化 | 业务消息、字段校验、PO/MO、请求语言、插件消息域。[后端国际化](references/backend/i18n.md) |

需要对照一次接口变更的具体写法时，参阅[查询与写入实现](references/backend/implement-api.md)。

## 测试

| 主题 | 正文 |
| --- | --- |
| 测试架构 | 各类套件的归属、发现规则、运行依赖、CI 分工、结果可以证明的范围。[测试体系手册](references/testing/test-system.md) |
| 工程内验证 | Ruff、项目注释检查、ty 和 pytest；前端格式、ESLint、类型、Vitest 与各平台构建。[后端与 Python](references/testing/backend.md) · [前端检查与构建](references/testing/frontend.md) |
| 跨工程验证 | 时区契约、插件交付、浏览器 E2E、独立环境、Compose 与专项 CI。[集成与环境](references/testing/integration.md) |

编写新用例时，参阅[夹具、断言与数据清理](references/testing/write-tests.md)。交付时记录实际执行的检查及仍未验证的行为。
