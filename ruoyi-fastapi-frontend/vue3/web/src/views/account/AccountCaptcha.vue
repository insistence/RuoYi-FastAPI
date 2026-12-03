<template>
  <el-form-item
    prop="code"
    :for="login ? 'login-code' : undefined"
    :label="$t('auth:login.code')"
  >
    <div class="captcha">
      <el-input
        :id="login ? 'login-code' : undefined"
        :aria-describedby="login ? 'login-code-error' : undefined"
        v-model="code"
        :placeholder="$t(login ? 'auth:login.codeRequired' : 'auth:login.code')"
        autocomplete="off"
        :aria-label="$t('auth:login.code')"
      >
        <template
          v-if="login"
          #prefix
          ><SafetyCertificateOutlined aria-hidden="true"
        /></template>
      </el-input>
      <button
        type="button"
        class="captcha-refresh"
        :aria-label="$t('auth:captcha.refresh')"
        :title="$t('auth:captcha.refresh')"
        @click="$emit('refresh')"
      >
        <img
          v-if="image"
          :src="image"
          alt=""
        />
        <el-icon v-else><Refresh /></el-icon>
      </button>
    </div>
    <span
      v-if="login"
      class="login-help-reserve"
      aria-hidden="true"
      >{{ $t('auth:login.codeRequired') }}</span
    >
    <template
      v-if="login"
      #error="{ error }"
    >
      <span
        id="login-code-error"
        class="el-form-item__error"
        role="alert"
        >{{ error }}</span
      >
    </template>
  </el-form-item>
</template>

<script setup lang="ts">
import { SafetyCertificateOutlined } from '@ant-design/icons-vue'

defineProps<{ image: string; login?: boolean }>()
defineEmits<{ refresh: [] }>()
const code = defineModel<string>({ required: true })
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
  height: calc(var(--ui-control-height) + 8px);
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--ui-control-border);
  border-radius: var(--el-border-radius-base);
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
