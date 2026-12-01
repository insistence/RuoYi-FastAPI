<template>
  <el-dialog
    :title="$t('files:transferFileValue', { fileName: fileName })"
    v-model="visible"
    width="620px"
    append-to-body
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      :validate-on-rule-change="false"
      label-width="100px"
    >
      <el-form-item
        :label="$t('files:newOwner')"
        prop="ownerUserId"
      >
        <el-select
          v-model="form.ownerUserId"
          filterable
          remote
          clearable
          :loading="userLoading"
          :remote-method="searchUsers"
          @visible-change="(visible) => visible && searchUsers('')"
          @change="handleUserChange"
          :placeholder="$t('files:searchByUsername')"
          style="width: 100%"
        >
          <el-option
            v-for="item in userOptions"
            :key="item.subjectId"
            :label="item.subjectName"
            :value="item.subjectId"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        :label="$t('system:department')"
        prop="deptId"
      >
        <el-tree-select
          v-model="form.deptId"
          :data="deptOptions"
          :props="departmentTreeProps"
          value-key="id"
          :placeholder="$t('files:selectADepartmentLabel')"
          filterable
          clearable
          check-strictly
          :render-after-expand="false"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item :label="$t('files:uploaderPermissions')">
        <el-switch
          :model-value="form.retainUploaderAccess"
          @update:model-value="form.retainUploaderAccess = $event === true"
          :active-text="$t('files:retain')"
          :inactive-text="$t('files:remove')"
        />
        <div class="form-tip">
          {{
            form.retainUploaderAccess
              ? $t('files:theOriginalUploaderKeepsBuiltInDownloadPermissionAMatching')
              : $t('files:theOriginalUploaderLosesDownloadPermissionBasedOnUploaderStatus')
          }}
        </div>
      </el-form-item>
      <el-form-item
        :label="$t('files:transferReason')"
        prop="reason"
      >
        <el-input
          v-model="form.reason"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
          :placeholder="$t('files:enterATransferReason')"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :loading="saving"
          @click="submit"
        >
          {{ $t('system:confirm') }}</el-button
        >
        <el-button @click="visible = false">{{ $t('system:cancel') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import type {
  FileInfoDisplay,
  FileAclSubjectOption,
  TransferFile,
} from '@/types/api/system/file.types'
import type { DeptTree } from '@/types/api/system/dept.types'
import type { FormInstance } from 'element-plus'
import { t } from '@/i18n/adapter'
import { useLocaleForm } from '@/composables/useLocaleForm'
import { getFileAclDeptTree, searchFileAclSubjects, transferFile } from '@/api/system/file'

const emit = defineEmits<{ refresh: [] }>()
const proxy = getCurrentInstance()!.proxy!
useLocaleForm(computed(() => formRef.value))
const visible = ref(false)
const saving = ref(false)
const userLoading = ref(false)
const fileIds = ref('')
const fileName = ref('')
const userOptions = ref<FileAclSubjectOption[]>([])
const deptOptions = ref<DeptTree[]>([])
const formRef = ref<FormInstance>()
const form = reactive<Partial<TransferFile>>({
  ownerUserId: undefined,
  deptId: undefined,
  retainUploaderAccess: true,
  reason: undefined,
})
const rules = {
  ownerUserId: [
    {
      required: true,
      get message() {
        return t('files:selectANewOwner')
      },
      trigger: 'change',
    },
  ],
  deptId: [
    {
      required: true,
      get message() {
        return t('files:selectADepartmentLabel')
      },
      trigger: 'change',
    },
  ],
  reason: [
    {
      required: true,
      get message() {
        return t('files:enterATransferReason')
      },
      trigger: 'blur',
    },
  ],
}

function open(row: FileInfoDisplay | undefined, selectedIds: string[]) {
  const isSingle = row?.fileId
  fileIds.value = isSingle ? row.fileId : selectedIds.join(',')
  fileName.value = isSingle
    ? row.originalName
    : t('files:valueFiles', { length: selectedIds.length })
  Object.assign(form, {
    ownerUserId: undefined,
    deptId: undefined,
    retainUploaderAccess: true,
    reason: undefined,
  })
  userOptions.value = []
  visible.value = true
  nextTick(() => formRef.value?.clearValidate())
  getFileAclDeptTree().then((response) => {
    deptOptions.value = response.data
  })
  searchUsers('')
}

function searchUsers(keyword: string) {
  userLoading.value = true
  searchFileAclSubjects({ subjectType: 'user', keyword })
    .then((response) => {
      userOptions.value = response.data
    })
    .finally(() => {
      userLoading.value = false
    })
}

function handleUserChange(userId: number | undefined) {
  const targetUser = userOptions.value.find((item) => item.subjectId === userId)
  if (targetUser?.deptId) {
    form.deptId = targetUser.deptId
  }
}

function submit() {
  formRef.value?.validate((valid) => {
    const { ownerUserId, deptId, reason } = form
    if (!valid || ownerUserId == null || deptId == null || !reason) return
    saving.value = true
    transferFile(fileIds.value, { ...form, ownerUserId, deptId, reason })
      .then(() => {
        visible.value = false
        emit('refresh')
        proxy.$modal.msgSuccess(t('files:filesTransferredSuccessfully'))
      })
      .finally(() => {
        saving.value = false
      })
  })
}

defineExpose({ open })
const departmentTreeProps = { label: 'label', value: 'id', children: 'children' }
</script>

<style scoped>
.form-tip {
  width: 100%;
  margin-top: 4px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 20px;
}
</style>
