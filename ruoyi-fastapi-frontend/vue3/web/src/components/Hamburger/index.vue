<template>
  <button
    type="button"
    @click="toggleClick"
  >
    <MenuFoldOutlined
      v-if="isActive"
      aria-hidden="true"
    />
    <MenuUnfoldOutlined
      v-else
      aria-hidden="true"
    />
  </button>
</template>

<script lang="ts" setup>
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons-vue'

defineProps({
  isActive: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits<{ toggleClick: [] }>()
const toggleClick = () => {
  emit('toggleClick')
}
</script>
