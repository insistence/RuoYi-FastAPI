<style lang="scss" scoped>
.notice-trigger { position: relative; transform: translateX(-6px); }
.notice-trigger .svg-icon { width: 1.2em; height: 1.2em; vertical-align: -0.2em; }
.notice-trigger .notice-badge { position: absolute; right: -3px; top: 7px; min-width: 16px; height: 16px; padding: 0 4px; background: #f56c6c; font-size: 10px; color: #fff; text-align: center; white-space: nowrap; border-radius: 10px; line-height: 16px; pointer-events: none; }
.notice-popover { padding: 0 !important; }
.notice-popover .notice-header { display: flex; padding: 10px 14px; border-bottom: 1px solid #eee; background: #f7f9fb; font-size: 13px; font-weight: 600; color: #333; align-items: center; justify-content: space-between; }
.notice-popover .notice-mark-all { font-size: 12px; font-weight: normal; color: var(--el-color-primary); cursor: pointer; }
.notice-popover .notice-mark-all:hover { color: #2b7cc1; }
.notice-popover .notice-loading, .notice-popover .notice-empty { padding: 24px; font-size: 12px; color: #bbb; text-align: center; line-height: 1.8; }
.notice-popover .notice-item { display: flex; padding: 10px 14px; border-bottom: 1px solid #f5f5f5; align-items: center; gap: 8px; cursor: pointer; transition: background 0.15s; }
.notice-popover .notice-item:last-child { border-bottom: none; }
.notice-popover .notice-item:hover { background: #f7f9fb; }
.notice-popover .notice-item.is-read .notice-tag, .notice-popover .notice-item.is-read .notice-item-title, .notice-popover .notice-item.is-read .notice-item-date { color: #999; opacity: 0.45; filter: grayscale(1); }
.notice-popover .notice-tag { flex-shrink: 0; }
.notice-popover .notice-item-title { overflow: hidden; font-size: 12px; color: #333; white-space: nowrap; text-overflow: ellipsis; flex: 1; }
.notice-popover .notice-item-date { font-size: 11px; color: #bbb; flex-shrink: 0; }
</style>

<template>
  <div>
    <el-popover
      ref="noticePopover"
      v-model:visible="noticeVisible"
      placement="bottom-end"
      :width="320"
      trigger="manual"
      popper-class="notice-popover">
      <!-- 弹出内容 -->
      <div class="notice-header">
        <span class="notice-title">通知公告</span>
        <span class="notice-mark-all" @click="markAllRead">全部已读</span>
      </div>
      <div class="notice-loading" v-if="noticeLoading">
        <el-icon class="is-loading"><loading /></el-icon> 加载中...
      </div>
      <div class="notice-empty" v-else-if="noticeList.length === 0">
        <el-icon style="font-size: 24px; display: block; margin-bottom: 6px"><postcard /></el-icon>
        暂无公告
      </div>
      <div v-else>
        <div
          class="notice-item"
          :class="getNoticeItemClass(item)"
          :key="item.noticeId"
          v-for="item in noticeList"
          @click="previewNotice(item)">
          <el-tag
            class="notice-tag"
            size="small"
            :type="item.noticeType === '1' ? 'warning' : 'success'">
            {{ item.noticeType === '1' ? '通知' : '公告' }}
          </el-tag>
          <span class="notice-item-title">{{ item.noticeTitle }}</span>
          <span class="notice-item-date">{{ parseTime(item.createTime) || '-' }}</span>
        </div>
      </div>

      <!-- 触发器 -->
      <template #reference>
        <div
          class="right-menu-item hover-effect notice-trigger"
          @mouseenter="onNoticeEnter"
          @mouseleave="onNoticeLeave">
          <svg-icon icon-class="bell" />
          <span class="notice-badge" v-if="unreadCount > 0">{{ unreadCount }}</span>
        </div>
      </template>
    </el-popover>

    <!-- 预览弹窗 -->
    <notice-detail-view ref="noticeViewRef" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / 头部通知 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   noticeList       - 通知列表
 * @data {Number}  unreadCount      - Unread数量
 * @data {Boolean} noticeLoading    - 通知加载状态
 * @data {Boolean} noticeVisible    - 通知显示状态
 * @data {null}    noticeLeaveTimer - 通知Leave定时器
 *
 * 事件说明：
 * @event loadNoticeTop      - 加载顶部公告列表 加载顶部公告列表
 * @event onNoticeEnter      - 鼠标移入铃铛区域 鼠标移入铃铛区域
 * @event onNoticeLeave      - 鼠标离开铃铛区域 鼠标离开铃铛区域
 * @event previewNotice      - 预览公告详情 预览公告详情
 * @event markAllRead        - 全部已读 全部已读
 * @event getNoticeItemClass - 计算通知-项目的动态类名
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import NoticeDetailView from './DetailView'
import { listNoticeTop, markNoticeRead, markNoticeReadAll } from '@/api/system/notice'
export default
{
  components:
  {
    NoticeDetailView,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.noticeList = []
    componentData.unreadCount = 0
    componentData.noticeLoading = false
    componentData.noticeVisible = false
    componentData.noticeLeaveTimer = null
    return componentData
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.loadNoticeTop()
  },
  methods:
  {
    /**
     * 加载顶部公告列表
     */
    loadNoticeTop()
    {
      this.noticeLoading = true
      listNoticeTop()
        .then((res) =>
        {
          this.noticeList = res.data || []
          this.unreadCount =
            res.unreadCount !== undefined
              ? res.unreadCount
              : this.noticeList.filter((n) => !n.isRead).length
        })
        .finally(() =>
        {
          this.noticeLoading = false
        })
    },
    /**
     * 鼠标移入铃铛区域
     */
    onNoticeEnter()
    {
      clearTimeout(this.noticeLeaveTimer)
      this.noticeVisible = true
      nextTick(() =>
      {
        const popper = this.$refs.noticePopover?.popperRef?.contentRef
        if (popper && !popper._noticeBound)
        {
          popper._noticeBound = true
          popper.addEventListener('mouseenter', () => clearTimeout(this.noticeLeaveTimer))
          popper.addEventListener('mouseleave', () =>
          {
            this.noticeLeaveTimer = setTimeout(() =>
            {
              this.noticeVisible = false
            }, 100)
          })
        }
      })
    },
    /**
     * 鼠标离开铃铛区域
     */
    onNoticeLeave()
    {
      this.noticeLeaveTimer = setTimeout(() =>
      {
        this.noticeVisible = false
      }, 150)
    },
    /**
     * 预览公告详情
     * @param {unknown} item - 项
     */
    previewNotice(item)
    {
      if (!item.isRead)
      {
        markNoticeRead(item.noticeId).catch(() =>
        {
        })
        const idx = this.noticeList.indexOf(item)
        if (idx !== -1)
          this.noticeList[idx] = {
            ...item,
            isRead: true,
          }
        this.unreadCount = Math.max(0, this.unreadCount - 1)
      }
      this.$refs['noticeViewRef'].open(item.noticeId)
    },
    /**
     * 全部已读
     */
    markAllRead()
    {
      const ids = this.noticeList.map((n) => n.noticeId).join(',')
      if (!ids) return
      markNoticeReadAll(ids).catch(() =>
      {
      })
      this.noticeList = this.noticeList.map((n) => ({
        ...n,
        isRead: true,
      }))
      this.unreadCount = 0
    },
    /**
     * 计算通知-项目的动态类名
     * @param {unknown} item - 模板作用域中的项目
     * @returns {Object} 模板绑定结果
     */
    getNoticeItemClass(item)
    {
      return {
        'is-read': item.isRead,
      }
    },
  },
}
</script>
