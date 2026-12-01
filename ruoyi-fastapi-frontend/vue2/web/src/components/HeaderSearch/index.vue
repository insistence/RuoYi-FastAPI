<template>
  <div class="header-search">
    <svg-icon
      class-name="search-icon"
      icon-class="search"
      @click.stop="click"
    />
    <el-dialog
      :visible.sync="show"
      width="600px"
      @close="close"
      @opened="onDialogOpened"
      :show-close="false"
      append-to-body
    >
      <el-input
        v-model="search"
        ref="headerSearchSelectRef"
        size="large"
        @input="querySearch"
        prefix-icon="el-icon-search"
        :placeholder="$t('layout:search.placeholder')"
        clearable
        @keyup.enter.native="selectActiveResult"
        @keydown.up.native="navigateResult('up')"
        @keydown.down.native="navigateResult('down')"
      >
      </el-input>

      <div
        class="result-count"
        v-if="search && options.length > 0"
      >
        {{ $t('layout:search.results', { count: options.length }) }}
      </div>

      <el-scrollbar wrap-class="right-scrollbar-wrapper">
        <div class="result-wrap">
          <template v-if="options.length > 0">
            <div
              class="search-item"
              v-for="(item, index) in options"
              :key="item.path"
              :class="{ 'is-active': index === activeIndex }"
              :style="activeStyle(index)"
              @mouseenter="activeIndex = index"
              @mouseleave="activeIndex = -1"
            >
              <div class="left">
                <svg-icon
                  class="menu-icon"
                  :icon-class="item.icon"
                />
              </div>
              <div
                class="search-info"
                @click="change(item)"
              >
                <div class="menu-title">
                  <span
                    v-for="(part, partIndex) in highlightParts(item.title.join(' / '))"
                    :key="partIndex"
                    :class="{ highlight: part.highlight }"
                    >{{ part.text }}</span
                  >
                </div>
                <div class="menu-path">
                  <span
                    v-for="(part, partIndex) in highlightParts(item.path)"
                    :key="partIndex"
                    :class="{ highlight: part.highlight }"
                    >{{ part.text }}</span
                  >
                </div>
              </div>
              <svg-icon
                icon-class="enter"
                v-show="index === activeIndex"
              />
            </div>
          </template>

          <div
            class="empty-state"
            v-else-if="search && options.length === 0"
          >
            <i class="el-icon-search empty-icon"></i>
            <p class="empty-text">
              {{ $t('layout:search.noResults', { query: search }) }}
            </p>
            <p class="empty-tip">{{ $t('layout:search.tryAgain') }}</p>
          </div>
        </div>
      </el-scrollbar>

      <div class="search-footer">
        <span class="shortcut-item">
          <kbd>↑</kbd><kbd>↓</kbd> {{ $t('layout:search.navigate') }}
        </span>
        <span class="shortcut-item"> <kbd>↵</kbd> {{ $t('layout:search.select') }} </span>
        <span class="shortcut-item"> <kbd>Esc</kbd> {{ $t('layout:search.close') }} </span>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { AppRouteRecord } from '@/types/router/types'
interface SearchItem {
  path: string
  title: string[]
  icon: string
  query?: string
}
import store from '@/store'
import Fuse from 'fuse.js'
import path from 'path'
import { isHttp } from '@/utils/validate'

