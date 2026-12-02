<template>
  <div>
    <el-popover
      ref="noticePopover"
      placement="bottom-end"
      width="320"
      trigger="manual"
      :value="noticeVisible"
      popper-class="notice-popover"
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
        <i class="el-icon-loading"></i> {{ $t('common:loading') }}
      </div>
      <div
        v-else-if="noticeList.length === 0"
        class="notice-empty"
      >
        <i class="el-icon-inbox"></i><br />{{ $t('layout:notices.empty') }}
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
            size="mini"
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
    </el-popover>

    <button
      v-popover:noticePopover
      type="button"
      :aria-label="$t('layout:navbar.notices')"
      :aria-expanded="noticeVisible ? 'true' : 'false'"
      class="right-menu-item hover-effect notice-trigger"
      @click="onNoticeEnter"
      @keydown.esc="noticeVisible = false"
      @mouseenter="onNoticeEnter"
      @mouseleave="onNoticeLeave"
    >
      <svg-icon icon-class="bell" />
      <span
        v-if="unreadCount > 0"
        class="notice-badge"
        >{{ unreadCount }}</span
      >
    </button>

    <notice-detail-view ref="noticeViewRef" />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { NoticeTop } from '@/types/api/system/notice.types'
import NoticeDetailView from './DetailView.vue'
import { listNoticeTop, markNoticeRead, markNoticeReadAll } from '@/api/system/notice'

export default defineComponent({
  name: 'HeaderNotice',
  components: { NoticeDetailView },
  data() {
    return {
      noticeList: [] as NoticeTop[], // 通知列表
      unreadCount: 0, // 未读数量
      noticeLoading: false, // 加载状态
      noticeVisible: false, // 弹出层显示状态
      noticeLeaveTimer: undefined as ReturnType<typeof setTimeout> | undefined, // 鼠标离开计时器
    }
  },
  mounted() {
    this.loadNoticeTop()
  },
  methods: {
    // 鼠标移入铃铛区域
    onNoticeEnter() {
      clearTimeout(this.noticeLeaveTimer)
      this.noticeVisible = true
      this.$nextTick(() => {
        const popper = (
          this.$refs.noticePopover as {
            $refs: { popper?: HTMLElement & { _noticeBound?: boolean } }
          }
        ).$refs.popper
        if (popper && !popper._noticeBound) {
          popper._noticeBound = true
          popper.addEventListener('mouseenter', () => clearTimeout(this.noticeLeaveTimer))
          popper.addEventListener('mouseleave', () => {
            this.noticeLeaveTimer = setTimeout(() => {
              this.noticeVisible = false
            }, 100)
          })
        }
      })
    },
    // 鼠标离开铃铛区域
    onNoticeLeave() {
      this.noticeLeaveTimer = setTimeout(() => {
        this.noticeVisible = false
      }, 150)
    },
    // 加载顶部公告列表
    loadNoticeTop() {
      this.noticeLoading = true
      listNoticeTop()
        .then((res) => {
          this.noticeList = res.data || []
          this.unreadCount =
            res.unreadCount !== undefined
              ? res.unreadCount
              : this.noticeList.filter((n) => !n.isRead).length
        })
        .finally(() => {
          this.noticeLoading = false
        })
    },
    // 预览公告详情
    previewNotice(item: NoticeTop) {
      if (!item.isRead) {
        markNoticeRead(item.noticeId).catch(() => {})
        item.isRead = true
        const idx = this.noticeList.indexOf(item)
        if (idx !== -1) this.$set(this.noticeList, idx, { ...item, isRead: true })
        this.unreadCount = Math.max(0, this.unreadCount - 1)
      }
      ;(this.$refs.noticeViewRef as InstanceType<typeof NoticeDetailView>).open(item.noticeId)
    },
    // 全部已读
    markAllRead() {
      const ids = this.noticeList.map((n) => n.noticeId).join(',')
      if (!ids) return
      markNoticeReadAll(ids).catch(() => {})
      this.noticeList = this.noticeList.map((n) => ({ ...n, isRead: true }))
      this.unreadCount = 0
    },
  },
})
</script>

<style lang="scss" scoped>
.notice-trigger {
  position: relative;
  border: 0;
  padding: 0;
  color: inherit;
  background: transparent;
  cursor: pointer;
  .svg-icon {
    width: 1.2em;
    height: 1.2em;
    vertical-align: -0.2em;
  }
  .notice-badge {
    position: absolute;
    top: 7px;
    right: -3px;
    background: var(--ui-danger);
    color: var(--ui-solid);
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
  background: var(--ui-control-bg);
  border-bottom: 1px solid var(--ui-divider);
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text);
}
.notice-popover .notice-mark-all {
  font-size: 12px;
  color: var(--ui-accent-ink);
  font-weight: normal;
  cursor: pointer;
}
.notice-popover .notice-mark-all:hover {
  color: var(--ui-accent-hover);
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
  background: var(--ui-control-bg);
}
.notice-popover .notice-item.is-read .notice-tag,
.notice-popover .notice-item.is-read .notice-item-title,
.notice-popover .notice-item.is-read .notice-item-date {
  opacity: 0.45;
  filter: grayscale(1);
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
