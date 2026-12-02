<template>
  <button
    type="button"
    @click="toggleClick"
  >
    <el-icon class="hamburger">
      <Fold v-if="isActive" />
      <Expand v-else />
    </el-icon>
  </button>
</template>

<script lang="ts" setup>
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

<style scoped>
.hamburger {
  font-size: 18px;
}
</style>
