<template>
  <el-form-item
    :prop="name"
    :for="id"
    :label="label"
    :rules="rules"
  >
    <el-input
      v-model="value"
      :id="id"
      :aria-describedby="id + '-error'"
      :type="autocomplete === 'username' || visible ? 'text' : 'password'"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      @blur="$emit('blur')"
    >
      <template #prefix>
        <UserOutlined
          v-if="autocomplete === 'username'"
          aria-hidden="true"
        />
        <LockOutlined
          v-else
          aria-hidden="true"
        />
      </template>
      <template
        v-if="autocomplete !== 'username'"
        #suffix
      >
        <button
          type="button"
          class="password-visibility"
          :aria-label="$t(visible ? 'auth:login.hidePassword' : 'auth:login.showPassword')"
          :aria-pressed="visible ? 'true' : 'false'"
          :disabled="disabled"
          @mousedown.prevent
          @click="visible = !visible"
        >
          <EyeInvisibleOutlined
            v-if="visible"
            aria-hidden="true"
          /><EyeOutlined
            v-else
            aria-hidden="true"
          />
        </button>
      </template>
    </el-input>
    <div
      class="account-help-reserve"
      aria-hidden="true"
    >
      <span
        v-for="(rule, index) in rules"
        :key="index"
        >{{ typeof rule.message === 'function' ? rule.message() : rule.message }}</span
      >
    </div>
    <template #error="{ error }">
      <span
        :id="id + '-error'"
        class="el-form-item__error"
        role="alert"
        >{{ error }}</span
      >
    </template>
  </el-form-item>
</template>

<script setup lang="ts">
import {
  EyeInvisibleOutlined,
  EyeOutlined,
  LockOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'
import type { FormItemRule } from 'element-plus'

defineProps<{
  id: string
  name: string
  label: string
  placeholder: string
  autocomplete: 'username' | 'current-password' | 'new-password'
  rules: FormItemRule[]
  disabled?: boolean
}>()
defineEmits<{ blur: [] }>()
const value = defineModel<string>({ required: true })
const visible = ref(false)
</script>
