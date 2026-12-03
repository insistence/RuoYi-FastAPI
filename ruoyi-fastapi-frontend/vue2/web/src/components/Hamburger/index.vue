<template>
  <button
    type="button"
    @click="toggleClick"
  >
    <svg-icon
      class-name="navbar-icon"
      :icon-class="isActive ? 'navbar-menu-fold' : 'navbar-menu-unfold'"
    />
  </button>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'Hamburger',
  props: {
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  methods: {
    toggleClick() {
      this.$emit('toggleClick')
    },
  },
})
</script>
