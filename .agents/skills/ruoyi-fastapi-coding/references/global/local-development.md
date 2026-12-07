# 本地开发环境与首次联调

第一次接手仓库或换用另一种数据库、前端框架时，先让一个已有页面走通读请求。以 Web 岗位管理为例，预期能从菜单进入页面、读取分页列表、打开一条详情。这样可以把环境问题与新功能引入的问题分开定位。

## 准备后端

1. 在 `ruoyi-fastapi-backend` 使用项目支持的 Python 虚拟环境。MySQL 安装 `python -m pip install -r requirements.txt`，PostgreSQL 安装 `python -m pip install -r requirements-pg.txt`。这两份依赖均包含项目自身，安装后同一环境里可直接调用 `ruoyi`。编写测试时再安装 `requirements-test.txt`。[CLI 环境说明](../../../../../ruoyi-fastapi-backend/docs/cli_usage.md) · [后端工程配置](../../../../../ruoyi-fastapi-backend/pyproject.toml)
2. 在开发环境的 `.env.dev` 对齐实际数据库、Redis 连接和默认数据源。在**新建的空开发库**导入所选方言的初始化 SQL，建立基础表、菜单与角色数据。接入已有开发库时先查看现有结构和版本，再按[数据库结构与迁移](../backend/module-structure.md#数据库结构与迁移)处理增量变更。[MySQL 初始化 SQL](../../../../../ruoyi-fastapi-backend/sql/ruoyi-fastapi.sql) · [PostgreSQL 初始化 SQL](../../../../../ruoyi-fastapi-backend/sql/ruoyi-fastapi-pg.sql)
3. 从后端目录分步运行以下命令。`app doctor` 检查开发环境，`app routes` 用于核对当前代码发现的 HTTP 方法和前缀，`app run` 启动开发服务。运行中的服务地址以本地配置和启动输出为准。[CLI 命令说明](../../../../../ruoyi-fastapi-backend/docs/cli_usage.md)

```sh
ruoyi app doctor --env=dev
ruoyi app routes --env=dev --method=GET --path-prefix=/system/post
ruoyi app run --env=dev
```

## 选择前端并连接同一后端

另开终端，进入目标工程。以下每行命令均在表中所列的目录执行，先按仓库 `.nvmrc` 选择 Node，按该工程 `package.json` 的 `packageManager` 选择 pnpm，运行 `pnpm install --frozen-lockfile` 安装依赖。

| 工程 | 启动与连接 |
| --- | --- |
| `ruoyi-fastapi-frontend/{vue2,vue3,react}/web` | 运行 `pnpm run dev`。页面请求使用宿主 API 封装提供的基础路径。端口或后端地址与默认配置不同时，核对当前工程的开发代理及路径改写。[Vue2 代理](../../../../../ruoyi-fastapi-frontend/vue2/web/vue.config.js) · [Vue3 代理](../../../../../ruoyi-fastapi-frontend/vue3/web/vite.config.ts) · [React 代理](../../../../../ruoyi-fastapi-frontend/react/web/vite.config.ts) |
| `ruoyi-fastapi-frontend/{vue2,vue3,react}/mobile` | H5 使用 `pnpm run dev:h5`，微信小程序使用 `pnpm run dev:mp-weixin`。根据目标平台核对移动端请求基地址，在模拟器或设备验证到开发后端的连通性。[Vue2 移动端](../../../../../ruoyi-fastapi-frontend/vue2/mobile/README.md) · [Vue3 移动端](../../../../../ruoyi-fastapi-frontend/vue3/mobile/README.md) · [React 移动端](../../../../../ruoyi-fastapi-frontend/react/mobile/README.md) |

## 从现象定位首次联调问题

| 看到什么 | 在哪一步核对 |
| --- | --- |
| 后端启动了，页面请求仍是 404 | 对照浏览器网络面板中的地址、请求方法、开发代理改写后的路径和 `app routes`。例如前端开发代理可接收 `/dev-api/system/post/list`，后端岗位列表路由是 `GET /system/post/list`。路由表没有该项时，检查控制器文件位置和自动注册配置。[路由发现](../../../../../ruoyi-fastapi-backend/common/router.py) · [岗位 API](../../../../../ruoyi-fastapi-frontend/vue3/web/src/api/system/post.ts) |
| 能登录，找不到菜单，或菜单有了却打不开 | 在当前账号的 `/getInfo` 查看权限，在 `/getRouters` 的 `data` 中查看菜单组件键。前者用于判断操作权限，后者应能解析到目标 Web 工程的页面。自定义按钮还需后端独立校验权限。[登录与菜单接口](../../../../../ruoyi-fastapi-backend/module_admin/controller/login_controller.py) · [前端页面接入](../frontend/page-integration.md) |
| 页面已打开，列表为空或详情无法回填 | 对照原始业务响应和本端读取的字段。岗位分页取 `rows/total`，详情取 `data`。若响应本身为空，用同一账号核对请求的筛选条件及后端数据范围。[跨层契约](contracts.md) · [后端业务接入](../backend/platform-integration.md) |

完成这次只读联调后，可在同一环境按[普通模块代码生成](code-generation.md)或[插件开发](plugins.md)开始新功能。
