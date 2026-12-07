# 前端应用架构与运行机制

## 六个工程的运行边界

`ruoyi-fastapi-frontend/<framework>/<web|mobile>` 下各工程独立安装依赖、编译和发布。后端接口、菜单组件键、权限标识、字段和时间语义是各端共同遵守的契约；组件、状态仓库、请求客户端和词库在目标工程中实现。同一个接口改名时要查找实际使用它的工程，同一款界面的交互调整则从对应宿主入手。

| 工程 | 如何启动应用 | 生产交付物 |
| --- | --- | --- |
| Vue2 Web | Vue CLI 构建。入口通过 `Vue.use` 安装 Element UI、指令和插件，挂载全局组件，创建带 Vue Router 和 Vuex 的根实例。[入口](../../../../../ruoyi-fastapi-frontend/vue2/web/src/main.ts) | `pnpm run build:prod` 生成 `dist/`。静态资源路径和开发代理由 [Vue CLI 配置](../../../../../ruoyi-fastapi-frontend/vue2/web/vue.config.js) 决定。 |
| Vue3 Web | Vite 构建。`createApp` 安装 Router、Pinia、语言适配器与 Element Plus，在挂载前注册生成词库、指令及全局组件。[入口](../../../../../ruoyi-fastapi-frontend/vue3/web/src/main.ts) | `pnpm run build:prod` 生成 `dist/`。[Vite 配置](../../../../../ruoyi-fastapi-frontend/vue3/web/vite.config.ts) |
| React Web | Vite 构建。`createRoot` 挂载语言 Provider；根组件组合 Ant Design 主题与反馈实例、RouterProvider，页面从 Zustand store 订阅状态。[入口](../../../../../ruoyi-fastapi-frontend/react/web/src/main.tsx) · [应用根组件](../../../../../ruoyi-fastapi-frontend/react/web/src/App.tsx) | `pnpm run build:prod` 生成 `dist/`。[Vite 配置](../../../../../ruoyi-fastapi-frontend/react/web/vite.config.ts) |
| Vue2 移动端 | Vue CLI 的 uni-app 插件编译。入口挂载 Vuex、导航和语言插件；`App.vue` 的 `onLaunch` 初始化语言与 H5 登录跳转，`onShow` 刷新设备语言和时区。[入口](../../../../../ruoyi-fastapi-frontend/vue2/mobile/src/main.ts) · [应用生命周期](../../../../../ruoyi-fastapi-frontend/vue2/mobile/src/App.vue) | 按平台构建，H5 在 `dist/build/h5`，微信开发者工具读取 `dist/build/mp-weixin`。[构建命令](../../../../../ruoyi-fastapi-frontend/vue2/mobile/package.json) |
| Vue3 移动端 | uni-app 的 Vite 构建。入口以 `createSSRApp` 创建应用，安装 Pinia 和平台插件，在页面显示和语言切换时刷新导航文案；应用启动时装载配置。[入口](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/main.ts) · [应用生命周期](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/App.vue) | 按平台生成 `dist/build/h5` 或 `dist/build/mp-weixin` 等目录。开发模式的微信产物位于 `dist/dev/mp-weixin`。[平台命令](../../../../../ruoyi-fastapi-frontend/vue3/mobile/README.md) |
| React 移动端 | Taro 按目标平台编译，普通入口在启动时初始化语言和配置。RN 有独立入口，等异步存储恢复后再渲染页面，才能用持久化的 token、账号和语言判断登录状态。[普通入口](../../../../../ruoyi-fastapi-frontend/react/mobile/src/app.tsx) · [RN 入口](../../../../../ruoyi-fastapi-frontend/react/mobile/src/app.rn.tsx) | H5 在 `dist/h5`，微信在 `dist/weapp`，RN Android/iOS 在 `dist/rn/android`、`dist/rn/ios` 输出 JS bundle 与资源，交由原生工程打包。[平台配置](../../../../../ruoyi-fastapi-frontend/react/mobile/config/index.ts) · [交付说明](../../../../../ruoyi-fastapi-frontend/react/mobile/README.md) |

## 桌面端的菜单、路由与页面容器

**菜单从哪里来。** 登录页、注册页和认证中心页面有相应的固定路由。进入受保护的工作区后，应用加载账号资料与 `getRouters()` 的菜单树。菜单的 `path` 决定访问地址，`component` 决定加载哪个组件，`children`、`hidden` 和 `meta` 等信息用于侧栏、标签、标题和缓存。只改 URL 路径时，组件键通常仍可指向原文件。业务视图放在 `src/views`，后端菜单中的普通组件键省略扩展名；布局、目录容器、外链和插件有专门解析路径。[Vue3 菜单映射](../../../../../ruoyi-fastapi-frontend/vue3/web/src/store/modules/permission.ts)