export default defineComponent({
  name: 'HeaderSearch',
  data() {
    return {
      search: '',
      options: [] as SearchItem[],
      searchPool: [] as SearchItem[],
      activeIndex: -1,
      show: false,
      fuse: undefined as Fuse<SearchItem> | undefined,
    }
  },
  computed: {
    theme() {
      return store.state.settings.theme
    },
    routes() {
      return store.getters.defaultRoutes
    },
  },
  watch: {
    '$locale.locale'() {
      this.searchPool = this.generateRoutes(this.routes)
      this.initFuse(this.searchPool)
      this.querySearch(this.search)
    },
    routes() {
      this.searchPool = this.generateRoutes(this.routes)
    },
    searchPool(list: SearchItem[]) {
      this.initFuse(list)
      this.querySearch(this.search)
    },
  },
  mounted() {
    this.searchPool = this.generateRoutes(this.routes)
  },
  methods: {
    click() {
      this.show = !this.show
      if (this.show) {
        this.options = this.searchPool
      }
    },
    onDialogOpened() {
      this.$nextTick(() => {
        ;(this.$refs.headerSearchSelectRef as { focus(): void } | undefined)?.focus()
      })
    },
    close() {
      ;(this.$refs.headerSearchSelectRef as { blur(): void } | undefined)?.blur()
      this.search = ''
      this.options = this.searchPool
      this.show = false
      this.activeIndex = -1
    },
    change(val: SearchItem) {
      const p = val.path
      const query = val.query
      if (isHttp(val.path)) {
        // http(s):// 路径新窗口打开
        const pindex = p.indexOf('http')
        window.open(p.substr(pindex, p.length), '_blank')
      } else {
        if (query) {
          this.$router.push({ path: p, query: JSON.parse(query) })
        } else {
          this.$router.push(p)
        }
      }
      this.search = ''
      this.options = this.searchPool
      this.$nextTick(() => {
        this.show = false
      })
    },
    initFuse(list: SearchItem[]) {
      this.fuse = new Fuse(list, {
        shouldSort: true,
        threshold: 0.2,
        minMatchCharLength: 1,
        keys: [
          {
            name: 'title',
            weight: 0.7,
          },
          {
            name: 'path',
            weight: 0.3,
          },
        ],
      })
    },
    generateRoutes(
      routes: AppRouteRecord[],
      basePath = '/',
      prefixTitle: string[] = []
    ): SearchItem[] {
      let res: SearchItem[] = []
      for (const router of routes) {
        if (router.hidden) {
          continue
        }
        const data: SearchItem = {
          path: !isHttp(router.path) ? path.resolve('/', basePath, router.path) : router.path,
          title: [...prefixTitle],
          icon: '',
        }
        if (router.meta && router.meta.title) {
          data.title = [...data.title, this.$routeTitle(router)]
          data.icon = router.meta.icon
          if (router.redirect !== 'noRedirect') {
            res.push(data)
          }
        }
        if (router.query) {
          data.query = router.query
        }
        if (router.children) {
          const tempRoutes = this.generateRoutes(router.children, data.path, data.title)
          if (tempRoutes.length >= 1) {
            res = [...res, ...tempRoutes]
          }
        }
      }
      return res
    },
    querySearch(query: string) {
      this.activeIndex = -1
      if (query !== '') {
        const q = query.toLowerCase()
        const pathMatches = this.searchPool.filter((item) => item.path.toLowerCase().includes(q))
        const fuseMatches = this.fuse?.search(query).map((item) => item.item) ?? []
        const merged = [...pathMatches]
        fuseMatches.forEach((item) => {
          if (!merged.find((m) => m.path === item.path)) {
            merged.push(item)
          }
        })
        this.options = merged
      } else {
        this.options = this.searchPool
      }
    },
    activeStyle(index: number) {
      if (index !== this.activeIndex) return {}
      return {
        'background-color': this.theme,
        color: '#fff',
      }
    },
    navigateResult(direction: 'up' | 'down') {
      if (direction === 'up') {
        this.activeIndex = this.activeIndex <= 0 ? this.options.length - 1 : this.activeIndex - 1
      } else if (direction === 'down') {
        this.activeIndex = this.activeIndex >= this.options.length - 1 ? 0 : this.activeIndex + 1
      }
    },
    selectActiveResult() {
      if (this.options.length > 0 && this.activeIndex >= 0) {
        this.change(this.options[this.activeIndex])
      }
    },
    highlightParts(text: string) {
      const value = String(text || '')
      if (!this.search) return [{ text: value, highlight: false }]
      const pattern = new RegExp('(' + this.escapeRegExp(this.search) + ')', 'gi')
      return value.split(pattern).map((part, index) => ({ text: part, highlight: index % 2 === 1 }))
    },
    escapeRegExp(str: string) {
      return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    },
  },
})
</script>

<style lang="scss" scoped>
::v-deep {
  .el-dialog__header {
    padding: 6px !important;
  }

  .highlight {
    color: red;
    font-weight: 600;
  }

  .is-active .highlight {
    color: rgba(255, 255, 255, 0.9);
    font-weight: 600;
  }
}

.header-search {
  .search-icon {
    cursor: pointer;
    font-size: 18px;
    vertical-align: middle;
  }
}

.result-count {
  padding: 6px 16px 0;
  font-size: 12px;
  color: #aaa;

  strong {
    color: red;
    font-weight: 600;
  }
}

.result-wrap {
  height: 280px;
  margin: 4px 0;

  .search-item {
    display: flex;
    height: 48px;
    align-items: center;
    padding-right: 10px;
    border-radius: 4px;
    transition: background 0.15s;

    .left {
      width: 60px;
      text-align: center;
      flex-shrink: 0;

      .menu-icon {
        width: 18px;
        height: 18px;
      }
    }

    .search-info {
      padding-left: 5px;
      margin-top: 10px;
      width: 100%;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      flex: 1;
      overflow: hidden;

      .menu-title,
      .menu-path {
        height: 20px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .menu-path {
        color: #ccc;
        font-size: 10px;
      }
    }
  }

  .search-item:hover {
    cursor: pointer;
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;

    .empty-icon {
      font-size: 42px;
      color: #e0e0e0;
      margin-bottom: 14px;
    }

    .empty-text {
      font-size: 14px;
      color: #999;
      margin: 0 0 6px;

      strong {
        color: #666;
      }
    }

    .empty-tip {
      font-size: 12px;
      color: #bbb;
      margin: 0;
    }
  }
}

.search-footer {
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 10px 20px;
  border-top: 1px solid #f0f0f0;
  color: #999;
  font-size: 12px;

  .shortcut-item {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    border: 1px solid #ddd;
    border-radius: 4px;
    background: #f7f7f7;
    color: #555;
    font-size: 11px;
    font-family: inherit;
    line-height: 1;
    box-shadow: 0 1px 0 #ccc;
  }
}
</style>
