# 前端编码规范约定

本目录的 `src/**/*.vue` 和 `src/**/*.js` 遵守 `uniapp-coding-standards`，并采用以下明确约定。

- Vue 组件使用 Options API，文件按 `style → template → script` 排列。保留现有 Vue 3、Element Plus、Pinia 和响应式依赖的行为。
- 所有带函数体的函数使用独立行大括号，包括普通函数、async 函数、组件方法、生命周期、计算属性、get/set、监听器、箭头函数和回调。表达式箭头函数保持表达式形式。
- 已有 `if/else`、循环、`switch`、`try/catch/finally` 代码块和类使用独立行大括号。格式化不新增分支、不改写执行条件。
- `export default`、`components`、`props`、`computed`、`watch`、`methods` 等组件选项容器展开并换行。单个 prop 的简单对象定义保持一行；当定义包含函数体时，优先执行函数大括号换行规则。
- `return { ... }`、导入、解构和普通对象字面量遵循各自语法；不能机械换行导致自动分号插入或改变返回值。
- SCSS 规则保持单行、无注释、选择器之间无空行。声明按规范排序，同时保留简写与长写、兼容前缀和重复声明之间的覆盖关系。已有全局与穿透选择器的作用范围保持不变。
- JSDoc 应说明实际职责、参数和返回值。确定类型写出具体类型；无法从调用契约确定的值使用 `unknown`，避免伪造类型。组件头部覆盖全部 props、data 和 methods。
- 长模板使用功能分组注释。模板格式整理保留所有原有标签、属性、事件、绑定和条件表达式。

运行 `npm run format` 整理源码；运行 `npm run format:check` 检查格式；运行 `npm run test:standards` 验证格式化器。格式化器会比较修改前后的脚本语法树、模板编译结果和样式覆盖关系。

JavaScript 函数大括号换行由 `scripts/coding-standards.mjs` 处理。Prettier 的 `bracketSameLine` 仅控制模板标签闭合符，无法单独实现此函数格式。请通过上述项目脚本格式化 `src`，避免直接执行 Prettier 覆盖项目约定。
