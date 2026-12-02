<template>
  <div class="app-container">
    <el-row :gutter="10">
      <el-col :span="8">
        <el-card style="height: calc(100vh - 125px)">
          <div slot="header">
            <span><i class="el-icon-collection"></i> {{ $t('monitor:messages.cacheList') }}</span>
            <el-button
              style="float: right; padding: 3px 0"
              type="text"
              icon="el-icon-refresh-right"
              @click="refreshCacheNames()"
            ></el-button>
          </div>
          <el-table
            v-loading="loading"
            :data="cacheNames"
            :height="tableHeight"
            highlight-current-row
            @row-click="getCacheKeys"
            style="width: 100%"
          >
            <el-table-column
              :label="$t('common:index')"
              width="60"
              type="index"
            ></el-table-column>

            <el-table-column
              :label="$t('monitor:messages.cacheName')"
              align="center"
              prop="cacheName"
              :show-overflow-tooltip="true"
              :formatter="nameFormatter"
            ></el-table-column>

            <el-table-column
              :label="$t('common:remark')"
              align="center"
              prop="remark"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('common:actions')"
              width="60"
              align="center"
              class-name="small-padding fixed-width"
            >
              <template #default="scope">
                <el-button
                  size="mini"
                  type="text"
                  data-action-tone="danger"
                  icon="el-icon-delete"
                  @click="handleClearCacheName(scope.row)"
                ></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card style="height: calc(100vh - 125px)">
          <div slot="header">
            <span><i class="el-icon-key"></i> {{ $t('monitor:messages.keyList') }}</span>
            <el-button
              style="float: right; padding: 3px 0"
              type="text"
              icon="el-icon-refresh-right"
              @click="refreshCacheKeys()"
            ></el-button>
          </div>
          <el-table
            v-loading="subLoading"
            :data="cacheKeys"
            :height="tableHeight"
            highlight-current-row
            @row-click="handleCacheValue"
            style="width: 100%"
          >
            <el-table-column
              :label="$t('common:index')"
              width="60"
              type="index"
            ></el-table-column>
            <el-table-column
              :label="$t('monitor:messages.cacheKey')"
              align="center"
              :show-overflow-tooltip="true"
              :formatter="keyFormatter"
            >
            </el-table-column>
            <el-table-column
              :label="$t('common:actions')"
              width="60"
              align="center"
              class-name="small-padding fixed-width"
            >
              <template #default="scope">
                <el-button
                  size="mini"
                  type="text"
                  data-action-tone="danger"
                  icon="el-icon-delete"
                  @click="handleClearCacheKey(scope.row)"
                ></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card
          :bordered="false"
          style="height: calc(100vh - 125px)"
        >
          <div slot="header">
            <span><i class="el-icon-document"></i> {{ $t('monitor:messages.cacheContent') }}</span>
            <el-button
              style="float: right; padding: 3px 0"
              type="text"
              data-action-tone="danger"
              icon="el-icon-refresh-right"
              @click="handleClearCacheAll()"
              >{{ $t('monitor:messages.clearAll') }}</el-button
            >
          </div>
          <el-form
            :validate-on-rule-change="false"
            :model="cacheForm"
          >
            <el-row :gutter="32">
              <el-col
                :offset="1"
                :span="22"
              >
                <el-form-item
                  :label="$t('monitor:messages.cacheName')"
                  prop="cacheName"
                >
                  <el-input
                    v-model="cacheForm.cacheName"
                    :readOnly="true"
                  />
                </el-form-item>
              </el-col>
              <el-col
                :offset="1"
                :span="22"
              >
                <el-form-item
                  :label="$t('monitor:messages.cacheKey')"
                  prop="cacheKey"
                >
                  <el-input
                    v-model="cacheForm.cacheKey"
                    :readOnly="true"
                  />
                </el-form-item>
              </el-col>
              <el-col
                :offset="1"
                :span="22"
              >
                <el-form-item
                  :label="$t('monitor:messages.cacheContent')"
                  prop="cacheValue"
                >
                  <el-input
                    v-model="cacheForm.cacheValue"
                    type="textarea"
                    :rows="8"
                    :readOnly="true"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts">
import type { CacheInfo } from '@/types/api/monitor/cache.types'
interface CacheKeyRow {
  key: string
}

import { defineComponent } from 'vue'
import { t } from '@/i18n/adapter'

import {
  listCacheName,
  listCacheKey,
  getCacheValue,
  clearCacheName,
  clearCacheKey,
  clearCacheAll,
} from '@/api/monitor/cache'

export default defineComponent({
  name: 'CacheList',
  data() {
    return {
      cacheNames: [] as CacheInfo[],
      cacheKeys: [] as string[],
      cacheForm: {} as CacheInfo,
      loading: true,
      subLoading: false,
      nowCacheName: '',
      tableHeight: window.innerHeight - 200,
    }
  },
  created() {
    this.getCacheNames()
  },
  methods: {
    /** 查询缓存名称列表 */
    getCacheNames() {
      this.loading = true
      listCacheName().then((response) => {
        this.cacheNames = response.data
        this.loading = false
      })
    },
    /** 刷新缓存名称列表 */
    refreshCacheNames() {
      this.getCacheNames()
      this.$modal.msgSuccess(t('monitor:messages.cacheListRefreshed'))
    },
    /** 清理指定名称缓存 */
    handleClearCacheName(row: CacheInfo) {
      if (!row.cacheName) return
      clearCacheName(row.cacheName).then((response) => {
        this.$modal.msgSuccess(
          t('monitor:confirmation.cacheValueCleared', { value0: row.cacheName })
        )
        this.getCacheKeys()
      })
    },
    /** 查询缓存键名列表 */
    getCacheKeys(row?: CacheInfo) {
      const cacheName = row !== undefined ? row.cacheName : this.nowCacheName
      if (!cacheName) {
        return
      }
      this.subLoading = true
      listCacheKey(cacheName).then((response) => {
        this.cacheKeys = response.data
        this.subLoading = false
        this.nowCacheName = cacheName
      })
    },
    /** 刷新缓存键名列表 */
    refreshCacheKeys() {
      this.getCacheKeys()
      this.$modal.msgSuccess(t('monitor:messages.keyListRefreshed'))
    },
    /** 清理指定键名缓存 */
    handleClearCacheKey(cacheKey: string) {
      clearCacheKey(cacheKey).then((response) => {
        this.$modal.msgSuccess(t('monitor:confirmation.cacheKeyValueCleared', { value0: cacheKey }))
        this.getCacheKeys()
      })
    },
    /** 列表前缀去除 */
    nameFormatter(row: CacheInfo) {
      return (row.cacheName || '').replace(':', '')
    },
    /** 键名前缀去除 */
    keyFormatter(cacheKey: string) {
      return cacheKey.replace(this.nowCacheName, '')
    },
    /** 查询缓存内容详细 */
    handleCacheValue(cacheKey: string) {
      getCacheValue(this.nowCacheName, cacheKey).then((response) => {
        this.cacheForm = response.data
      })
    },
    /** 清理全部缓存 */
    handleClearCacheAll() {
      clearCacheAll().then((response) => {
        this.$modal.msgSuccess(t('monitor:messages.allCachesCleared'))
      })
    },
  },
})
</script>
