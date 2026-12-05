<template>
  <div class="app-container cache-list">
    <el-row :gutter="10">
      <el-col
        :xs="24"
        :sm="8"
      >
        <el-card>
          <template #header>
            <Collection style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{ $t('monitor:cacheList') }}</span>
            <el-button
              style="float: right; padding: 3px 0"
              link
              type="primary"
              icon="Refresh"
              @click="refreshCacheNames()"
            ></el-button>
          </template>
          <el-table
            v-loading="loading"
            :data="cacheNames"
            height="var(--cache-table-height)"
            highlight-current-row
            @row-click="getCacheKeys"
            style="width: 100%"
          >
            <el-table-column
              :label="$t('system:noLabel')"
              width="60"
              type="index"
            ></el-table-column>

            <el-table-column
              :label="$t('monitor:cacheName')"
              align="center"
              prop="cacheName"
              :show-overflow-tooltip="true"
              :formatter="nameFormatter"
            ></el-table-column>

            <el-table-column
              :label="$t('system:remarks')"
              align="center"
              prop="remark"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('system:actions')"
              width="60"
              align="center"
              class-name="small-padding fixed-width"
            >
              <template #default="scope">
                <el-button
                  :aria-label="$t('monitor:cache.clearName', { name: scope.row.cacheName })"
                  link
                  type="danger"
                  icon="Delete"
                  @click="handleClearCacheName(scope.row)"
                ></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col
        :xs="24"
        :sm="8"
      >
        <el-card>
          <template #header>
            <Key style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{ $t('monitor:keyList') }}</span>
            <el-button
              style="float: right; padding: 3px 0"
              link
              type="primary"
              icon="Refresh"
              @click="refreshCacheKeys()"
            ></el-button>
          </template>
          <el-table
            v-loading="subLoading"
            :data="cacheKeys"
            height="var(--cache-table-height)"
            highlight-current-row
            @row-click="handleCacheValue"
            style="width: 100%"
          >
            <el-table-column
              :label="$t('system:noLabel')"
              width="60"
              type="index"
            ></el-table-column>
            <el-table-column
              :label="$t('monitor:cacheKey')"
              align="center"
              :show-overflow-tooltip="true"
              :formatter="keyFormatter"
            >
            </el-table-column>
            <el-table-column
              :label="$t('system:actions')"
              width="60"
              align="center"
              class-name="small-padding fixed-width"
            >
              <template #default="scope">
                <el-button
                  :aria-label="$t('monitor:cache.clearKey', { key: scope.row.key })"
                  link
                  type="danger"
                  icon="Delete"
                  @click="handleClearCacheKey(scope.row.key)"
                ></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col
        :xs="24"
        :sm="8"
      >
        <el-card>
          <template #header>
            <Document style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{ $t('monitor:cacheContent') }}</span>
            <el-button
              style="float: right; padding: 3px 0"
              link
              type="danger"
              icon="Refresh"
              @click="handleClearCacheAll()"
              >{{ $t('monitor:clearAll') }}</el-button
            >
          </template>
          <el-form :model="cacheForm">
            <el-row :gutter="32">
              <el-col
                :offset="1"
                :span="22"
              >
                <el-form-item
                  :label="$t('monitor:cacheNameLabel')"
                  prop="cacheName"
                >
                  <el-input
                    :model-value="cacheForm.cacheName ?? ''"
                    readonly
                  />
                </el-form-item>
              </el-col>
              <el-col
                :offset="1"
                :span="22"
              >
                <el-form-item
                  :label="$t('monitor:cacheKeyLabel')"
                  prop="cacheKey"
                >
                  <el-input
                    :model-value="cacheForm.cacheKey ?? ''"
                    readonly
                  />
                </el-form-item>
              </el-col>
              <el-col
                :offset="1"
                :span="22"
              >
                <el-form-item
                  :label="$t('monitor:cacheContentLabel')"
                  prop="cacheValue"
                >
                  <el-input
                    :model-value="cacheForm.cacheValue ?? ''"
                    type="textarea"
                    :rows="8"
                    readonly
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

