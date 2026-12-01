<template>
  <div></div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const { params, query } = route
const { path } = params

const target = Array.isArray(path) ? path.join('/') : path
router.replace({ path: '/' + (target ?? ''), query })
</script>
