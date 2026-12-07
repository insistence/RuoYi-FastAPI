# 测试体系与 CI 选路

## 工程和收集入口

| 入口和运行目录 | 收集范围与用途 |
| --- | --- |
| 后端 `ruoyi-fastapi-backend` | `python -m pytest tests/<模块>` 在本工程 Python 环境运行，模块导入根为当前目录。配置注册后端标记，并让异步 fixture 的默认事件循环作用域跟随 fixture 自身。管理模块多按 controller、service 等边界分目录；生成器、插件运行时、身份中心和 CLI 各有自己的契约测试。[pytest 配置](../../../../../ruoyi-fastapi-backend/pyproject.toml) · [后端测试目录](../../../../../ruoyi-fastapi-backend/tests) |
| 前端 `ruoyi-fastapi-frontend/<framework>/{web,mobile}` | 六个工程各自安装锁定依赖，从本工程的 `tests/` 收集 Vitest 测试。公共用例逻辑可放在 `ruoyi-fastapi-test/frontend/`，由消费它的目标端测试文件注册。选择运行范围以目标工程的 `package.json` 和下表为准。[跨端测试辅助模块](../../../../../ruoyi-fastapi-test/frontend) |
| 浏览器与测试工具 `ruoyi-fastapi-test` | `pytest.ini` 设 `testpaths = .`，排除 `frontend`、`time-contract`、`node_modules`、`target`、`.cache`。浏览器场景分布在根目录、`system/`、`monitor/`、`tool/`。pytest 开启严格标记和 asyncio 自动模式，测试与异步 fixture 默认使用会话级事件循环。[E2E 配置](../../../../../ruoyi-fastapi-test/pytest.ini) |
| CI 自身的测试，仓库根目录 | `python -m pytest .github/tests -q` 检查变更路径如何选择工程、矩阵和最终结果，以及部署等工作流契约。变更 CI 规则时在这里补充路径到预期任务的用例。[CI 测试](../../../../../.github/tests) |

先核对收集范围，再启动成本较高的资源。例如在测试工程运行 `python -m pytest --collect-only -q -m e2e system/test_post_management.py`，可检查该配置与筛选条件最终选择的用例。编写具体断言和测试数据见[回归测试写法](write-tests.md)。

## pytest 标记与 fixture 作用域

| 工程 | 标记 | 依赖与选用条件 |
| --- | --- | --- |
| 后端 | `contract` | CLI 的公开参数、退出码、输出或新 Python 进程中的行为。它可以进入常规后端回归。 |
| 后端 | `browser` / `native` / `integration` | 分别表示依赖真实浏览器与网络宿主、预构建的原生插件、显式启用的外部数据库或缓存。常规集使用 `-m 'not browser and not native and not integration'`；专项工作流另行准备服务或制品。[后端 CI](../../../../../.github/workflows/ci-backend.yml) |
| E2E | `harness` | 验证测试工具自身，含浏览器会话复用、上下文隔离、收集或断言助手；其中使用 Chromium 的用例仍需安装浏览器。[工具自身测试](../../../../../ruoyi-fastapi-test/test_browser_harness.py) |
| E2E | `e2e` / `smoke` | `e2e` 要求运行隔离的整套应用。登录、页面、时区等小范围检查可再加 `smoke`；选 `-m 'e2e and smoke'` 运行两者交集。[登录用例](../../../../../ruoyi-fastapi-test/test_login.py) |
| E2E | `frontend('vue2')` 等 | 收集钩子读取 `FRONTEND_FRAMEWORK`，保留未声明框架的通用用例及匹配的框架专属用例。要验证真实框架差异时，先核对被选项及目标宿主。[收集逻辑与夹具](../../../../../ruoyi-fastapi-test/conftest.py) |

后端从对应目录的 `conftest.py` 寻找最近的 fixture。身份中心的 `data_session` 创建该模块需要的内存表；其 controllers 子目录提供 HTTP 客户端工厂。管理模块 service 下的 `make_query_db()` 是显式导入的测试构造器。测试迁移到其他目录时，检查模块导入和 pytest fixture 的可见范围。[身份中心 fixture](../../../../../ruoyi-fastapi-backend/tests/module_identity/conftest.py) · [身份中心控制器 fixture](../../../../../ruoyi-fastapi-backend/tests/module_identity/controllers/conftest.py) · [管理模块测试构造器](../../../../../ruoyi-fastapi-backend/tests/module_admin/service/helpers.py)

