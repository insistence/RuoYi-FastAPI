<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      v-show="showSearch">
      <!-- 菜单名称 -->
      <el-form-item label="菜单名称" prop="menuName">
        <el-input
          v-model="queryParams.menuName"
          style="width: 200px"
          placeholder="请输入菜单名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 200px"
          placeholder="菜单状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysNormalDisable"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 布局与操作区域 -->
    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          v-hasPermi="['system:menu:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Check"
          v-hasPermi="['system:menu:edit']"
          @click="handleSaveSort">保存排序</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Sort"
          @click="toggleExpandAll">展开/折叠</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-if="refreshTable"
      v-loading="loading"
      :data="menuList"
      row-key="menuId"
      :default-expand-all="isExpandAll"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
      <!-- 菜单名称 -->
      <el-table-column
        prop="menuName"
        label="菜单名称"
        :show-overflow-tooltip="true"
        width="220">
        <template #default="scope">
          <svg-icon :icon-class="scope.row.icon" />
          <span class="ml5">{{ scope.row.menuName }}</span>
        </template>
      </el-table-column>
      <!-- 类型 -->
      <el-table-column
        prop="menuName"
        label="类型"
        :show-overflow-tooltip="true"
        width="100">
        <template #default="scope">
          <el-tag
            v-if="getScopeVisible(scope)"
            type="danger"
            size="small">外链</el-tag>
          <el-tag
            v-else-if="scope.row.menuType === 'M'"
            type="primary"
            size="small">目录</el-tag>
          <el-tag
            v-else-if="getScopeVisible2(scope)"
            type="danger"
            size="small">外链</el-tag>
          <el-tag
            v-else-if="scope.row.menuType === 'C'"
            type="success"
            size="small">菜单</el-tag>
          <el-tag
            v-else-if="scope.row.menuType === 'F'"
            type="warning"
            size="small">按钮</el-tag>
        </template>
      </el-table-column>
      <!-- 排序 -->
      <el-table-column
        prop="orderNum"
        label="排序"
        width="200">
        <template #default="scope">
          <el-input-number
            v-model="scope.row.orderNum"
            style="width: 88px"
            controls-position="right"
            :min="0" />
        </template>
      </el-table-column>
      <!-- 权限标识 -->
      <el-table-column
        prop="perms"
        label="权限标识"
        :show-overflow-tooltip="true" />
      <!-- 组件路径 -->
      <el-table-column
        prop="component"
        label="组件路径"
        :show-overflow-tooltip="true" />
      <!-- 状态 -->
      <el-table-column
        prop="status"
        label="状态"
        width="80">
        <template #default="scope">
          <dict-tag :options="sysNormalDisable" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        width="210"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            v-hasPermi="['system:menu:edit']"
            @click="handleUpdate(scope.row)">修改</el-button>
          <el-button
            link
            type="primary"
            icon="Plus"
            v-hasPermi="['system:menu:add']"
            @click="handleAdd(scope.row)">新增</el-button>
          <el-button
            link
            type="primary"
            icon="Delete"
            v-hasPermi="['system:menu:remove']"
            @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改菜单对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="680px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form
        ref="menuRef"
        :model="form"
        :rules="rules"
        label-width="100px">
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="24">
            <el-form-item label="上级菜单">
              <el-tree-select
                v-model="form.parentId"
                :data="menuOptions"
                :props="{ value: 'menuId', label: 'menuName', children: 'children' }"
                value-key="menuId"
                placeholder="选择上级菜单"
                check-strictly />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="菜单类型" prop="menuType">
              <el-radio-group v-model="form.menuType">
                <el-radio value="M">目录</el-radio>
                <el-radio value="C">菜单</el-radio>
                <el-radio value="F">按钮</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType != 'F'" :span="12">
            <el-form-item label="菜单图标" prop="icon">
              <el-popover
                placement="bottom-start"
                :width="540"
                trigger="click">
                <template #reference>
                  <el-input
                    v-model="form.icon"
                    placeholder="点击选择图标"
                    readonly
                    @blur="showSelectIcon">
                    <template #prefix>
                      <svg-icon
                        class="el-input__icon"
                        v-if="form.icon"
                        style="height: 32px; width: 16px"
                        :icon-class="form.icon" />
                      <el-icon v-else style="height: 32px; width: 16px"><search /></el-icon>
                    </template>
                  </el-input>
                </template>
                <icon-select
                  ref="iconSelectRef"
                  :active-icon="form.icon"
                  @selected="selected" />
              </el-popover>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示排序" prop="orderNum">
              <el-input-number
                v-model="form.orderNum"
                controls-position="right"
                :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="菜单名称" prop="menuName">
              <el-input v-model="form.menuName" placeholder="请输入菜单名称" />
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType == 'C'" :span="12">
            <el-form-item prop="routeName">
              <template #label>
                <span>
                  <el-tooltip
                    content="默认不填则和路由地址相同：如地址为：`user`，则名称为`User`（注意：因为router会删除名称相同路由，为避免名字的冲突，特殊情况下请自定义，保证唯一性）"
                    placement="top">
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                  路由名称
                </span>
              </template>
              <el-input v-model="form.routeName" placeholder="请输入路由名称" />
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType != 'F'" :span="12">
            <el-form-item>
              <template #label>
                <span>
                  <el-tooltip content="选择是外链则路由地址需要以`http(s)://`开头" placement="top">
                    <el-icon><question-filled /></el-icon> </el-tooltip>是否外链
                </span>
              </template>
              <el-radio-group v-model="form.isFrame">
                <el-radio :value="0">是</el-radio>
                <el-radio :value="1">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType != 'F'" :span="12">
            <el-form-item prop="path">
              <template #label>
                <span>
                  <el-tooltip content="访问的路由地址，如：`user`，如外网地址需内链访问则以`http(s)://`开头" placement="top">
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                  路由地址
                </span>
              </template>
              <el-input v-model="form.path" placeholder="请输入路由地址" />
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType == 'C'" :span="12">
            <el-form-item prop="component">
              <template #label>
                <span>
                  <el-tooltip content="访问的组件路径，如：`system/user/index`，默认在`views`目录下" placement="top">
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                  组件路径
                </span>
              </template>
              <el-input v-model="form.component" placeholder="请输入组件路径" />
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType != 'M'" :span="12">
            <el-form-item>
              <el-input
                v-model="form.perms"
                placeholder="请输入权限标识"
                maxlength="100" />
              <template #label>
                <span>
                  <el-tooltip
                    content="控制器中定义的权限字符，如：UserInterfaceAuthDependency('system:user:list')"
                    placement="top">
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                  权限字符
                </span>
              </template>
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType == 'C'" :span="12">
            <el-form-item>
              <el-input
                v-model="form.query"
                placeholder="请输入路由参数"
                maxlength="255" />
              <template #label>
                <span>
                  <el-tooltip content='访问路由的默认传递参数，如：`{"id": 1, "name": "ry"}`' placement="top">
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                  路由参数
                </span>
              </template>
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType == 'C'" :span="12">
            <el-form-item>
              <template #label>
                <span>
                  <el-tooltip content="选择是则会被`keep-alive`缓存，需要匹配组件的`name`和地址保持一致" placement="top">
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                  是否缓存
                </span>
              </template>
              <el-radio-group v-model="form.isCache">
                <el-radio :value="0">缓存</el-radio>
                <el-radio :value="1">不缓存</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col v-if="form.menuType != 'F'" :span="12">
            <el-form-item>
              <template #label>
                <span>
                  <el-tooltip content="选择隐藏则路由将不会出现在侧边栏，但仍然可以访问" placement="top">
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                  显示状态
                </span>
              </template>
              <el-radio-group v-model="form.visible">
                <el-radio
                  :key="dict.value"
                  v-for="dict in sysShowHide"
                  :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item>
              <template #label>
                <span>
                  <el-tooltip content="选择停用则路由将不会出现在侧边栏，也不能被访问" placement="top">
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                  菜单状态
                </span>
              </template>
              <el-radio-group v-model="form.status">
                <el-radio
                  :key="dict.value"
                  v-for="dict in sysNormalDisable"
                  :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 菜单 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   sysShowHide      - 显示与隐藏状态字典
 * @data {Array}   sysNormalDisable - 正常与停用状态字典
 * @data {Array}   menuList         - 菜单列表
 * @data {Boolean} open             - 打开状态
 * @data {Boolean} loading          - 加载状态
 * @data {Boolean} showSearch       - 显示搜索
 * @data {String}  title            - 标题
 * @data {Array}   menuOptions      - 菜单选项
 * @data {Boolean} isExpandAll      - 是否展开全部
 * @data {Boolean} refreshTable     - 刷新表格
 * @data {Object}  originalOrders   - OriginalOrders
 * @data {Object}  data             - 数据
 *
 * 事件说明：
 * @event getList              - 查询菜单列表
 * @event getTreeselect        - 查询菜单下拉树结构
 * @event cancel               - 取消按钮
 * @event reset                - 表单重置
 * @event showSelectIcon       - 展示下拉图标
 * @event selected             - 选择图标
 * @event handleQuery          - 搜索按钮操作
 * @event resetQuery           - 重置按钮操作
 * @event handleAdd            - 新增按钮操作
 * @event toggleExpandAll      - 展开/折叠操作
 * @event handleUpdate         - 修改按钮操作
 * @event submitForm           - 提交按钮
 * @event recordOriginalOrders - 递归记录原始排序
 * @event handleSaveSort       - 保存排序
 * @event handleDelete         - 删除按钮操作
 * @event getScopeVisible      - 计算组件-标签的显示条件
 * @event getScopeVisible2     - 计算组件-标签的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { addMenu, delMenu, getMenu, listMenu, updateMenu, updateMenuSort } from '@/api/system/menu'
