<template>
  <main class="errPage-container">
    <button
      type="button"
      class="pan-back-btn"
      @click="back"
    >
      <el-icon><ArrowLeft /></el-icon>
      {{ $t('layout:error.back') }}
    </button>
    <div class="forbidden-layout">
      <section>
        <h1 class="text-jumbo">{{ $t('layout:error.forbiddenCode') }}</h1>
        <h2>{{ $t('layout:error.forbidden') }}</h2>
        <p>{{ $t('layout:error.forbiddenHint') }}</p>
        <router-link
          class="error-home-link"
          to="/"
          >{{ $t('layout:error.home') }}</router-link
        >
      </section>
      <img
        :src="errImage"
        width="313"
        height="428"
        alt=""
      />
    </div>
  </main>
</template>

<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import errImage from '@/assets/401_images/401.gif'

const route = useRoute()
const router = useRouter()

function back() {
  if ('noGoBack' in route.query) router.push('/')
  else router.back()
}
</script>

<style src="./style.css"></style>
