<template>
  <div
    class="sidebar-logo-container"
    :class="{ collapse }"
  >
    <router-link
      class="sidebar-logo-link"
      to="/"
      :aria-label="title"
      :title="title"
    >
      <span class="logo-mark"
        ><img
          :src="logo"
          alt=""
          class="sidebar-logo"
      /></span>
      <span
        v-if="!collapse"
        class="sidebar-title"
        >{{ title }}</span
      >
    </router-link>
  </div>
</template>

<script lang="ts" setup>
import logo from '@/assets/logo/logo.png'

defineProps<{ collapse: boolean }>()
const title = import.meta.env.VITE_APP_TITLE
</script>

<style lang="scss" scoped>
.sidebar-logo-container {
  color: var(--shell-brand-text, var(--el-text-color-primary));
  min-width: 0;
  flex-shrink: 0;
}

.sidebar-logo-link {
  display: flex;
  min-width: 0;
  height: var(--shell-navbar-height, 58px);
  align-items: center;
  gap: 11px;
  padding: 0 22px;
  color: inherit;

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: -3px;
  }
}

.logo-mark {
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  background: transparent;
}

.sidebar-logo {
  display: block;
  width: 30px;
  height: 30px;
}

.sidebar-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.025em;
}

.collapse .sidebar-logo-link {
  padding: 0;
  justify-content: center;
}
</style>
