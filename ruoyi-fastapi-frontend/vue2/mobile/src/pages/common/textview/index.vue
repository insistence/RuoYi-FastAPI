<template>
  <view class="h-full overflow-y-auto p-4">
    <view class="bg-white rounded-xl shadow-xs p-4">
      <view class="text-lg font-bold text-gray-900 mb-3 border-b border-gray-100 pb-2">
        {{ title }}
      </view>
      <text class="block text-sm text-gray-600 leading-relaxed">
        {{ content }}
      </text>
    </view>
  </view>
</template>

<script lang="ts">
import Vue from 'vue'
export default Vue.extend({
  data() {
    return {
      title: '',
      content: '',
    }
  },
  onLoad(options: { title?: string; content?: string } = {}) {
    this.title = options.title ?? ''
    this.content = options.content ?? ''
    uni.setNavigationBarTitle({
      title: this.title,
    })
  },
})
</script>

<style>
page {
  height: 100%;
  background-color: #f9fafb;
}
</style>
