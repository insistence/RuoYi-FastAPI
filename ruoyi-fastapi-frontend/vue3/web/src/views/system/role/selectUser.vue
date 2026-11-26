<template>
  <!-- 授权用户 -->
  <el-dialog
    :title="$t('system:selectUsers')"
    v-model="visible"
    width="800px"
    top="5vh"
    append-to-body
  >
    <el-form
      :model="queryParams"
      ref="queryRef"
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
          style="width: 180px"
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
          style="width: 180px"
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
    <el-row>
      <el-table
        @row-click="clickRow"
        ref="refTable"
        :data="userList"
        @selection-change="handleSelectionChange"
        height="260px"
      >
        <el-table-column
          type="selection"
          width="55"
        ></el-table-column>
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
      </el-table>
      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </el-row>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          @click="handleSelectUser"
          >{{ $t('system:confirm') }}</el-button
        >
        <el-button @click="visible = false">{{ $t('system:cancel') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts" name="SelectUser">
import type { FormInstance, TableInstance } from 'element-plus'
import type { User, UserRolePageQuery } from '@/types/api/system/user.types'
import modal from '@/plugins/modal'
import { useDict } from '@/utils/dict'
import { t } from '@/i18n/adapter'
import { authUserSelectAll, unallocatedUserList } from '@/api/system/role'

const props = defineProps({
  roleId: Number,
})

const { sys_normal_disable } = useDict('sys_normal_disable')

const refTable = ref<TableInstance>()
const queryRef = ref<FormInstance>()
const userList = ref<User[]>([])
const visible = ref(false)
const total = ref(0)
const userIds = ref<number[]>([])

const queryParams = reactive<UserRolePageQuery & { pageNum: number; pageSize: number }>({
  pageNum: 1,
  pageSize: 10,
  roleId: undefined,
  userName: undefined,
  phonenumber: undefined,
})

// 显示弹框
function show() {
  if (!Number.isFinite(props.roleId)) return
  queryParams.roleId = props.roleId
  getList()
  visible.value = true
}
/**选择行 */
function clickRow(row: User) {
  refTable.value?.toggleRowSelection(row)
}
// 多选框选中数据
function handleSelectionChange(selection: User[]) {
  userIds.value = selection.map((item) => item.userId)
}
// 查询表数据
function getList() {
  unallocatedUserList(queryParams).then((res) => {
    userList.value = res.rows
    total.value = res.total
  })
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
const emit = defineEmits<{ ok: [] }>()
/** 选择授权用户操作 */
function handleSelectUser() {
  const roleId = queryParams.roleId
  if (roleId == null || !Number.isFinite(roleId)) return
  const uIds = userIds.value.join(',')
  if (uIds == '') {
    modal.msgError(t('system:selectUsersToAssign'))
    return
  }
  authUserSelectAll({ roleId: roleId, userIds: uIds }).then((res) => {
    modal.msgSuccess(res.msg)
    visible.value = false
    emit('ok')
  })
}

defineExpose({
  show,
})
</script>
