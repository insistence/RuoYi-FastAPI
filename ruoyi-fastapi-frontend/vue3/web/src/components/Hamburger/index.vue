<template>
  <button
    type="button"
    @click="toggleClick"
  >
    <svg-icon :icon-class="isActive ? 'menu-fold' : 'menu-unfold'" />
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
