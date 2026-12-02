<template>
  <el-color-picker
    :value="value"
    :predefine="colors"
    color-format="hex"
    @change="$emit('change', $event)"
  />
</template>
<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  props: { value: { type: String, required: true } },
  data() {
    return { colors: ['#2563eb', '#409eff', '#4f46e5', '#7c3aed', '#b91c1c', '#0f766e', '#334155'] }
  },
})
</script>
