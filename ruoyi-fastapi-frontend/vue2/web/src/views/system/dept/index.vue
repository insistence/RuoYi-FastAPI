<template>
  <management-list>
    <template #filters>
      <el-form
        :validate-on-rule-change="false"
        :model="queryParams"
        ref="queryForm"
        size="small"
        :inline="true"
        v-show="showSearch"
      >
        <el-form-item
          :label="$t('system:dept.name')"
          prop="deptName"
        >
          <el-input
            v-model="queryParams.deptName"
            :placeholder="$t('system:dept.enterADepartmentName')"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>
        <el-form-item
          :label="$t('common:status')"
          prop="status"
        >
          <el-select
            v-model="queryParams.status"
            :placeholder="$t('system:dept.status')"
            clearable
          >
            <el-option
              v-for="dict in dict.type.sys_normal_disable"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            icon="el-icon-search"
            size="mini"
            @click="handleQuery"
            >{{ $t('common:search') }}</el-button
          >
          <el-button
            icon="el-icon-refresh"
            size="mini"
            @click="resetQuery"
            >{{ $t('common:reset') }}</el-button
          >
        </el-form-item>
      </el-form>
    </template>
    <template #actions>
      <el-row
        :gutter="10"
        class="mb8"
      >
        <el-col :span="1.5">
          <el-button
            type="primary"
            plain
            icon="el-icon-plus"
            size="mini"
            @click="handleAdd"
            v-hasPermi="['system:dept:add']"
            >{{ $t('common:add') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="warning"
            plain
            icon="el-icon-check"
            size="mini"
            @click="handleSaveSort"
            v-hasPermi="['system:dept:edit']"
            >{{ $t('system:dept.saveSortOrder') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            icon="el-icon-sort"
            size="mini"
            @click="toggleExpandAll"
            >{{ $t('common:expandCollapse') }}</el-button
          >
        </el-col>
        <right-toolbar
          :showSearch.sync="showSearch"
          @queryTable="getList"
        ></right-toolbar>
      </el-row>
    </template>
    <el-table
      v-if="refreshTable"
      v-loading="loading"
      :data="deptList"
      row-key="deptId"
      :default-expand-all="isExpandAll"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
    >
      <el-table-column
        prop="deptName"
        :label="$t('system:dept.name')"
        width="260"
      ></el-table-column>
      <el-table-column
        prop="orderNum"
        :label="$t('common:sort')"
        width="200"
      >
        <template #default="scope">
          <el-input-number
            v-model="scope.row.orderNum"
            controls-position="right"
            :min="0"
            size="mini"
            style="width: 88px"
          />
        </template>
      </el-table-column>
      <el-table-column
        prop="status"
        :label="$t('common:status')"
        width="100"
      >
        <template #default="scope">
          <dict-tag
            :options="dict.type.sys_normal_disable"
            :value="scope.row.status"
          />
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('common:createdTime')"
        align="center"
        prop="createTime"
        width="200"
      >
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('common:actions')"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template #default="scope">
          <el-button
            size="mini"
            type="text"
            data-action-tone="success"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:dept:edit']"
            >{{ $t('common:edit') }}</el-button
          >
          <el-button
            size="mini"
            type="text"
            icon="el-icon-plus"
            @click="handleAdd(scope.row)"
            v-hasPermi="['system:dept:add']"
            >{{ $t('common:add') }}</el-button
          >
          <el-button
            v-if="scope.row.parentId != 0"
            size="mini"
            type="text"
            data-action-tone="danger"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['system:dept:remove']"
            >{{ $t('common:delete') }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <template #dialogs>
      <el-dialog
        :title="$t(titleKey)"
        :visible.sync="open"
        width="600px"
        append-to-body
      >
        <el-form
          :validate-on-rule-change="false"
          ref="form"
          :model="form"
          :rules="rules"
          label-width="80px"
        >
          <el-row>
            <el-col
              :span="24"
              v-if="form.parentId !== 0"
            >
              <el-form-item
                :label="$t('system:dept.parent')"
                prop="parentId"
              >
                <treeselect
                  v-model="form.parentId"
                  :options="deptOptions"
                  :normalizer="normalizer"
                  :placeholder="$t('system:selectParentDepartment')"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item
                :label="$t('system:dept.name')"
                prop="deptName"
              >
                <el-input
                  v-model="form.deptName"
                  :placeholder="$t('system:dept.enterADepartmentName')"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item
                :label="$t('system:dept.order')"
                prop="orderNum"
              >
                <el-input-number
                  v-model="form.orderNum"
                  controls-position="right"
                  :min="0"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item
                :label="$t('system:dept.leader')"
                prop="leader"
              >
                <el-input
                  v-model="form.leader"
                  :placeholder="$t('system:enterManagerName')"
                  maxlength="20"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item
                :label="$t('system:dept.phone')"
                prop="phone"
              >
                <el-input
                  v-model="form.phone"
                  :placeholder="$t('system:enterContactNumber')"
                  maxlength="11"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item
                :label="$t('system:user.email')"
                prop="email"
              >
                <el-input
                  v-model="form.email"
                  :placeholder="$t('system:user.emailPlaceholder')"
                  maxlength="50"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('system:dept.status')">
                <el-radio-group v-model="form.status">
                  <el-radio
                    v-for="dict in dict.type.sys_normal_disable"
                    :key="dict.value"
                    :label="dict.value"
                    >{{ dict.label }}</el-radio
                  >
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <div
          slot="footer"
          class="dialog-footer"
        >
          <el-button
            type="primary"
            @click="submitForm"
            >{{ $t('common:confirm') }}</el-button
          >
          <el-button @click="cancel">{{ $t('common:cancel') }}</el-button>
        </div>
      </el-dialog>
    </template>
  </management-list>
</template>

<script lang="ts">
import type { ElForm } from 'element-ui/types/form'
import type { Dept, DeptQuery } from '@/types/api/system/dept.types'
type DeptNode = Dept & { children?: DeptNode[] }

import { defineComponent } from 'vue'
import { t } from '@/i18n/adapter'

import {
  listDept,
  getDept,
  delDept,
  addDept,
  updateDept,
  updateDeptSort,
  listDeptExcludeChild,
} from '@/api/system/dept'
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'

export default defineComponent({
  name: 'Dept',
  dicts: ['sys_normal_disable'],
  components: { Treeselect },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 显示搜索条件
      showSearch: true,
      // 表格树数据
      deptList: [] as DeptNode[],
      // 部门树选项
      deptOptions: [] as DeptNode[],
      // 弹出层标题
      titleKey: 'system:addDepartment',
      // 是否显示弹出层
      open: false,
      // 是否展开，默认全部展开
      isExpandAll: true,
      // 重新渲染表格状态
      refreshTable: true,
      // 记录原始排序，用于对比变更
      originalOrders: {} as Record<number, number | null | undefined>,
      // 查询参数
      queryParams: {
        deptName: undefined,
        status: undefined,
      } as DeptQuery,
      // 表单参数
      form: {} as Dept & { parentName?: string | null },
      // 表单校验
      rules: {
        parentId: [
          {
            required: true,
            message: () => t('system:parentDepartmentIsRequired'),
            trigger: 'blur',
          },
        ],
        deptName: [
          { required: true, message: () => t('system:departmentNameIsRequired'), trigger: 'blur' },
        ],
        orderNum: [
          { required: true, message: () => t('system:displayOrderIsRequired'), trigger: 'blur' },
        ],
        email: [
          {
            type: 'email',
            message: () => t('system:dept.enterAValidEmailAddress'),
            trigger: ['blur', 'change'],
          },
        ],
        phone: [
          {
            pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
            message: () => t('system:user.phoneInvalid'),
            trigger: 'blur',
          },
        ],
      },
    }
  },
  created() {
    this.getList()
  },
  methods: {
    /** 查询部门列表 */
    getList() {
      this.loading = true
      listDept(this.queryParams).then((response) => {
        this.deptList = this.handleTree(response.data, 'deptId')
        // 记录原始排序值
        this.recordOriginalOrders(this.deptList)
        this.loading = false
      })
    },
    /** 转换部门数据结构 */
    normalizer(node: DeptNode) {
      if (node.children && !node.children.length) {
        delete node.children
      }
      return {
        id: node.deptId,
        label: node.deptName,
        children: node.children,
      }
    },
    // 取消按钮
    cancel() {
      this.open = false
      this.reset()
    },
    // 表单重置
    reset() {
      this.form = {
        deptId: undefined,
        parentId: undefined,
        deptName: undefined,
        orderNum: undefined,
        leader: undefined,
        phone: undefined,
        email: undefined,
        status: '0',
      }
      this.resetForm('form')
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.getList()
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm('queryForm')
      this.handleQuery()
    },
    /** 新增按钮操作 */
    handleAdd(row?: Dept) {
      this.reset()
      if (row != undefined) {
        this.form.parentId = row.deptId
      }
      this.open = true
      this.titleKey = 'system:addDepartment'
      listDept().then((response) => {
        this.deptOptions = this.handleTree(response.data, 'deptId')
      })
    },
    /** 展开/折叠操作 */
    toggleExpandAll() {
      this.refreshTable = false
      this.isExpandAll = !this.isExpandAll
      this.$nextTick(() => {
        this.refreshTable = true
      })
    },
    /** 修改按钮操作 */
    handleUpdate(row: Dept) {
      const { deptId } = row
      if (deptId == null) return
      this.reset()
      getDept(deptId).then((response) => {
        this.form = response.data
        this.open = true
        this.titleKey = 'system:editDepartment'
        listDeptExcludeChild(deptId).then((response) => {
          this.deptOptions = this.handleTree(response.data, 'deptId')
          if (this.deptOptions.length == 0) {
            const noResultsOptions = {
              deptId: this.form.parentId,
              deptName: this.form.parentName,
              children: [],
            }
            this.deptOptions.push(noResultsOptions)
          }
        })
      })
    },
    /** 提交按钮 */
    submitForm() {
      ;(this.$refs.form as ElForm).validate((valid) => {
        if (valid) {
          if (this.form.deptId != undefined) {
            updateDept(this.form).then(() => {
              this.$modal.msgSuccess(t('common:updateSuccess'))
              this.open = false
              this.getList()
            })
          } else {
            addDept(this.form).then(() => {
              this.$modal.msgSuccess(t('common:addSuccess'))
              this.open = false
              this.getList()
            })
          }
        }
      })
    },
    /** 递归记录原始排序 */
    recordOriginalOrders(list: DeptNode[]) {
      list.forEach((item) => {
        if (item.deptId != null) this.originalOrders[item.deptId] = item.orderNum
        if (item.children && item.children.length) {
          this.recordOriginalOrders(item.children)
        }
      })
    },
    /** 保存排序 */
    handleSaveSort() {
      const changedDeptIds: number[] = []
      const changedOrderNums: number[] = []
      const collectChanged = (list: DeptNode[]) => {
        list.forEach((item) => {
          if (
            item.deptId != null &&
            item.orderNum != null &&
            String(this.originalOrders[item.deptId]) !== String(item.orderNum)
          ) {
            changedDeptIds.push(item.deptId)
            changedOrderNums.push(item.orderNum)
          }
          if (item.children && item.children.length) {
            collectChanged(item.children)
          }
        })
      }
      collectChanged(this.deptList)
      if (changedDeptIds.length === 0) {
        this.$modal.msgWarning(t('system:dept.noSortOrderChangesDetected'))
        return
      }
      updateDeptSort({
        deptIds: changedDeptIds.join(','),
        orderNums: changedOrderNums.join(','),
      }).then(() => {
        this.$modal.msgSuccess(t('system:dept.sortOrderSaved'))
        this.recordOriginalOrders(this.deptList)
      })
    },
    /** 删除按钮操作 */
    handleDelete(row: Dept) {
      const { deptId } = row
      if (deptId == null) return
      this.$modal
        .confirm(t('system:confirmation.deleteValue', { value0: row.deptName }))
        .then(function () {
          return delDept(deptId)
        })
        .then(() => {
          this.getList()
          this.$modal.msgSuccess(t('common:deleteSuccess'))
        })
        .catch(() => {})
    },
  },
})
</script>
