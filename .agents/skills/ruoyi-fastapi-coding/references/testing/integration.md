# 跨工程契约与集成测试

## 跨时区契约

修改跨端时间工具后，先准备目标框架 Web 和移动端的依赖。在仓库根目录运行 `node ruoyi-fastapi-test/time-contract/run-host-timezones.mjs vue3`，按需替换框架，省略框架参数会覆盖全部六端。覆盖的时间字段语义见[时间字段从数据库到表单](../global/contracts.md#时间字段从数据库到表单)。[跨时区契约入口](../../../../../ruoyi-fastapi-test/time-contract/run-host-timezones.mjs)

## 插件交付验收

- 对 v1，在后端目录运行 `ruoyi plugin check demo --env=dev`、`ruoyi plugin check-deps demo --env=dev`、`ruoyi plugin test demo --env=dev`。将 `demo` 替换成实际 ID；涉及源码前端时设置 `RUOYI_PLUGIN_FRONTEND_FRAMEWORK` 与宿主一致，在该 Web 工程执行 `pnpm run build:prod`。
- 对 v2，按工程 README 构建 bundle 或原生扩展，再构建发行目录。把 `RUOYI_PLUGIN_DIRECTORY` 指向构建出的插件目录，执行工程 `tests/` 下的契约测试。参照[插件开发手册](../../../../../ruoyi-fastapi-backend/docs/plugin_development.md)中与所选模板对应的开发、构建和验收步骤。
- **目录部署升级。** 在测试实例保留已安装的旧版及一条业务记录。将更高版本的发行目录部署到宿主可发现的 `plugins/<id>/`，从后端执行 `ruoyi plugin upgrade <id> --env=dev --yes`。升级后重新查询已安装版本与增量迁移记录。若清单声明了 `backend.hooks.onUpgrade`，再核对 `on_upgrade` 的执行记录及业务效果。重启目标实例后再验业务接口。[升级命令](../../../../../ruoyi-fastapi-backend/cli/groups/plugin/commands/lifecycle.py)
- **签名制品升级。** 从旧版及已有记录开始，按项目维护发布流程验签、导入并核对计划。在维护窗口停止宿主 worker，按目标摘要执行 `release prepare`，从状态读取当前 generation 后执行 `release select`。恢复 worker 后确认运行的摘要和代际与目标一致。[制品发布手册](../../../../../ruoyi-fastapi-backend/docs/plugin_development.md) · [签名升级测试](../../../../../ruoyi-fastapi-backend/tests/plugins/core/deployment/test_task_delivery.py)
- 两条升级路径均从实际运行的新版读回旧记录、检查新增字段，并分别用可写账号和只读账号验证接口。涉及国际化时，切换语言核对发行内容中的页面或后端响应。
- 涉及安装或启用行为时，在开发或测试实例验证。后端路由在启动时挂载，新启用插件后需重启该实例再验证接口。依次验证菜单可见性、接口授权及停用后的访问结果。

## 浏览器端到端测试

浏览器业务验收和跨工程契约位于 `ruoyi-fastapi-test/`。按[测试套件说明](../../../../../ruoyi-fastapi-test/README.md)准备独立测试库、Redis、目标前后端和 Chromium。涉及实际写入的流程可复用岗位用例的页面助手，操作后通过 API 核对实际保存值，并在 `finally` 清理本次数据。[岗位管理 E2E](../../../../../ruoyi-fastapi-test/system/test_post_management.py)

E2E 测试工具自身的改动，从 `ruoyi-fastapi-test` 运行 `python -m pytest -m harness -q`。真实浏览器业务验收使用 `prepare_e2e_compose.py` 创建本轮独立实例，按实际映射端口设置 `TEST_FRONTEND_URL`、`TEST_BACKEND_URL` 和对应的 `FRONTEND_FRAMEWORK`。执行 `python -m pytest -m e2e --junitxml=target/e2e/junit.xml`，再用 `python ../.github/scripts/check_test_report.py target/e2e/junit.xml` 核对有用例执行且通过。共用数据库和 Redis 的整套用例串行运行。[隔离环境步骤](../../../../../ruoyi-fastapi-test/README.md) · [E2E 工作流](../../../../../.github/workflows/ci-e2e.yml)

## Compose 与专项 CI

改动 Dockerfile、nginx 代理或框架选择后，从仓库根目录运行 `python .github/scripts/check_compose.py`。它调用 Docker Compose 解析三种 Web 框架的应用与测试配置，核对两种数据库的构建目录、nginx 挂载和后端插件框架，执行期间无需启动容器。涉及真实数据库、网络代理或 Rust 原生制品时，按对应专项 CI 验证。[Compose 校验](../../../../../.github/scripts/check_compose.py) · [集成 CI](../../../../../.github/workflows/ci-integration.yml) · [原生 CI](../../../../../.github/workflows/ci-native.yml)
