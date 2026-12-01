<template>
  <el-dropdown
    trigger="click"
    @command="handleSetSize"
  >
    <div>
      <svg-icon
        class-name="size-icon"
        icon-class="size"
      />
    </div>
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
      ;(this as typeof this & { $ELEMENT: { size: string } }).$ELEMENT.size = size
      store.dispatch('app/setSize', size)
      this.refreshView()
      Message({
        message: this.$t('system:display.sizeChanged'),
        type: 'success',
      })
    },
    refreshView() {
      // In order to make the cached page re-rendered
      store.dispatch('tagsView/delAllCachedViews', this.$route)

      const { fullPath } = this.$route

      this.$nextTick(() => {
        this.$router.replace({
          path: '/redirect' + fullPath,
        })
      })
    },
  },
})
</script>
