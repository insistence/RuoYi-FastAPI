<template>
  <div>
    <el-popover
      placement="bottom-end"
      :width="320"
      v-model:visible="noticeVisible"
      popper-class="notice-popover"
    >
      <!-- 弹出内容 -->
      <div
        @mouseenter="clearNoticeLeaveTimer"
        @mouseleave="onNoticeLeave"
      >
        <div class="notice-header">
          <span class="notice-title">{{ $t('layout:notices.title') }}</span>
          <span
            class="notice-mark-all"
            @click="markAllRead"
            >{{ $t('layout:notices.readAll') }}</span
          >
        </div>
        <div
          v-if="noticeLoading"
          class="notice-loading"
        >
          <el-icon class="is-loading"><Loading /></el-icon> {{ $t('common:loading') }}
        </div>
        <div
          v-else-if="noticeList.length === 0"
          class="notice-empty"
        >
          <el-icon style="font-size: 24px; display: block; margin-bottom: 6px"
            ><Postcard
          /></el-icon>
          {{ $t('layout:notices.empty') }}
        </div>
        <div v-else>
          <div
            v-for="item in noticeList"
            :key="item.noticeId"
            class="notice-item"
            :class="{ 'is-read': item.isRead }"
            @click="previewNotice(item)"
          >
            <el-tag
              :type="item.noticeType === '1' ? 'warning' : 'success'"
              class="notice-tag"
            >
              {{
                item.noticeType === '1'
                  ? $t('layout:notices.notification')
                  : $t('layout:notices.announcement')
              }}
            </el-tag>
            <span class="notice-item-title">{{ item.noticeTitle }}</span>
            <span class="notice-item-date">{{ parseTime(item.createTime) || '-' }}</span>
          </div>
        </div>
      </div>
      <!-- 触发器 -->
      <template #reference>
        <button
          type="button"
          :aria-label="$t('layout:navbar.notices')"
          :aria-expanded="noticeVisible"
          class="notice-trigger"
          @mouseenter="onNoticeEnter"
          @mouseleave="onNoticeLeave"
        >
          <BellOutlined aria-hidden="true" />
          <span
            v-if="unreadCount > 0"
            class="notice-badge"
            >{{ unreadCount }}</span
          >
        </button>
      </template>
    </el-popover>

    <!-- 预览弹窗 -->
    <notice-detail-view ref="noticeViewRef" />
  </div>
</template>

<script lang="ts" setup>
import { BellOutlined } from '@ant-design/icons-vue'
import NoticeDetailView from './DetailView.vue'
import { listNoticeTop, markNoticeRead, markNoticeReadAll } from '@/api/system/notice'

type NoticeItem = Awaited<ReturnType<typeof listNoticeTop>>['data'][number]
const noticeViewRef = ref<InstanceType<typeof NoticeDetailView>>()
const noticeList = ref<NoticeItem[]>([])
const unreadCount = ref(0)
const noticeLoading = ref(false)
const noticeVisible = ref(false)
let noticeLeaveTimer: ReturnType<typeof setTimeout> | undefined

// 加载顶部公告列表
function loadNoticeTop() {
  noticeLoading.value = true
  listNoticeTop()
    .then((res) => {
      noticeList.value = res.data || []
      unreadCount.value =
        res.unreadCount !== undefined
          ? res.unreadCount
          : noticeList.value.filter((n) => !n.isRead).length
    })
    .finally(() => {
      noticeLoading.value = false
    })
}

onMounted(() => loadNoticeTop())

function clearNoticeLeaveTimer() {
  clearTimeout(noticeLeaveTimer)
}
onBeforeUnmount(clearNoticeLeaveTimer)

// 鼠标移入铃铛区域
function onNoticeEnter() {
  clearNoticeLeaveTimer()
  noticeVisible.value = true
}

// 鼠标离开铃铛区域
function onNoticeLeave() {
  clearNoticeLeaveTimer()
  noticeLeaveTimer = setTimeout(() => {
    noticeVisible.value = false
  }, 150)
}

// 预览公告详情
function previewNotice(item: NoticeItem) {
  if (!item.isRead) {
    markNoticeRead(item.noticeId).catch(() => {})
    const idx = noticeList.value.indexOf(item)
    if (idx !== -1) noticeList.value[idx] = { ...item, isRead: true }
    unreadCount.value = Math.max(0, unreadCount.value - 1)
  }
  if (item.noticeId != null) noticeViewRef.value?.open(item.noticeId)
}

// {{ $t('layout:notices.readAll') }}
function markAllRead() {
  const ids = noticeList.value.map((n) => n.noticeId).join(',')
  if (!ids) return
  markNoticeReadAll(ids).catch(() => {})
  noticeList.value = noticeList.value.map((n) => ({ ...n, isRead: true }))
  unreadCount.value = 0
}
</script>

<style lang="scss" scoped>
.notice-trigger {
  position: relative;
  .notice-badge {
    position: absolute;
    top: calc(50% - var(--navbar-icon-size) / 2);
    left: calc(50% + var(--navbar-icon-size) / 2);
    transform: translate(-50%, -50%);
    background: var(--el-color-danger);
    color: #fff;
    border-radius: 10px;
    font-size: 10px;
    height: 16px;
    line-height: 16px;
    padding: 0 4px;
    min-width: 16px;
    text-align: center;
    white-space: nowrap;
    pointer-events: none;
  }
}
.notice-popover {
  padding: 0 !important;
}
.notice-popover .notice-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: var(--ui-control-hover);
  border-bottom: 1px solid var(--ui-divider);
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text);
}
.notice-popover .notice-mark-all {
  font-size: 12px;
  color: var(--el-color-primary);
  font-weight: normal;
  cursor: pointer;
}
.notice-popover .notice-mark-all:hover {
  text-decoration: underline;
}
.notice-popover .notice-loading,
.notice-popover .notice-empty {
  padding: 24px;
  text-align: center;
  color: var(--ui-text-muted);
  font-size: 12px;
  line-height: 1.8;
}
.notice-popover .notice-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--ui-divider);
  cursor: pointer;
  transition: background 0.15s;
}
.notice-popover .notice-item:last-child {
  border-bottom: none;
}
.notice-popover .notice-item:hover {
  background: var(--ui-control-hover);
}
.notice-popover .notice-item.is-read .notice-tag,
.notice-popover .notice-item.is-read .notice-item-title,
.notice-popover .notice-item.is-read .notice-item-date {
  color: var(--ui-text-muted);
}
.notice-popover .notice-tag {
  flex-shrink: 0;
}
.notice-popover .notice-item-title {
  flex: 1;
  font-size: 12px;
  color: var(--ui-text);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.notice-popover .notice-item-date {
  flex-shrink: 0;
  font-size: 11px;
  color: var(--ui-text-muted);
}
</style>
