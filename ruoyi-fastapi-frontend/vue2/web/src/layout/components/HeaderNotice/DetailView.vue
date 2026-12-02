<template>
  <el-drawer
    :title="$t('layout:notices.details')"
    :visible.sync="visible"
    direction="rtl"
    size="50%"
    append-to-body
    :before-close="handleClose"
    custom-class="notice-detail-drawer"
  >
    <div
      v-loading="loading"
      class="notice-detail-drawer__body"
    >
      <div
        v-if="!detail"
        class="notice-empty"
      >
        <i class="el-icon-document"></i>
        <span>{{ $t('layout:notices.noData') }}</span>
      </div>
      <div
        v-else
        class="notice-page"
      >
        <div class="notice-type-wrap">
          <span
            v-if="detail.noticeType === '1'"
            class="notice-type-tag type-notify"
          >
            <i class="el-icon-bell"></i> {{ $t('layout:notices.notification') }}
          </span>
          <span
            v-else-if="detail.noticeType === '2'"
            class="notice-type-tag type-announce"
          >
            <i class="el-icon-message"></i> {{ $t('layout:notices.announcement') }}
          </span>
          <span
            v-else
            class="notice-type-tag type-notify"
          >
            <i class="el-icon-document"></i> {{ $t('layout:notices.message') }}
          </span>
        </div>

        <h1 class="notice-title">{{ detail.noticeTitle }}</h1>

        <div class="notice-meta">
          <span class="meta-item">
            <i class="el-icon-user"></i>
            <span>{{ detail.createBy || '—' }}</span>
          </span>
          <span class="meta-item">
            <i class="el-icon-time"></i>
            <span>{{ parseTime(detail.createTime) || '—' }}</span>
          </span>
          <span class="meta-item">
            <span :class="['status-dot', isStatusNormal ? 'status-ok' : 'status-off']"></span>
            <span>{{
              isStatusNormal ? $t('layout:notices.active') : $t('layout:notices.closed')
            }}</span>
          </span>
        </div>

        <div class="notice-divider">
          <span class="notice-divider-dot"></span>
          <span class="notice-divider-dot"></span>
          <span class="notice-divider-dot"></span>
        </div>

        <div class="notice-body">
          <div
            v-if="hasContent"
            class="notice-content"
            v-html="safeContent"
          />
          <div
            v-else
            class="notice-empty notice-empty--inner"
          >
            <i class="el-icon-document"></i> {{ $t('layout:notices.noContent') }}
          </div>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { Notice } from '@/types/api/system/notice.types'
import { getNotice } from '@/api/system/notice'
import { sanitizeNoticeHtml } from '@/utils/noticeHtml'

export default defineComponent({
  name: 'NoticeDetailView',
  data() {
    return {
      visible: false,
      loading: false,
      detail: null as Notice | null,
    }
  },
  computed: {
    safeContent() {
      return sanitizeNoticeHtml(this.detail?.noticeContent ?? '')
    },
    isStatusNormal() {
      const s = this.detail && this.detail.status
      return String(s) === '0'
    },
    hasContent() {
      const c = this.detail?.noticeContent ?? ''
      return c != null && String(c).trim() !== ''
    },
  },
  methods: {
    open(payload: Notice | number) {
      let id = null
      let preset = null
      if (payload != null && typeof payload === 'object') {
        id = payload.noticeId
        if (payload.noticeContent != null) {
          preset = payload
        }
      } else {
        id = payload
      }
      this.visible = true
      if (preset) {
        this.detail = preset
        return
      }
      if (id == null) {
        this.detail = null
        return
      }
      this.loading = true
      this.detail = null
      getNotice(id)
        .then((res) => {
          this.detail = res.data
        })
        .catch(() => {
          this.detail = null
        })
        .finally(() => {
          this.loading = false
        })
    },
    handleClose() {
      this.visible = false
      this.detail = null
      this.loading = false
    },
  },
})
</script>

<style lang="scss" scoped>
.notice-page {
  max-width: 760px;
  margin: 0 auto;
  padding: 8px 8px 20px;
  animation: notice-fade-up 0.28s ease both;
}

