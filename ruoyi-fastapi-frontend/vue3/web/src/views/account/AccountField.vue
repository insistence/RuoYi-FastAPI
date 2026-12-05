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
        <svg-icon :icon-class="autocomplete === 'username' ? 'user' : 'lock'" />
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
          <svg-icon :icon-class="visible ? 'eye' : 'eye-open'" />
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
