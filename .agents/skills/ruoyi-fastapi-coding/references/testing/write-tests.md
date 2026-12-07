# 从需求编写回归测试

先写出能从外部观察到的结果，再选择能复现问题的最小入口。例如“更换部门的上级”包含两个独立条件：操作者要能访问当前部门和目标上级。部门控制器用不同的 ID 构造这两个条件，拒绝时断言写服务一次也没有执行。将判断下沉到 service 或改成分页查询时，测试也应到作出决定的层验证。[部门控制器用例](../../../../../ruoyi-fastapi-backend/tests/module_admin/controller/test_dept_controller.py)

## 后端规则与事务

把用例放进 `ruoyi-fastapi-backend/tests/<模块>/<层>/` 的同类测试文件。下面用部门排序说明三种测试各能证明什么。[部门排序实现](../../../../../ruoyi-fastapi-backend/module_admin/service/dept_service.py) · [部门 service 用例](../../../../../ruoyi-fastapi-backend/tests/module_admin/service/test_dept_service.py)

| 要证明的行为 | 数据准备、调用和断言 |
| --- | --- |
| 输入解析与业务规则 | 直接构造 `DeptSortModel` 调用 `DeptService.parse_dept_sort_items`。正常输入断言 ID 和顺序的配对，边界输入用 `pytest.mark.parametrize` 分别给出重复 ID、个数不一致和负顺序。 |
| 拒绝写入或回滚 | 用 `make_query_db()` 创建遵循 `AsyncSession` 接口的替身，异步 DAO 用 `AsyncMock`。模拟 DAO 出错时，断言 service 的业务异常、`rollback.assert_awaited_once()` 和 `commit.assert_not_awaited()`。若故障点是提交，可用 `make_query_db(commit_error=...)`。对在事务前就拒绝的输入，断言 DAO 没有收到写请求。[会话与用户构造器](../../../../../ruoyi-fastapi-backend/tests/module_admin/service/helpers.py) |
| 多行确实写入了预期值 | 参考部门用例创建独立 SQLite 内存库，只建本次需要的表。在会话中插入两条不同记录并提交，调用 service，再用 `select` 按主键读回并断言两条记录的排序值。通过 `finally` 释放 engine。功能依赖数据库方言时，增加支持方言上的断言或实际数据库回归。[方言与生成产物测试](../../../../../ruoyi-fastapi-backend/tests/module_generator/test_generated_json_queries.py) |

下面是一条可放入部门 service 测试目录的独立用例。它固定“同一部门出现两次”的规则，用消息标识断言拒绝原因。

```python
import pytest

from exceptions.exception import ServiceException
from module_admin.entity.vo.dept_vo import DeptSortModel
from module_admin.service.dept_service import DeptService


def test_duplicate_dept_sort_reports_invalid_sort() -> None:
    """同一部门在一次排序中出现两次时返回排序参数错误。"""
    form = DeptSortModel(dept_ids='101,101', order_nums='1,2')

    with pytest.raises(ServiceException) as error:
        DeptService.parse_dept_sort_items(form)

    assert error.value.msg_key == 'dept.invalidSort'
```

## HTTP 路由与权限

验证 URL、权限依赖、参数编码或 JSON 响应时，在隔离的 FastAPI 应用上发送请求。只直接调用 `inspect.unwrap(处理函数)` 的用例覆盖的是函数内部逻辑。登录分析接口给出了真实路由测试的写法。[登录分析路由测试](../../../../../ruoyi-fastapi-backend/tests/module_admin/controller/test_login_analytics.py)

1. 测试中创建 `FastAPI()`，用 `include_router` 注册实际 router，调用 `handle_exception(app)` 使异常走项目的响应处理。用 `app.dependency_overrides` 将当前用户和数据库会话指向用例自己的数据，保留正在验证的操作权限依赖。
2. 通过 `httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url='http://test')` 构造客户端。对同一 URL 参数化传入具备所需权限、具备无关权限的用户。成功分支检查 `data` 或分页的 `rows/total`，拒绝分支检查业务 `code` 和数据未返回。请求校验错误同时核对接口约定的 HTTP 状态。
3. 修改生成器时，让测试先渲染模板，在 `tmp_path` 导入产物，再请求生成的接口。例如列表与导出接受结构化筛选时，要分别传入 `false`、`0`、空数组以及非法 JSON，断言命中的记录或校验错误。[生成接口用例](../../../../../ruoyi-fastapi-backend/tests/module_generator/test_generated_json_queries.py)

## 前端表单与交互