<script setup lang="ts" name="CacheList">
import type { CacheInfo } from '@/types/api/monitor/cache.types'
import { t } from '@/i18n/adapter'
import {
  listCacheName,
  listCacheKey,
  getCacheValue,
  clearCacheName,
  clearCacheKey,
  clearCacheAll,
} from '@/api/monitor/cache'

const proxy = getCurrentInstance()!.proxy!

const cacheNames = ref<CacheInfo[]>([])
interface CacheKeyRow {
  key: string
}
const cacheKeys = ref<CacheKeyRow[]>([])
const cacheForm = ref<CacheInfo>({})
const loading = ref(true)
const subLoading = ref(false)
const nowCacheName = ref('')

/** 查询缓存名称列表 */
function getCacheNames() {
  loading.value = true
  listCacheName().then((response) => {
    cacheNames.value = response.data
    loading.value = false
  })
}

/** 刷新缓存名称列表 */
function refreshCacheNames() {
  getCacheNames()
  proxy.$modal.msgSuccess(t('monitor:cacheListRefreshed'))
}

/** 清理指定名称缓存 */
function handleClearCacheName(row: CacheInfo) {
  if (!row.cacheName) return
  clearCacheName(row.cacheName).then((response) => {
    proxy.$modal.msgSuccess(t('monitor:cache.nameCleared', { name: row.cacheName }))
    getCacheKeys()
  })
}

/** 查询缓存键名列表 */
function getCacheKeys(row?: CacheInfo) {
  const cacheName = row?.cacheName ?? nowCacheName.value
  if (cacheName === '') {
    return
  }
  subLoading.value = true
  listCacheKey(cacheName).then((response) => {
    cacheKeys.value = response.data.map((key) => ({ key }))
    subLoading.value = false
    nowCacheName.value = cacheName
  })
}

/** 刷新缓存键名列表 */
function refreshCacheKeys() {
  getCacheKeys()
  proxy.$modal.msgSuccess(t('monitor:keyListRefreshed'))
}

/** 清理指定键名缓存 */
function handleClearCacheKey(cacheKey: string) {
  clearCacheKey(cacheKey).then((response) => {
    proxy.$modal.msgSuccess(t('monitor:cache.keyCleared', { key: cacheKey }))
    getCacheKeys()
  })
}

/** 列表前缀去除 */
function nameFormatter(row: CacheInfo) {
  return row.cacheName?.replace(':', '') ?? ''
}

/** 键名前缀去除 */
function keyFormatter(row: CacheKeyRow) {
  return row.key.replace(nowCacheName.value, '')
}

/** 查询缓存内容详细 */
function handleCacheValue(row: CacheKeyRow) {
  getCacheValue(nowCacheName.value, row.key).then((response) => {
    cacheForm.value = response.data
  })
}

/** 清理全部缓存 */
function handleClearCacheAll() {
  clearCacheAll().then((response) => {
    proxy.$modal.msgSuccess(t('monitor:allCachesCleared'))
  })
}

getCacheNames()
</script>

<style scoped>
.cache-list {
  --cache-table-height: 100%;
  height: var(--shell-content-height);
  box-sizing: border-box;
}

.cache-list > .el-row {
  height: 100%;
  flex-wrap: nowrap;
  row-gap: 10px;
}

.cache-list > .el-row > .el-col,
.cache-list .el-card {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.cache-list .el-card,
.cache-list :deep(.el-card__body) {
  flex: 1;
  min-height: 0;
}

.cache-list :deep(.el-card__body) {
  overflow: auto;
}

@media (max-width: 767px) {
  .cache-list {
    --cache-table-height: auto;
    height: auto;
  }

  .cache-list > .el-row {
    height: auto;
    flex-wrap: wrap;
  }

  .cache-list :deep(.el-table__body-wrapper .el-scrollbar__wrap) {
    max-height: var(--shell-content-height);
  }
}
</style>
