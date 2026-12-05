<template>
  <a
    href="https://docs.insistence.tech/"
    target="_blank"
    rel="noopener noreferrer"
    :aria-label="$t('layout:navbar.docs')"
  >
    <QuestionCircleOutlined aria-hidden="true" />
  </a>
</template>

<script setup lang="ts">
import { QuestionCircleOutlined } from '@ant-design/icons-vue'
</script>
