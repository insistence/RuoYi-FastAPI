<template>
  <el-color-picker
    ref="picker"
    :value="value"
    color-format="hex"
    role="button"
    tabindex="0"
    @keydown.enter.native.prevent="togglePicker"
    @keydown.space.native.prevent="togglePicker"
    @change="$emit('change', $event)"
  />
</template>
<script lang="ts">
import Vue, { defineComponent } from 'vue'
export default defineComponent({
  props: { value: { type: String, required: true } },
  methods: {
    togglePicker() {
      const picker = this.$refs.picker as Vue & { handleTrigger(): void }
      picker.handleTrigger()
    },
  },
})
</script>
