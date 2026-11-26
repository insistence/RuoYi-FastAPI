<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryRef"
      v-show="showSearch"
      :inline="true"
    >
      <el-form-item
        :label="$t('system:userName')"
        prop="userName"
      >
        <el-input
          v-model="queryParams.userName"
          :placeholder="$t('system:enterUserName')"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item
        :label="$t('system:phoneNumber')"
        prop="phonenumber"
      >
        <el-input
          v-model="queryParams.phonenumber"
          :placeholder="$t('system:enterPhoneNumber')"
          clearable
          style="width: 240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          @click="handleQuery"
          >{{ $t('system:search') }}</el-button
        >
        <el-button
          icon="Refresh"
          @click="resetQuery"
          >{{ $t('system:reset') }}</el-button
        >
      </el-form-item>
    </el-form>

    <el-row
      :gutter="10"
      class="mb8"
    >
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="openSelectUser"
          v-hasPermi="['system:role:add']"
          >{{ $t('system:addUser') }}</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="CircleClose"
          :disabled="multiple"
          @click="cancelAuthUserAll"
          v-hasPermi="['system:role:remove']"
          >{{ $t('system:revokeSelectedAuthorizations') }}</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Close"
          @click="handleClose"
          >{{ $t('layout:search.close') }}</el-button
        >
      </el-col>
      <right-toolbar
        v-model:showSearch="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="userList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        width="55"
        align="center"
      />
      <el-table-column
        :label="$t('system:userName')"
        prop="userName"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        :label="$t('system:nickname')"
        prop="nickName"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        :label="$t('system:email')"
        prop="email"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        :label="$t('system:phone')"
        prop="phonenumber"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        :label="$t('system:status')"
        align="center"
        prop="status"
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
        width="180"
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
            icon="CircleClose"
            @click="cancelAuthUser(scope.row)"
            v-hasPermi="['system:role:remove']"
            >{{ $t('system:revokeAuthorization') }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <select-user
      ref="selectRef"
      :roleId="queryParams.roleId ?? undefined"
      @ok="handleQuery"
    />
  </div>
</template>

<script setup lang="ts" name="AuthUser">
import type { FormInstance } from 'element-plus'
import type { User, UserRow, UserRolePageQuery } from '@/types/api/system/user.types'
import modal from '@/plugins/modal'
import { useDict } from '@/utils/dict'
import { t } from '@/i18n/adapter'
import selectUser from './selectUser.vue'
import tab from '@/plugins/tab'
import { allocatedUserList, authUserCancel, authUserCancelAll } from '@/api/system/role'

const route = useRoute()
const { sys_normal_disable } = useDict('sys_normal_disable')

const selectRef = ref<InstanceType<typeof selectUser>>()
const queryRef = ref<FormInstance>()
const userList = ref<User[]>([])
const loading = ref(true)
const showSearch = ref(true)
const multiple = ref(true)
const total = ref(0)
const userIds = ref<number[]>([])

const queryParams = reactive<UserRolePageQuery & { pageNum: number; pageSize: number }>({
  pageNum: 1,
  pageSize: 10,
  roleId: typeof route.params.roleId === 'string' ? Number(route.params.roleId) : undefined,
  userName: undefined,
  phonenumber: undefined,
})

/** 查询授权用户列表 */
function getList() {
  if (!Number.isFinite(queryParams.roleId)) return
  loading.value = true
  allocatedUserList(queryParams).then((response) => {
    userList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}
// 返回按钮
function handleClose() {
  const obj = { path: '/system/role' }
  tab.closeOpenPage(obj)
}
/** 搜索按钮操作 */
function handleQuery() {
  queryParams.pageNum = 1
  getList()
}
/** 重置按钮操作 */
function resetQuery() {
  queryRef.value?.resetFields()
  handleQuery()
}
// 多选框选中数据
function handleSelectionChange(selection: User[]) {
  userIds.value = selection.map((item) => item.userId)
  multiple.value = !selection.length
}
/** 打开授权用户表弹窗 */
function openSelectUser() {
  selectRef.value?.show()
}
/** 取消授权按钮操作 */
function cancelAuthUser(row: UserRow) {
  const roleId = queryParams.roleId
  const userId = row.userId
  if (userId == null || roleId == null || !Number.isFinite(roleId)) return
  modal
    .confirm(t('system:confirmation.revokeUser', { name: row.userName }))
    .then(function () {
      return authUserCancel({ userId, roleId })
    })
    .then(() => {
      getList()
      modal.msgSuccess(t('system:authorizationRevoked'))
    })
    .catch(() => {})
}
/** 批量取消授权按钮操作 */
function cancelAuthUserAll() {
  const roleId = queryParams.roleId
  if (roleId == null || !Number.isFinite(roleId)) return
  const uIds = userIds.value.join(',')
  modal
    .confirm(t('system:revokeAuthorizationForTheSelectedUsers'))
    .then(function () {
      return authUserCancelAll({ roleId: roleId, userIds: uIds })
    })
    .then(() => {
      getList()
      modal.msgSuccess(t('system:authorizationRevoked'))
    })
    .catch(() => {})
}

getList()
</script>
