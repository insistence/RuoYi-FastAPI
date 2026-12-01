<template>
  <div class="app-container">
    <h4 class="form-header h4">{{ $t('system:basicInformation') }}</h4>
    <el-form
      :model="form"
      label-width="80px"
    >
      <el-row>
        <el-col
          :span="8"
          :offset="2"
        >
          <el-form-item
            :label="$t('system:nickname')"
            prop="nickName"
          >
            <el-input
              v-model="form.nickName"
              disabled
            />
          </el-form-item>
        </el-col>
        <el-col
          :span="8"
          :offset="2"
        >
          <el-form-item
            :label="$t('system:loginAccount')"
            prop="userName"
          >
            <el-input
              v-model="form.userName"
              disabled
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <h4 class="form-header h4">{{ $t('system:roleInformation') }}</h4>
    <el-table
      v-loading="loading"
      :row-key="getRowKey"
      @row-click="clickRow"
      ref="roleRef"
      @selection-change="handleSelectionChange"
      :data="roles.slice((pageNum - 1) * pageSize, pageNum * pageSize)"
    >
      <el-table-column
        :label="$t('system:noLabel')"
        width="55"
        type="index"
        align="center"
      >
        <template #default="scope">
          <span>{{ (pageNum - 1) * pageSize + scope.$index + 1 }}</span>
        </template>
      </el-table-column>
      <el-table-column
        type="selection"
        :reserve-selection="true"
        :selectable="checkSelectable"
        width="55"
      ></el-table-column>
      <el-table-column
        :label="$t('system:roleID')"
        align="center"
        prop="roleId"
      />
      <el-table-column
        :label="$t('system:roleName')"
        align="center"
        prop="roleName"
      />
      <el-table-column
        :label="$t('system:permissionString')"
        align="center"
        prop="roleKey"
      />
      <el-table-column
        :label="$t('system:createdAt')"
        align="center"
        prop="createTime"
        width="180"
      >
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="pageNum"
      v-model:limit="pageSize"
    />

    <el-form label-width="100px">
      <div style="text-align: center; margin-left: -120px; margin-top: 30px">
        <el-button
          type="primary"
          @click="submitForm()"
          >{{ $t('system:submit') }}</el-button
        >
        <el-button @click="close()">{{ $t('layout:error.back') }}</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts" name="AuthRole">
import type { TableInstance } from 'element-plus'
import type { User, SelectedRole } from '@/types/api/system/user.types'
import modal from '@/plugins/modal'
import tab from '@/plugins/tab'
import { t } from '@/i18n/adapter'
import { getAuthRole, updateAuthRole } from '@/api/system/user'

const route = useRoute()
const roleRef = ref<TableInstance>()

const loading = ref(true)
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const roleIds = ref<number[]>([])
const roles = ref<SelectedRole[]>([])
const form = ref<Partial<User>>({})

/** 单击选中行数据 */
function clickRow(row: SelectedRole) {
  if (checkSelectable(row)) {
    roleRef.value?.toggleRowSelection(row)
  }
}

/** 多选框选中数据 */
function handleSelectionChange(selection: SelectedRole[]) {
  roleIds.value = selection.map((item) => item.roleId).filter((id) => id != null)
}

/** 保存选中的数据编号 */
function getRowKey(row: SelectedRole) {
  return String(row.roleId ?? row.roleKey)
}

// 检查角色状态
function checkSelectable(row: SelectedRole) {
  return row.status === '0' ? true : false
}

/** 关闭按钮 */
function close() {
  const obj = { path: '/system/user' }
  tab.closeOpenPage(obj)
}

/** 提交按钮 */
function submitForm() {
  const userId = form.value.userId
  if (userId == null) return
  const rIds = roleIds.value.join(',')
  updateAuthRole({ userId: userId, roleIds: rIds }).then(() => {
    modal.msgSuccess(t('system:authorizedSuccessfully'))
    close()
  })
}

;(() => {
  const userId = route.params && route.params.userId
  if (typeof userId === 'string') {
    loading.value = true
    getAuthRole(userId).then((response) => {
      form.value = response.user ?? {}
      roles.value = response.roles.filter((role) => role !== null)
      total.value = roles.value.length
      nextTick(() => {
        roles.value.forEach((row) => {
          if (row.flag) {
            roleRef.value?.toggleRowSelection(row)
          }
        })
      })
      loading.value = false
    })
  }
})()
</script>