**菜单如何变成页面。** Vue 端在路由守卫内获取资料并生成可访问的路由，注册后重新进入原 URL，刷新深层链接也要经过这段初始化。React 的 Layout 取得资料后调用 permission store；store 同时保存侧栏需要的树与路径匹配需要的扁平列表。工作区等用户与菜单均就绪后，才按当前 pathname 渲染动态页面。维护菜单时还要保留带权限的隐藏详情页与它对应的侧栏高亮路径。[Vue2 路由守卫](../../../../../ruoyi-fastapi-frontend/vue2/web/src/permission.ts) · [Vue3 路由守卫](../../../../../ruoyi-fastapi-frontend/vue3/web/src/permission.ts) · [React 菜单状态](../../../../../ruoyi-fastapi-frontend/react/web/src/store/modules/permission.ts) · [React 页面匹配](../../../../../ruoyi-fastapi-frontend/react/web/src/router/index.tsx)

**页面何时保留状态。** Layout 组织侧栏、顶栏、标签页和内容区，业务视图渲染在 AppMain 内。Vue AppMain 用 `keep-alive` 和标签 store 的 `cachedViews` 控制缓存；更换页面组件名后，要核对标签切换和关闭重开。React AppMain 按访问标签、pathname、`meta.noCache` 和刷新版本保留或重建页面；隐藏页面放入 React Activity，仍使用自己的 URL 上下文。改轮询、定时器或插件会话时，验证切走、切回、关闭标签三个时点的启动和清理。[Vue3 AppMain](../../../../../ruoyi-fastapi-frontend/vue3/web/src/layout/components/AppMain.vue) · [React Layout](../../../../../ruoyi-fastapi-frontend/react/web/src/layout/index.tsx) · [React AppMain](../../../../../ruoyi-fastapi-frontend/react/web/src/layout/components/AppMain.tsx)

## 会话、权限和共享状态

| 阶段 | 应用维护什么 |
| --- | --- |
| 登录与恢复 | 本端 `src/api/login` 完成登录请求；用户 store 通过 `src/utils/auth` 保存 token。恢复会话时，token 可早于用户资料和菜单就绪。依赖用户 ID、权限或菜单的页面使用宿主就绪状态。 |
| 拉取账号上下文 | `getInfo` 取得用户、角色、权限和业务时区，语言运行时绑定用户 ID、语言偏好与版本。处理异步回包时核对发请求时的会话，例如 Vue3 Web 与 React Web 会丢弃换号前发出的旧资料响应。 |
| 判断权限 | permission store 的菜单集合决定导航入口。操作按钮读取用户的操作权限，Vue 用 `v-hasPermi`，React 用 `HasPermi`。后端 controller 同时校验操作权限和所需数据范围。 |
| 退出与过期 | 使用当前端的用户 store 和请求层处理退出、401、重登录。清理本地 token、角色权限与账号偏好后再进入新会话。修改账号相关缓存时，核对旧请求延迟返回、退出再登录和换用户后的结果。 |

账号状态可对照 [Vue3 用户 store](../../../../../ruoyi-fastapi-frontend/vue3/web/src/store/modules/user.ts)、[React 用户 store](../../../../../ruoyi-fastapi-frontend/react/web/src/store/modules/user.ts) 和 [React 移动用户 store](../../../../../ruoyi-fastapi-frontend/react/mobile/src/store/modules/user.ts)。菜单、界面设置、标签、锁屏和字典分别在各自的 store 中维护。Vue3 的字典 store 缓存原始标签和值，`useDict` 监听版本、读取或重新加载缓存，并按当前语言计算显示标签。筛选和提交使用字典值；查询草稿、当前页、弹窗字段和一次请求的 loading 一般由当前页面持有。[Vue3 字典缓存](../../../../../ruoyi-fastapi-frontend/vue3/web/src/store/modules/dict.ts) · [字典订阅](../../../../../ruoyi-fastapi-frontend/vue3/web/src/utils/dict.ts)

## 请求、二进制文件与适配层