@keyframes notice-fade-up {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.notice-type-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 12px;
  border-radius: 2px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-bottom: 14px;
}

.type-notify {
  background: var(--ui-control-bg);
  color: var(--ui-warning);
  border-left: 3px solid var(--ui-warning);
}

.type-announce {
  background: var(--ui-control-bg);
  color: var(--ui-success);
  border-left: 3px solid var(--ui-success);
}

.notice-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--ui-text);
  line-height: 1.45;
  margin: 0 0 16px;
  letter-spacing: -0.2px;
}

.notice-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 12px 0;
  border-top: 1px solid var(--ui-divider);
  border-bottom: 1px solid var(--ui-divider);
  margin-bottom: 28px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--ui-text-muted);
}

.meta-item i {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.status-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  margin-right: 4px;
}

.status-ok {
  background: var(--ui-success);
}

.status-off {
  background: var(--ui-danger);
}

.notice-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.notice-divider::before,
.notice-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: linear-gradient(to right, transparent, var(--ui-divider), transparent);
}

.notice-divider-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ui-divider);
}

.notice-body {
  background: var(--ui-solid);
  border-radius: 6px;
  padding: 28px 32px;
  box-shadow:
    0 1px 4px rgba(0, 0, 0, 0.06),
    0 0 0 1px rgba(0, 0, 0, 0.04);
  min-height: 120px;
}

.notice-content {
  font-size: 14px;
  line-height: 1.85;
  color: var(--ui-text);
  word-break: break-word;
}

.notice-content ::v-deep p {
  margin: 0 0 1em;
}

.notice-content ::v-deep h1,
.notice-content ::v-deep h2,
.notice-content ::v-deep h3 {
  font-weight: 700;
  color: var(--ui-text);
  margin: 1.4em 0 0.6em;
}

.notice-content ::v-deep h1 {
  font-size: 18px;
}

.notice-content ::v-deep h2 {
  font-size: 16px;
}

.notice-content ::v-deep h3 {
  font-size: 14px;
}

.notice-content ::v-deep a {
  color: var(--ui-accent-ink);
  text-decoration: underline;
}

.notice-content ::v-deep a:hover {
  color: var(--ui-accent-hover);
}

.notice-content ::v-deep img {
  max-width: 100%;
  border-radius: 4px;
  margin: 8px 0;
}

.notice-content ::v-deep ul,
.notice-content ::v-deep ol {
  padding-left: 20px;
  margin: 0 0 1em;
}

.notice-content ::v-deep li {
  margin-bottom: 4px;
}

.notice-content ::v-deep blockquote {
  border-left: 3px solid var(--ui-divider);
  margin: 1em 0;
  padding: 6px 16px;
  color: var(--ui-text-muted);
  background: var(--ui-control-bg);
}

.notice-content ::v-deep table {
  border-collapse: collapse;
  width: 100%;
  margin: 1em 0;
  font-size: 13px;
}

.notice-content ::v-deep table th,
.notice-content ::v-deep table td {
  border: 1px solid #e2e8f0;
  padding: 7px 12px;
}

.notice-content ::v-deep table th {
  background: var(--ui-control-bg);
  font-weight: 600;
}

.notice-empty {
  text-align: center;
  padding: 40px 0;
  color: var(--ui-text-muted);
  font-size: 13px;
}

.notice-empty i {
  font-size: 28px;
  display: block;
  margin-bottom: 10px;
}

.notice-empty--inner {
  padding: 32px 0;
}

.notice-empty--inner i {
  font-size: 28px;
}

::v-deep .notice-detail-drawer {
  .el-drawer__header {
    margin-bottom: 0;
    padding: 16px 20px;
    border-bottom: 1px solid #ebeef5;
    font-size: 16px;
    font-weight: 600;
    color: #303133;
  }
  .el-drawer__body {
    background: #f5f6f8;
  }
}

.notice-detail-drawer__body {
  height: 100%;
  overflow: auto;
  padding: 10px 16px 22px;
}
</style>
