<template>
  <view class="flex h-full flex-col overflow-y-auto bg-gray-50 pt-4 pb-10">
    <view class="overflow-hidden bg-white shadow-xs">
      <!-- Nickname -->
      <view
        class="flex items-center justify-between border-b border-gray-100 px-5 py-4 active:bg-gray-50"
      >
        <view class="flex items-center">
          <view
            class="flex size-9 items-center justify-center rounded-full bg-blue-50 text-blue-500"
          >
            <view class="i-mdi-account text-xl"></view>
          </view>
          <text class="ml-3 text-base font-medium text-gray-800">{{
            $t('system:user.nicknameShort')
          }}</text>
        </view>
        <text class="text-sm text-gray-500">{{ user.nickName }}</text>
      </view>

      <!-- Phone -->
      <view
        class="flex items-center justify-between border-b border-gray-100 px-5 py-4 active:bg-gray-50"
      >
        <view class="flex items-center">
          <view
            class="flex size-9 items-center justify-center rounded-full bg-green-50 text-green-500"
          >
            <view class="i-mdi-phone text-xl"></view>
          </view>
          <text class="ml-3 text-base font-medium text-gray-800">{{
            $t('system:user.phone')
          }}</text>
        </view>
        <text class="text-sm text-gray-500">{{ user.phonenumber }}</text>
      </view>

      <!-- Email -->
      <view
        class="flex items-center justify-between border-b border-gray-100 px-5 py-4 active:bg-gray-50"
      >
        <view class="flex items-center">
          <view
            class="flex size-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-500"
          >
            <view class="i-mdi-email text-xl"></view>
          </view>
          <text class="ml-3 text-base font-medium text-gray-800">{{
            $t('system:user.email')
          }}</text>
        </view>
        <text class="text-sm text-gray-500">{{ user.email }}</text>
      </view>

      <!-- Post -->
      <view
        class="flex items-center justify-between border-b border-gray-100 px-5 py-4 active:bg-gray-50"
      >
        <view class="flex items-center">
          <view
            class="flex size-9 items-center justify-center rounded-full bg-orange-50 text-orange-500"
          >
            <view class="i-mdi-shield-account text-xl"></view>
          </view>
          <text class="ml-3 text-base font-medium text-gray-800">{{ $t('system:user.post') }}</text>
        </view>
        <text class="text-sm text-gray-500">{{ postGroup }}</text>
      </view>

      <!-- Role -->
      <view
        class="flex items-center justify-between border-b border-gray-100 px-5 py-4 active:bg-gray-50"
      >
        <view class="flex items-center">
          <view
            class="flex size-9 items-center justify-center rounded-full bg-purple-50 text-purple-500"
          >
            <view class="i-mdi-badge-account text-xl"></view>
          </view>
          <text class="ml-3 text-base font-medium text-gray-800">{{ $t('system:user.role') }}</text>
        </view>
        <text class="text-sm text-gray-500">{{ roleGroup }}</text>
      </view>

      <!-- Create Time -->
      <view class="flex items-center justify-between px-5 py-4 active:bg-gray-50">
        <view class="flex items-center">
          <view
            class="flex size-9 items-center justify-center rounded-full bg-pink-50 text-pink-500"
          >
            <view class="i-mdi-calendar text-xl"></view>
          </view>
          <text class="ml-3 text-base font-medium text-gray-800">{{
            $t('common:createdDate')
          }}</text>
        </view>
        <text class="text-sm text-gray-500">{{
          formatDisplayTime(user.createTime, localeState.locale) || '-'
        }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import Vue from 'vue'
import { localeState } from '@/i18n/adapter'
import { formatDisplayTime } from '@/utils/time'
import type { User } from '@/types/api/system/user.types'
import { getUserProfile } from '@/api/system/user'

export default Vue.extend({
  data() {
    return {
      localeState,
      user: {} as Partial<User>,
      roleGroup: '',
      postGroup: '',
    }
  },
  onLoad() {
    this.getUser()
  },
  methods: {
    formatDisplayTime,
    async getUser() {
      try {
        const [, response] = await Promise.all([this.$store.dispatch('GetInfo'), getUserProfile()])
        this.user = response.data ?? {}
        this.roleGroup = response.roleGroup ?? ''
        this.postGroup = response.postGroup ?? ''
      } catch {
        // 请求工具已展示错误，保留空状态。
      }
    },
  },
})
</script>

<style>
page {
  height: 100%;
  background-color: #f9fafb;
}
</style>
