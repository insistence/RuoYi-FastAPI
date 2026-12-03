<template>
  <el-dropdown
    trigger="click"
    @command="handleSetSize"
  >
    <button
      type="button"
      class="right-menu-item"
      :aria-label="$t('layout:navbar.size')"
      @keydown.enter.prevent
    >
      <svg-icon
        class-name="navbar-icon"
        icon-class="navbar-font-size"
      />
    </button>
    <el-dropdown-menu slot="dropdown">
      <el-dropdown-item
        v-for="item of sizeOptions"
        :key="item.value"
        :disabled="size === item.value"
        :command="item.value"
      >
        {{ item.label }}
      </el-dropdown-item>
    </el-dropdown-menu>
  </el-dropdown>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { Message } from 'element-ui'
import store from '@/store'
export default defineComponent({
  computed: {
    sizeOptions() {
      return [
        { label: this.$t('layout:size.default'), value: 'default' },
        { label: this.$t('layout:size.medium'), value: 'medium' },
        { label: this.$t('layout:size.small'), value: 'small' },
        { label: this.$t('layout:size.mini'), value: 'mini' },
      ]
    },
    size() {
      return store.getters.size
    },
  },
  methods: {
    handleSetSize(size: string) {
      store.dispatch('app/setSize', size)
      Message({
        message: this.$t('system:display.sizeChanged'),
        type: 'success',
      })
    },
  },
})
</script>