E2E 的 `e2e_browser` 在一次 pytest 会话中复用 Chromium，`browser_harness` 为每个用例管理独立浏览器上下文、API 客户端和诊断目录。数据库和 Redis 由独立的 Compose 测试实例提供。同一实例中的业务写入仍会影响后续用例，按本次业务键清理且串行执行。[隔离环境与清理](integration.md#浏览器端到端测试)

## 六个前端工程的 Vitest 分组

六端的全量入口均为 `pnpm run test:vitest`。Vue 工程按文件路径筛选，React 工程还在配置中声明命名 project。新增用例应同时确认完整回归和所属专项都能收集到它。

| 工程 | 文件放置与专项入口 |
| --- | --- |
| Vue2 Web | `tests/` 下按 `*.test.*`、`*.spec.*` 模式收集。单元脚本显式选择 auth-center、plugins、job、security、vitest；国际化与时间分别读取 `tests/i18n/`、`tests/time/`。[配置](../../../../../ruoyi-fastapi-frontend/vue2/web/vitest.config.mts) · [命令](../../../../../ruoyi-fastapi-frontend/vue2/web/package.json) |
| Vue3 Web | 同样按路径筛选，配置加载 Vue 插件。在新目录添加业务用例时，核对 `test:unit` 等专项脚本列出的目录；所有匹配文件继续进入 `test:vitest`。[配置](../../../../../ruoyi-fastapi-frontend/vue3/web/vitest.config.ts) · [命令](../../../../../ruoyi-fastapi-frontend/vue3/web/package.json) |
| React Web | `components` 收集 `tests/react/`，使用 jsdom 与 `tests/react/setup.ts`；`i18n` 和 `contract` 分别使用 `tests/i18n/`、`tests/time/`，其余测试进入 `unit`。脚本 `test:unit` 同时选中 unit、components，`test:i18n` 还会选中相关 React 组件用例。[配置](../../../../../ruoyi-fastapi-frontend/react/web/vitest.config.ts) · [命令](../../../../../ruoyi-fastapi-frontend/react/web/package.json) |
| Vue2 Mobile | `test:unit` 选择行为入口和 `tests/vitest/`；`test:contract` 选择时间以及 polyfill 用例，`test:time` 在契约之外还执行打包与 H5 模板检查。[配置](../../../../../ruoyi-fastapi-frontend/vue2/mobile/vitest.config.mts) · [命令](../../../../../ruoyi-fastapi-frontend/vue2/mobile/package.json) |
| Vue3 Mobile | 单元入口同样包含 `tests/behavior.test.ts` 与 `tests/vitest/`，时间专项按 `tests/time` 路径片段匹配。行为文件会调用跨工程的移动端测试函数，修改公共助手时应验证注册该测试的各个目标端。[配置](../../../../../ruoyi-fastapi-frontend/vue3/mobile/vitest.config.ts) · [命令](../../../../../ruoyi-fastapi-frontend/vue3/mobile/package.json) |
| React Mobile | `i18n` 收集 `tests/i18n/`，`contract` 只选择 `tests/time.test.ts`、`tests/time-polyfill.test.ts` 两个入口，其余匹配测试进入 `unit`。在本工程分别用 `test:unit`、`test:i18n`、`test:contract` 运行。[配置](../../../../../ruoyi-fastapi-frontend/react/mobile/vitest.config.mts) · [命令](../../../../../ruoyi-fastapi-frontend/react/mobile/package.json) |

## 按变更范围选择回归

发往 master 的 PR 由 Plan 比较基准提交与 HEAD，累加所有变更路径的影响范围。重命名按旧路径和新路径共同计算。以下为常见单项变更；涉及多项时以 Plan 汇总的矩阵为准。[选路实现](../../../../../.github/scripts/ci_plan.py) · [选路用例](../../../../../.github/tests/test_ci_plan.py)

| 改动位置 | 本地优先回归 | PR 计划中的联动 |
| --- | --- | --- |
| 单个移动端页面 | 该框架移动端的用例、类型和目标平台构建 | 该移动工程的 Frontend。共用 `ruoyi-fastapi-test/frontend/mobile-*` 会选中三个移动工程。 |
| 单个 Web 普通页面 | 本工程的组件或业务测试，按真实菜单路径验收 | 该 Web 工程的 Frontend、对应框架的网络集成和双数据库 E2E。Web 中以 `pluginBridge` 开头的文件、`package.json` 或 pnpm 锁文件和工作区配置变更还会进入后端、原生和插件发布检查。 |
| 后端普通业务源码 | 所属模块的 service/controller 用例，必要时真实数据库或浏览器 | 后端生产模块会选中 Backend 以及三框架 E2E。仅修改普通模块的后端测试通常选择 Backend。对 `common/`、`config/`、插件宿主等共享路径，计划会增加相应数据库、网络或发布专项。 |
| 跨工程时间契约 | 各目标端的时间用例和宿主时区脚本 | 修改 `ruoyi-fastapi-test/time-contract/` 会选中六端 Frontend、真实数据库时间集成和三个 Web 框架的 E2E。 |
| 仓库工作流、后端依赖清单 | 选路测试与受影响的本地专项 | `.github/`、后端 requirements、根 `.nvmrc` 等共享输入会触发所有分类。单独修改此 skill 的 Markdown 在当前规则下只选择 Quality。 |

## CI 执行环境、产物与结果

| 分类 | 运行环境及检查内容 | 失败时先看 |
| --- | --- | --- |
| Quality | 常规必跑。Python lint、类型、CI 自测、Compose 配置、actionlint 及六端格式检查。 | `quality-reports` 中的 CI 自测 XML，以及失败步骤输出。[工作流](../../../../../.github/workflows/ci-quality.yml) |
| Backend | Linux Python 多版本上安装双库和测试依赖，编译词库，准备三套 Web 依赖供生成器测试使用；另跑 Windows CLI 路径契约与三个宿主时区。 | `backend-python-*`、`backend-windows-contract` 或 `backend-timezones` 的 JUnit。[工作流](../../../../../.github/workflows/ci-backend.yml) |
| Frontend | 所选工程 × Node 22/24。在 UTC 跑全量 Vitest；上海、纽约宿主时区另跑时间契约。Web 构建 production/docker；移动端构建 H5、微信并验证 H5 登录，React Mobile 另检查原生 JS bundle。 | 对应框架、端、Node 的 artifact 中的依赖树、语言检查、平台或 H5 smoke 诊断，以及 Vitest 步骤日志。[工作流](../../../../../.github/workflows/ci-frontend.yml) |
| Integration | 由 `database`、`release`、`network_frameworks` 分别决定真实双库时间持久化、插件维护发布和真实 HTTPS 代理/会话等专项。 | 对应数据库/发布日志或网络测试 JUnit。[工作流](../../../../../.github/workflows/ci-integration.yml) |
| E2E | 隔离的 Compose 数据库和前后端；先跑 harness，再通过映射端口跑业务用例。PR 中所选 Web 框架分别验收 MySQL、PostgreSQL，使用 Python 3.12。 | `e2e-<框架>-<数据库>-py<版本>` 的 harness/JUnit、按用例分组的截图与 trace，以及 Compose 服务状态与日志。[工作流](../../../../../.github/workflows/ci-e2e.yml) |
| Native | Rust 格式和 clippy；在 Linux、Windows 构建实际原生插件，针对 Python 兼容矩阵运行带 `native` 标记的运行时和制品测试。 | 平台与版本对应的 `native-*` JUnit，或此前的扩展构建日志。[工作流](../../../../../.github/workflows/ci-native.yml) |

master 推送、定时任务和手动 `full=true` 运行完整兼容矩阵，手动 `full=false` 运行所有分类的 PR 规模矩阵。CI 最终的 Result 读取 Plan 以及每类任务结果：选中的分类必须成功，未选中的允许成功或跳过。没有规划结果、取消或异常跳过都会使门禁失败。[统一入口](../../../../../.github/workflows/ci.yml)

用例执行情况与任务状态分别核对。需要 JUnit 门禁的任务使用 `check_test_report.py`，报告必须包含实际执行的 testcase 且无 failure/error；默认也拒绝任何跳过。常规 Backend 和 Windows 契约显式传 `--allow-skips`，即使允许预期跳过也要有用例真正执行。Frontend 的 Vitest 与构建结果按工作流的退出状态与诊断核对。[报告校验器](../../../../../.github/scripts/check_test_report.py)
