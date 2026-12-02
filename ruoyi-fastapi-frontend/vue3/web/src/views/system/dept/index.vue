<template>
  <ManagementList>
    <template #filters>
      <el-form
        :model="queryParams"
        ref="queryRef"
        :inline="true"
        v-show="showSearch"
      >
        <el-form-item
          :label="$t('system:departmentName')"
          prop="deptName"
        >
          <el-input
            v-model="queryParams.deptName"
            :placeholder="$t('system:enterDepartmentName')"
            clearable
            style="width: 200px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item
          :label="$t('system:status')"
          prop="status"
        >
          <el-select
            v-model="queryParams.status"
            :placeholder="$t('system:departmentStatus')"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="dict in sys_normal_disable"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button
            icon="Refresh"
            @click="resetQuery"
            >{{ $t('system:reset') }}</el-button
          >
          <el-button
            type="primary"
            icon="Search"
            @click="handleQuery"
            >{{ $t('system:search') }}</el-button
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
            icon="Plus"
            @click="handleAdd()"
            v-hasPermi="['system:dept:add']"
            >{{ $t('system:add') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="warning"
            plain
            icon="Check"
            @click="handleSaveSort"
            v-hasPermi="['system:dept:edit']"
            >{{ $t('system:saveOrder') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            icon="Sort"
            @click="toggleExpandAll"
            >{{ $t('system:expandCollapse') }}</el-button
          >
        </el-col>
        <right-toolbar
          v-model:showSearch="showSearch"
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
        :label="$t('system:departmentName')"
        width="260"
      ></el-table-column>
      <el-table-column
        prop="orderNum"
        :label="$t('system:order')"
        width="200"
      >
        <template #default="scope">
          <el-input-number
            v-model="scope.row.orderNum"
            controls-position="right"
            :min="0"
            style="width: 88px"
          />
        </template>
      </el-table-column>
      <el-table-column
        prop="status"
        :label="$t('system:status')"
        width="100"
      >
        <template #default="scope">
          <dict-tag
            :options="sys_normal_disable"
            :value="scope.row.status"
          />
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('system:createdAt')"
        align="center"
        prop="createTime"
        width="200"
      >
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('system:actions')"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:dept:edit']"
            >{{ $t('system:edit') }}</el-button
          >
          <el-button
            link
            type="primary"
            icon="Plus"
            @click="handleAdd(scope.row)"
            v-hasPermi="['system:dept:add']"
            >{{ $t('system:add') }}</el-button
          >
          <el-button
            v-if="scope.row.parentId != 0"
            link
            type="primary"
            icon="Delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['system:dept:remove']"
            >{{ $t('system:delete') }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改部门对话框 -->
    <el-dialog
      :title="typeof title === 'function' ? title() : title"
      v-model="open"
      width="600px"
      append-to-body
    >
      <el-form
        ref="deptRef"
        :model="form"
        :rules="rules"
        :validate-on-rule-change="false"
        label-width="auto"
      >
        <el-row>
          <el-col
            :span="24"
            v-if="form.parentId !== 0"
          >
            <el-form-item
              :label="$t('system:parentDepartment')"
              prop="parentId"
            >
              <el-tree-select
                v-model="form.parentId"
                :data="deptOptions"
                :props="{ label: 'deptName', children: 'children' }"
                value-key="deptId"
                :placeholder="$t('system:selectParentDepartment')"
                check-strictly
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('system:departmentName')"
              prop="deptName"
            >
              <el-input
                v-model="form.deptName"
                :placeholder="$t('system:enterDepartmentName')"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('system:displayOrder')"
              prop="orderNum"
            >
              <el-input-number
                v-model="form.orderNum"
                controls-position="right"
                :min="0"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('system:manager')"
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
              :label="$t('system:contactNumber')"
              prop="phone"
            >
              <el-input
                v-model="form.phone"
                :placeholder="$t('system:enterContactNumber')"
                maxlength="11"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('system:email')"
              prop="email"
            >
              <el-input
                v-model="form.email"
                :placeholder="$t('system:enterEmailAddress')"
                maxlength="50"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('system:departmentStatus')">
              <el-radio-group
                :model-value="form.status ?? undefined"
                @update:model-value="
                  (value) => {
                    if (value === '0' || value === '1') form.status = value
                  }
                "
              >
                <el-radio
                  v-for="dict in sys_normal_disable"
                  :key="dict.value"
                  :value="dict.value"
                  >{{ dict.label }}</el-radio
                >
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            @click="submitForm"
            >{{ $t('system:confirm') }}</el-button
          >
          <el-button @click="cancel">{{ $t('system:cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </ManagementList>
</template>

<script setup lang="ts" name="Dept">
import { nextTick, reactive, ref, toRefs, useTemplateRef } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { Dept, DeptQuery } from '@/types/api/system/dept.types'
import modal from '@/plugins/modal'
import { useDict } from '@/utils/dict'
import { handleTree } from '@/utils/ruoyi'
import { t } from '@/i18n/adapter'
import { useLocaleForm } from '@/composables/useLocaleForm'
import {
  listDept,
  getDept,
  delDept,
  addDept,
  updateDept,
  updateDeptSort,
  listDeptExcludeChild,
} from '@/api/system/dept'

type DeptNode = Dept & { children?: DeptNode[] }

const formRef = useTemplateRef<FormInstance>('deptRef')
const queryRef = useTemplateRef<FormInstance>('queryRef')
useLocaleForm(formRef)
const { sys_normal_disable } = useDict('sys_normal_disable')

const deptList = ref<DeptNode[]>([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const title = ref<string | (() => string)>('')
const deptOptions = ref<DeptNode[]>([])
const isExpandAll = ref(true)
const refreshTable = ref(true)
const originalOrders = new Map<number, number | null | undefined>()

const data = reactive<{ form: Dept; queryParams: DeptQuery; rules: FormRules<Dept> }>({
  form: {},
  queryParams: {
    deptName: undefined,
    status: undefined,
  },
  rules: {
    parentId: [
      {
        required: true,
        get message() {
          return t('system:parentDepartmentIsRequired')
        },
        trigger: 'blur',
      },
    ],
    deptName: [
      {
        required: true,
        get message() {
          return t('system:departmentNameIsRequired')
        },
        trigger: 'blur',
      },
    ],
    orderNum: [
      {
        required: true,
        get message() {
          return t('system:displayOrderIsRequired')
        },
        trigger: 'blur',
      },
    ],
    email: [
      {
        type: 'email',
        get message() {
          return t('system:enterAValidEmailAddress')
        },
        trigger: ['blur', 'change'],
      },
    ],
    phone: [
      {
        pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
        get message() {
          return t('system:enterAValidPhoneNumber')
        },
        trigger: 'blur',
      },
    ],
  },
})

const { queryParams, form, rules } = toRefs(data)

/** 查询部门列表 */
function getList() {
  loading.value = true
  listDept(queryParams.value).then((response) => {
    deptList.value = handleTree(response.data, 'deptId')
    recordOriginalOrders(deptList.value)
    loading.value = false
  })
}
/** 取消按钮 */
function cancel() {
  open.value = false
  reset()
}
/** 表单重置 */
function reset() {
  form.value = {
    deptId: undefined,
    parentId: undefined,
    deptName: undefined,
    orderNum: 0,
    leader: undefined,
    phone: undefined,
    email: undefined,
    status: '0',
  }
  formRef.value?.resetFields()
}
/** 搜索按钮操作 */
function handleQuery() {
  getList()
}
/** 重置按钮操作 */
function resetQuery() {
  queryRef.value?.resetFields()
  handleQuery()
}
/** 新增按钮操作 */
function handleAdd(row?: Dept) {
  reset()
  listDept().then((response) => {
    deptOptions.value = handleTree(response.data, 'deptId')
  })
  if (row != undefined) {
    form.value.parentId = row.deptId
  }
  open.value = true
  title.value = () => t('system:addDepartment')
}
/** 展开/折叠操作 */
function toggleExpandAll() {
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  nextTick(() => {
    refreshTable.value = true
  })
}
/** 修改按钮操作 */
function handleUpdate(row: Dept) {
  if (row.deptId == null) return
  const id = row.deptId
  reset()
  listDeptExcludeChild(id).then((response) => {
    deptOptions.value = handleTree(response.data, 'deptId')
  })
  getDept(id).then((response) => {
    form.value = response.data
    open.value = true
    title.value = () => t('system:editDepartment')
  })
}
/** 提交按钮 */
function submitForm() {
  formRef.value?.validate((valid) => {
    if (valid) {
      if (form.value.deptId != undefined) {
        updateDept(form.value).then(() => {
          modal.msgSuccess(t('system:updatedSuccessfully'))
          open.value = false
          getList()
        })
      } else {
        addDept(form.value).then(() => {
          modal.msgSuccess(t('system:addedSuccessfully'))
          open.value = false
          getList()
        })
      }
    }
  })
}

/** 递归记录原始排序 */
function recordOriginalOrders(list: DeptNode[]) {
  list.forEach((item) => {
    if (item.deptId != null) originalOrders.set(item.deptId, item.orderNum)
    if (item.children && item.children.length) {
      recordOriginalOrders(item.children)
    }
  })
}

/** 保存排序 */
function handleSaveSort() {
  const changedDeptIds: number[] = []
  const changedOrderNums: number[] = []
  const collectChanged = (list: DeptNode[]) => {
    list.forEach((item) => {
      if (
        item.deptId != null &&
        item.orderNum != null &&
        originalOrders.get(item.deptId) !== item.orderNum
      ) {
        changedDeptIds.push(item.deptId)
        changedOrderNums.push(item.orderNum)
      }
      if (item.children && item.children.length) {
        collectChanged(item.children)
      }
    })
  }
  collectChanged(deptList.value)
  if (changedDeptIds.length === 0) {
    modal.msgWarning(t('system:theOrderHasNotChanged'))
    return
  }
  updateDeptSort({ deptIds: changedDeptIds.join(','), orderNums: changedOrderNums.join(',') }).then(
    () => {
      modal.msgSuccess(t('system:orderSaved'))
      recordOriginalOrders(deptList.value)
    }
  )
}

/** 删除按钮操作 */
function handleDelete(row: Dept) {
  if (row.deptId == null) return
  const id = row.deptId
  modal
    .confirm(t('system:confirmation.deleteName', { name: row.deptName }))
    .then(function () {
      return delDept(id)
    })
    .then(() => {
      getList()
      modal.msgSuccess(t('system:deletedSuccessfully'))
    })
    .catch(() => {})
}

getList()
</script>
