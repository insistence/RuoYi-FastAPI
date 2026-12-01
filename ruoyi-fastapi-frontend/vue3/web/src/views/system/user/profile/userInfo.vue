<template>
  <el-form
    ref="userRef"
    :model="form"
    :rules="rules"
    :validate-on-rule-change="false"
    label-width="80px"
  >
    <el-form-item
      :label="$t('system:nickname')"
      prop="nickName"
    >
      <el-input
        v-model="form.nickName"
        maxlength="30"
      />
    </el-form-item>
    <el-form-item
      :label="$t('system:phoneNumber')"
      prop="phonenumber"
    >
      <el-input
        v-model="form.phonenumber"
        maxlength="11"
      />
    </el-form-item>
    <el-form-item
      :label="$t('system:email')"
      prop="email"
    >
      <el-input
        v-model="form.email"
        maxlength="50"
      />
    </el-form-item>
    <el-form-item :label="$t('system:genderLabel')">
      <el-radio-group
        :model-value="form.sex ?? undefined"
        @update:model-value="
          (value) => {
            if (value === '0' || value === '1' || value === '2') form.sex = value
          }
        "
      >
        <el-radio value="0">{{ $t('system:male') }}</el-radio>
        <el-radio value="1">{{ $t('system:female') }}</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item>
      <el-button
        type="primary"
        @click="submit"
        >{{ $t('common:save') }}</el-button
      >
      <el-button
        type="danger"
        @click="close"
        >{{ $t('layout:search.close') }}</el-button
      >
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { useLocaleForm } from '@/composables/useLocaleForm'
import type { PropType } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { User, UpdateUserProfile } from '@/types/api/system/user.types'
import modal from '@/plugins/modal'
import tab from '@/plugins/tab'
import { t } from '@/i18n/adapter'
import { updateUserProfile } from '@/api/system/user'

const props = defineProps({
  user: {
    type: Object as PropType<Partial<User>>,
  },
})

const userRef = ref<FormInstance>()
useLocaleForm(userRef)

const form = ref<UpdateUserProfile>({})
const rules = ref<FormRules<UpdateUserProfile>>({
  nickName: [
    {
      required: true,
      get message() {
        return t('system:nicknameIsRequired')
      },
      trigger: 'blur',
    },
  ],
  email: [
    {
      required: true,
      get message() {
        return t('system:emailAddressIsRequired')
      },
      trigger: 'blur',
    },
    {
      type: 'email',
      get message() {
        return t('system:enterAValidEmailAddress')
      },
      trigger: ['blur', 'change'],
    },
  ],
  phonenumber: [
    {
      required: true,
      get message() {
        return t('system:phoneNumberIsRequired')
      },
      trigger: 'blur',
    },
    {
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      get message() {
        return t('system:enterAValidPhoneNumber')
      },
      trigger: 'blur',
    },
  ],
})

/** 提交按钮 */
function submit() {
  userRef.value?.validate((valid) => {
    if (valid) {
      updateUserProfile(form.value).then(() => {
        modal.msgSuccess(t('system:updatedSuccessfully'))
        if (props.user) Object.assign(props.user, form.value)
      })
    }
  })
}

/** 关闭按钮 */
function close() {
  tab.closePage()
}

// 回显当前登录用户信息
watch(
  () => props.user,
  (user) => {
    if (user) {
      form.value = {
        nickName: user.nickName,
        phonenumber: user.phonenumber,
        email: user.email,
        sex: user.sex,
      }
    }
  },
  { immediate: true }
)
</script>
