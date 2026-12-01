<template>
  <transition-group
    name="fade-transform"
    mode="out-in"
  >
    <inner-link
      v-for="(item, index) in iframeViews"
      :key="item.path"
      :iframeId="'iframe' + index"
      v-show="$route.path === item.path"
      :src="iframeUrl(item.meta.link, item.query)"
    ></inner-link>
  </transition-group>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import store from '@/store'
import InnerLink from '../InnerLink/index.vue'

export default defineComponent({
  components: { InnerLink },
  computed: {
    iframeViews() {
      return store.state.tagsView.iframeViews
    },
  },
  methods: {
    iframeUrl(url: string, query: Record<string, unknown>) {
      if (Object.keys(query).length > 0) {
        let params = Object.keys(query)
          .map((key) => key + '=' + query[key])
          .join('&')
        return url + '?' + params
      }
      return url
    },
  },
})
</script>
