# 后端与 Python 测试

本章给出后端工程的检查命令与断言范围。测试发现、夹具作用域和 CI 环境见[测试体系](test-system.md)，新增用例的写法见[回归测试参考](write-tests.md)。

## 静态检查

在 `ruoyi-fastapi-backend` 的开发环境运行 `ruoyi dev lint <源码路径> <测试路径> --check-only`，将占位符替换为相对当前目录的文件或目录。该命令依次检查 Ruff 格式、静态规则、项目注释和 ty 类型。单查注释可运行 `python scripts/check_docstrings.py <路径>`。使用当前工程的依赖和 `ruff.toml`；开发环境安装步骤见 [CLI 使用手册](../../../../../ruoyi-fastapi-backend/docs/cli_usage.md)。

生产代码、路由和模型遵循[Python 注释与字段说明](../backend/module-structure.md#python-注释与字段说明)。pytest 用例的 docstring 只写中文测试意图。夹具和辅助函数沿用普通函数的中文 Sphinx/reST 约定。`ruoyi-fastapi-test` 里的 Python 用例也要检查 Ruff、注释和类型，具体路径见[质量 CI](../../../../../.github/workflows/ci-quality.yml)。

## 按改动选择用例

测试依赖见 `ruoyi-fastapi-backend/requirements-test.txt`。测试放在 `ruoyi-fastapi-backend/tests/` 下对应的模块和层级，复用相邻用例的夹具、命名和断言。以下命令从后端目录运行。

| 改动 | 用例与断言 |
| --- | --- |
| service 或 controller | 用 `python -m pytest tests/<相关目录或文件> -q` 验证业务规则、拒绝和涉及多步写入时的失败回滚。调整路由、权限或响应结构时，在 HTTP 边界检查。[部门 service 测试](../../../../../ruoyi-fastapi-backend/tests/module_admin/service/test_dept_service.py) · [部门 controller 测试](../../../../../ruoyi-fastapi-backend/tests/module_admin/controller/test_dept_controller.py) |
| 身份中心分层 | `python -m pytest tests/module_identity/architecture -q` 检查 controller 是否越层访问 DAO/DO、service 是否构造 SQL、协议 controller 是否接管事务。协议行为另选对应测试。[分层测试](../../../../../ruoyi-fastapi-backend/tests/module_identity/architecture) |
| PO 词库或消息契约 | 按[后端国际化](../backend/i18n.md#编译与验证)编译，然后运行 `python -m pytest tests/i18n -q`。新增业务消息时，在所属业务用例中分别发中英文请求，断言译文、消息标识和参数。改协商逻辑还要检查语言响应头和回退。[国际化测试](../../../../../ruoyi-fastapi-backend/tests/i18n) |

## 后端 CI 回归

后端常规回归在后端目录执行 `python -m pytest tests -m 'not browser and not native and not integration' --strict-markers -q`，按资源 marker 选择用例。复现完整 Backend 分类时，按 CI 安装双库驱动、测试依赖和 AI 插件依赖，编译 gettext，并准备三个 Web 工程的依赖。部分生成器测试会实际检查生成的 TypeScript 和页面。[后端 CI](../../../../../.github/workflows/ci-backend.yml)
