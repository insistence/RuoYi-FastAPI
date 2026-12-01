<template>
  <!-- <i-frame :src="url" /> -->
  <div>
    <div>{{ $t('monitor:messages.dataMonitoring') }}</div>
  </div>
</template>
<script lang="ts">
import { defineComponent } from 'vue'
import iFrame from '@/components/iFrame/index.vue'
export default defineComponent({
  name: 'Druid',
  components: { iFrame },
  data() {
    return {
      url: process.env.VUE_APP_BASE_API + '/druid/login.html',
    }
  },
})
</script>
