<template>
  <main class="errPage-container">
    <button
      type="button"
      class="pan-back-btn"
      @click="back"
    >
      <i
        class="el-icon-back"
        aria-hidden="true"
      />
      {{ $t('layout:error.back') }}
    </button>
    <div class="forbidden-layout">
      <section>
        <h1 class="text-jumbo">{{ $t('common:401Error') }}</h1>
        <h2>{{ $t('layout:error.forbidden') }}</h2>
        <p>{{ $t('layout:error.forbiddenHint') }}</p>
        <router-link
          class="error-home-link"
          to="/"
          >{{ $t('layout:error.home') }}</router-link
        >
      </section>
      <img
        :src="errGif"
        width="313"
        height="428"
        alt=""
      />
    </div>
  </main>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import errGif from '@/assets/401_images/401.gif'

export default defineComponent({
  name: 'Page401',
  data() {
    return {
      errGif,
    }
  },
  methods: {
    back() {
      if ('noGoBack' in this.$route.query) {
        this.$router.push({ path: '/' })
      } else {
        this.$router.go(-1)
      }
    },
  },
})
</script>

<style src="./style.css"></style>
