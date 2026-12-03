<template>
  <el-form-item
    :prop="name"
    :for="id"
    :label="label"
    :rules="rules"
  >
    <el-input
      :value="value"
      @input="$emit('input', $event)"
      :id="id"
      :aria-describedby="id + '-error'"
      :type="autocomplete === 'username' || visible ? 'text' : 'password'"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="disabled"
      @blur="$emit('blur')"
    >
      <template #prefix>
        <svg-icon :icon-class="autocomplete === 'username' ? 'login-user' : 'login-lock'" />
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
          <svg-icon :icon-class="visible ? 'login-eye-invisible' : 'login-eye'" />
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

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import '@/assets/icons/login/login-user.svg'
import '@/assets/icons/login/login-lock.svg'
import '@/assets/icons/login/login-eye.svg'
import '@/assets/icons/login/login-eye-invisible.svg'

export default defineComponent({
  props: {
    id: { type: String, required: true },
    name: { type: String, required: true },
    label: { type: String, required: true },
    placeholder: { type: String, required: true },
    autocomplete: { type: String, required: true },
    value: { type: String, required: true },
    rules: { type: Array as PropType<{ message?: string | (() => string) }[]>, required: true },
    disabled: Boolean,
  },
  data: () => ({ visible: false }),
})
</script>