import SvgIcon from '@/components/SvgIcon'
import IconSelect from '@/components/IconSelect'
export default
{
  name: 'Menu',
  components:
  {
    SvgIcon,
    IconSelect,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_show_hide: sysShowHide, sys_normal_disable: sysNormalDisable } = this.useDict(
      'sys_show_hide',
      'sys_normal_disable'
    )
    componentData.sysShowHide = sysShowHide
    componentData.sysNormalDisable = sysNormalDisable
    componentData.menuList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.title = ''
    componentData.menuOptions = []
    componentData.isExpandAll = false
    componentData.refreshTable = true
    componentData.originalOrders = {}
    componentData.data = {
      form: {},
      queryParams: {
        menuName: undefined,
        visible: undefined,
      },
      rules: {
        menuName: [
          {
            required: true,
            message: '菜单名称不能为空',
            trigger: 'blur',
          },
        ],
        orderNum: [
          {
            required: true,
            message: '菜单顺序不能为空',
            trigger: 'blur',
          },
        ],
        path: [
          {
            required: true,
            message: '路由地址不能为空',
            trigger: 'blur',
          },
        ],
      },
    }
    return componentData
  },
  computed:
  {
    queryParams:
    {
      /**
       * 读取 queryParams 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.queryParams
      },
      /**
       * 更新 queryParams 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.queryParams = value
      },
    },
    form:
    {
      /**
       * 读取 form 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.form
      },
      /**
       * 更新 form 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.form = value
      },
    },
    rules:
    {
      /**
       * 读取 rules 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.rules
      },
      /**
       * 更新 rules 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.rules = value
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
  },
  methods:
  {
    /**
     * 查询菜单列表
     */
    getList()
    {
      this.loading = true
      listMenu(this.queryParams).then((response) =>
      {
        this.menuList = this.handleTree(response.data, 'menuId')
        this.recordOriginalOrders(this.menuList)
        this.loading = false
      })
    },
    /**
     * 查询菜单下拉树结构
     */
    getTreeselect()
    {
      this.menuOptions = []
      listMenu().then((response) =>
      {
        const menu = {
          menuId: 0,
          menuName: '主类目',
          children: [],
        }
        menu.children = this.handleTree(response.data, 'menuId')
        this.menuOptions.push(menu)
      })
    },
    /**
     * 取消按钮
     */
    cancel()
    {
      this.open = false
      this.reset()
    },
    /**
     * 表单重置
     */
    reset()
    {
      this.form = {
        menuId: undefined,
        parentId: 0,
        menuName: undefined,
        routeName: undefined,
        icon: undefined,
        menuType: 'M',
        orderNum: undefined,
        isFrame: 1,
        isCache: 0,
        visible: '0',
        status: '0',
      }
      this.resetForm('menuRef')
    },
    /**
     * 展示下拉图标
     */
    showSelectIcon()
    {
      this.$refs.iconSelectRef.reset()
    },
    /**
     * 选择图标
     * @param {String} name - 名称
     */
    selected(name)
    {
      this.form.icon = name
    },
    /**
     * 搜索按钮操作
     */
    handleQuery()
    {
      this.getList()
    },
    /**
     * 重置按钮操作
     */
    resetQuery()
    {
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 新增按钮操作
     * @param {Object} row - 行
     */
    handleAdd(row)
    {
      this.reset()
      this.getTreeselect()
      if (row != null && row.menuId)
      {
        this.form.parentId = row.menuId
      }
      else
      {
        this.form.parentId = 0
      }
      this.open = true
      this.title = '添加菜单'
    },
    /**
     * 展开/折叠操作
     */
    toggleExpandAll()
    {
      this.refreshTable = false
      this.isExpandAll = !this.isExpandAll
      nextTick(() =>
      {
        this.refreshTable = true
      })
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async handleUpdate(row)
    {
      this.reset()
      await this.getTreeselect()
      getMenu(row.menuId).then((response) =>
      {
        this.form = response.data
        this.open = true
        this.title = '修改菜单'
      })
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['menuRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.menuId != undefined)
          {
            updateMenu(this.form).then((response) =>
            {
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            addMenu(this.form).then((response) =>
            {
              this.$modal.msgSuccess('新增成功')
              this.open = false
              this.getList()
            })
          }
        }
      })
    },
    /**
     * 递归记录原始排序
     * @param {Array} list - 列表
     */
    recordOriginalOrders(list)
    {
      list.forEach((item) =>
      {
        this.originalOrders[item.menuId] = item.orderNum
        if (item.children && item.children.length)
        {
          this.recordOriginalOrders(item.children)
        }
      })
    },
    /**
     * 保存排序
     */
    handleSaveSort()
    {
      const changedMenuIds = []
      const changedOrderNums = []
      /**
       * 收集Changed
       * @param {Array} list - 列表
       */
      const collectChanged = (list) =>
      {
        list.forEach((item) =>
        {
          if (String(this.originalOrders[item.menuId]) !== String(item.orderNum))
          {
            changedMenuIds.push(item.menuId)
            changedOrderNums.push(item.orderNum)
          }
          if (item.children && item.children.length)
          {
            collectChanged(item.children)
          }
        })
      }
      collectChanged(this.menuList)
      if (changedMenuIds.length === 0)
      {
        this.$modal.msgWarning('未检测到排序修改')
        return
      }
      updateMenuSort({
        menuIds: changedMenuIds.join(','),
        orderNums: changedOrderNums.join(','),
      }).then(() =>
      {
        this.$modal.msgSuccess('排序保存成功')
        this.recordOriginalOrders(this.menuList)
      })
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      this.$modal
        .confirm(`是否确认删除名称为"${row.menuName}"的数据项?`)
        .then(function ()
        {
          return delMenu(row.menuId)
        })
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('删除成功')
        })
        .catch(() =>
        {
        })
    },
    /**
     * 计算组件-标签的显示条件
     * @param {unknown} scope - 模板作用域中的范围
     * @returns {unknown} 模板绑定结果
     */
    getScopeVisible(scope)
    {
      return scope.row.menuType === 'M' && scope.row.isFrame === 0
    },
    /**
     * 计算组件-标签的显示条件
     * @param {unknown} scope - 模板作用域中的范围
     * @returns {unknown} 模板绑定结果
     */
    getScopeVisible2(scope)
    {
      return scope.row.menuType === 'C' && scope.row.isFrame === 0
    },
  },
}
</script>