在目标前端工程的 `tests/` 中选择同类文件，再检查本工程 Vitest 配置的发现规则。纯转换函数适合断言提交载荷；组件行为适合通过输入、点击和可见结果来验证。

- **表单序列化。** Vue3 Web 的任务表单使用 `buildJobPayload` 把编辑态 JSON 字符串转换成请求需要的数组和对象。构造带逗号的字符串、`false`、`null` 或嵌套值，断言载荷保留类型，同时断言原表单字符串仍可编辑。校验错误按字段断言。改动约束时，优先扩展相应用例的输入表。[任务表单测试](../../../../../ruoyi-fastapi-frontend/vue3/web/tests/job/job-form.test.ts)
- **组件提交。** React Web 在 `tests/react/` 的 `components` 项目使用 jsdom。沿用 Testing Library 的 `render`、`getByRole` 和 `fireEvent`，从真实表单输入并提交，通过 `waitFor` 核对提交的字段。译名组件用例先改英文输入，再断言源名称仍保留原值，保存后补丁仅含改过的译名。[React 表单测试](../../../../../ruoyi-fastapi-frontend/react/web/tests/react/translationFields.test.tsx) · [Vitest 工程配置](../../../../../ruoyi-fastapi-frontend/react/web/vitest.config.ts)
- **异步和平台行为。** Vue2 Web 的定时任务测试用现有 loader 提供接口替身，以可手动完成的 Promise 控制两次预览的返回顺序，断言过期结果及组件销毁后的返回都不会更新界面。Vue3 移动端的共享行为从本端测试文件注册；React 移动端的路由参数测试直接覆盖中文、百分号和已有编码的参数。按受影响端选择相应入口。[Vue2 异步组件测试](../../../../../ruoyi-fastapi-frontend/vue2/web/tests/job/vue2-components.test.ts) · [Vue3 移动端行为入口](../../../../../ruoyi-fastapi-frontend/vue3/mobile/tests/behavior.test.ts) · [React 移动端路由测试](../../../../../ruoyi-fastapi-frontend/react/mobile/tests/route-params.test.ts)

## 浏览器操作与数据清理

岗位管理用例体现了一个跨端 CRUD 流程怎样同时验证页面和数据库中实际可读的结果。[岗位管理测试](../../../../../ruoyi-fastapi-test/system/test_post_management.py) · [页面操作助手](../../../../../ruoyi-fastapi-test/system/page.py)

1. 在 `ruoyi-fastapi-test/system/` 的业务用例中声明 `pytestmark = pytest.mark.e2e`，通过 `browser_harness` 为 `SystemPage.setup` 提供本次浏览器上下文和 API 客户端。使用独立测试库与 Redis；浏览器上下文隔离的是会话状态。环境步骤见[跨工程测试](integration.md#浏览器端到端测试)。
2. 用唯一后缀生成本次名称和业务编码，通过 `view.open` 进入业务页面，用 `add/fill/save` 完成实际提交。用精确业务键查出记录及主键，分别断言 `view.row(name)` 的可见结果与 `view.persisted` 返回的保存字段。编辑时再次回读，删除时核对筛选列表总数。
3. 把业务操作放在 `try/finally` 中，调用 `view.cleanup` 并传入本次生成的业务键，即使新增后的中途断言失败也能清理。Element 和 Ant Design 的选择器差异由页面助手处理。共用同一个后端的浏览器业务用例串行运行。
4. 失败时查看用例诊断目录中的截图、trace 与控制台日志，结合响应区分“点击没有发出请求”“业务被拒绝”和“保存后列表没有刷新”。需要测试助手本身时，使用 `harness` 用例单独复现。[浏览器夹具](../../../../../ruoyi-fastapi-test/conftest.py) · [诊断收集](../../../../../ruoyi-fastapi-test/common/browser_harness.py)

## 按当前改动复跑

| 当前目录 | 可直接运行的仓库用例 |
| --- | --- |
| `ruoyi-fastapi-backend` | `python -m pytest tests/module_admin/service/test_dept_service.py::test_parse_dept_sort_items_rejects_invalid_parameters -q` |
| `ruoyi-fastapi-frontend/vue3/web` | `pnpm run test:job` |
| `ruoyi-fastapi-test`（已启动隔离环境） | `python -m pytest -m e2e system/test_post_management.py::test_post_management_page -q` |

检查运行结果中实际收集和通过的用例。涉及其他框架、真实数据库或平台构建时，再按[前端检查](frontend.md)和[跨工程契约](integration.md)扩展验证。