| 边界 | 行为与扩展位置 |
| --- | --- |
| API 地址 | Web 服务前缀来自构建环境，Vue2 Web 用 `VUE_APP_BASE_API`，Vue3/React Web 用 `VITE_APP_BASE_API`，开发代理与部署反向代理需与此前缀匹配。两种 uni-app 工程的服务地址在各自 `src/config.ts`；React 移动端由构建配置注入 `TARO_APP_BASE_API`。联调真机时确认该地址从运行设备可以访问。[Vue2 Web 客户端](../../../../../ruoyi-fastapi-frontend/vue2/web/src/utils/request.ts) · [Vue3 移动配置](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/config.ts) · [Taro 配置](../../../../../ruoyi-fastapi-frontend/react/mobile/config/index.ts) |
| JSON API | `src/api` 定义 URL、方法、query/body 和返回类型；本端 `src/utils/request.ts` 负责身份、语言、时区、传输策略和错误。桌面端使用 Axios，移动端分别使用 `uni.request`、`Taro.request`。Vue3 Web 还在拦截器处理中检查重复提交。业务 API 应按 `contracts.ts` 声明普通、详情、分页或平铺响应，按当前接口实际返回值读取。[Web 请求层](../../../../../ruoyi-fastapi-frontend/vue3/web/src/utils/request.ts) · [uni-app 请求层](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/utils/request.ts) · [Taro 请求层](../../../../../ruoyi-fastapi-frontend/react/mobile/src/utils/request.ts) |
| 上传 | Web 的 `ImageUpload`、`FileUpload` 和 `BusinessFileUpload` 承担不同的展示和回填契约；受引用保护的业务附件需要保存服务端文件 ID。移动端上传经本端 `utils/upload` 调用 `uni.uploadFile` 或 `Taro.uploadFile`，传设备文件路径、表单字段名与元数据，统一解析上传结果和登录失效。[业务附件契约](page-integration.md#附件表单) · [uni-app 上传](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/utils/upload.ts) · [Taro 上传](../../../../../ruoyi-fastapi-frontend/react/mobile/src/utils/upload.ts) |
| 下载与导出 | 列表导出使用 `utils/request` 的 `download` 提交表单条件、请求 blob 并保存。后台私有文件使用本端下载插件提供的方法；Vue3 的 `file` 按响应范围获取内容、处理服务端文件名，也会解析实际返回的 JSON 错误。新增下载入口时按后端路由决定请求形式。[Web 导出助手](../../../../../ruoyi-fastapi-frontend/vue3/web/src/utils/request.ts) · [文件下载插件](../../../../../ruoyi-fastapi-frontend/vue3/web/src/plugins/download.ts) |

## 移动端的页面栈与平台组件

uni-app 从 `src/pages.json` 取得页面与 Tab，Taro 从 `src/app.config.ts` 加载页面和 Tab 配置。切换主 Tab、进入子页、返回上一页是不同的导航动作。修改页面路径时同步更新清单、实际跳转地址及本端 `i18n/navigation` 的标题映射。Vue 在导航拦截器对登录态、白名单做判断；React/Taro 的受保护页面调用 `usePageAuth`，再次显示时重核登录态，再决定是否展示内容。首载数据与返回后的刷新可分别放在加载和显示生命周期中。[uni-app 页面清单](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/pages.json) · [uni-app 导航拦截](../../../../../ruoyi-fastapi-frontend/vue3/mobile/src/permission.ts) · [Taro 页面清单](../../../../../ruoyi-fastapi-frontend/react/mobile/src/app.config.ts) · [Taro 页面鉴权](../../../../../ruoyi-fastapi-frontend/react/mobile/src/permission.ts)

移动组件需适配触摸、软键盘和宿主能力。Vue 页面复用 uni-app 的 `view`、`input` 等组件；React 移动页面优先沿用 `FormField`、`ActionButton` 等已有组件。项目将平台差异封装在同名入口中，例如 H5 的 `ActionButton.h5.tsx` 使用原生按钮的键盘和禁用语义，RN 的 `platformStorage.rn.ts` 以缓存提供同步读接口、按顺序落盘。新增跨平台接口时，检查目标端对应变体的读取时机、回调和失败处理，并运行该目标的构建。[H5 按钮](../../../../../ruoyi-fastapi-frontend/react/mobile/src/components/ActionButton.h5.tsx) · [RN 存储](../../../../../ruoyi-fastapi-frontend/react/mobile/src/utils/platformStorage.rn.ts)

## 如何确定改动范围

| 需求 | 实现范围与验证动作 |
| --- | --- |
| 调整通用列表、工具栏或分页 | Web 端先查 `src/components/ManagementList`、`RightToolbar`、`Pagination` 与宿主样式。Vue2/3 有全局注册的组件，React 页面显式导入对应组件。组件接口变更后，从多个使用它的页面核对事件、筛选保留和分页。具体页面写法见[管理列表与移动编辑页](implement-page.md)。 |
| 修改菜单或视图缓存 | 核对后端菜单、路由映射、Layout、TagsView 和 AppMain。用直接访问 URL、标签切换、关闭重开分别检验注册、缓存和状态清理。 |
| 修改登录、语言或时区 | 核对用户 store、请求层、语言与时间运行时，以及移动端恢复前台的刷新。分别用访客、已登录用户和换号后进入页面检查状态。[前端国际化](i18n.md) · [跨层契约](../global/contracts.md) |
| 修改多端 API 或文件返回格式 | 核对实际消费该接口的工程、各自的业务 API 类型与文件助手，然后按涉及的 Web、H5、小程序或 RN 产物回归。[前端测试与构建](../testing/frontend.md) |
