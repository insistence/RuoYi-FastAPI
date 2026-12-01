<template>
  <i-frame :src="url" />
</template>
<script lang="ts">
import { defineComponent } from 'vue'
import iFrame from '@/components/iFrame/index.vue'
export default defineComponent({
  name: 'Swagger',
  components: { iFrame },
  data() {
    return {
      url: process.env.VUE_APP_BASE_API + '/proxy-docs',
    }
  },
})
</script>
