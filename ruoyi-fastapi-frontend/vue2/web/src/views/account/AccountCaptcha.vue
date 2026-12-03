<template>
  <el-form-item
    prop="code"
    :rules="[{ required: true, trigger: 'change', message: $t('auth:login.codeRequired') }]"
    for="account-code"
    :label="$t('auth:login.code')"
  >
    <div class="captcha">
      <el-input
        id="account-code"
        aria-describedby="account-code-error"
        :value="value"
        @input="$emit('input', $event)"
        :placeholder="$t('auth:login.codeRequired')"
        autocomplete="off"
        :aria-label="$t('auth:login.code')"
      >
        <template #prefix><svg-icon icon-class="login-safety-certificate" /></template>
      </el-input>
      <button
        type="button"
        class="captcha-refresh"
        :disabled="disabled"
        :aria-label="$t('auth:captcha.refresh')"
        :title="$t('auth:captcha.refresh')"
        @click="$emit('refresh')"
      >
        <img
          v-if="image"
          :src="image"
          alt=""
        />
        <i
          v-else
          class="el-icon-refresh"
          aria-hidden="true"
        />
      </button>
    </div>
    <span
      class="account-help-reserve"
      aria-hidden="true"
      >{{ $t('auth:login.codeRequired') }}</span
    >
    <template #error="{ error }">
      <span
        id="account-code-error"
        class="el-form-item__error"
        role="alert"
        >{{ error }}</span
      >
    </template>
  </el-form-item>
</template>
<script lang="ts">
import { defineComponent } from 'vue'
import '@/assets/icons/login/login-safety-certificate.svg'
export default defineComponent({
  props: {
    disabled: Boolean,
    value: { type: String, required: true },
    image: { type: String, required: true },
  },
})
</script>

<style scoped>
.captcha {
  display: grid;
  width: 100%;
  grid-template-columns: minmax(0, 1fr) minmax(88px, 28%);
  gap: 12px;
}

.captcha-refresh {
  display: grid;
  min-width: 0;
  height: calc(var(--ui-field-height) + 4px);
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--ui-control-border);
  border-radius: var(--ui-radius-control);
  color: var(--sea-muted);
  background: var(--ui-control-bg);
  cursor: pointer;
  place-items: center;
}

.captcha-refresh:hover {
  border-color: var(--ui-accent-hover);
  background: var(--ui-control-hover);
}

.captcha-refresh img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
