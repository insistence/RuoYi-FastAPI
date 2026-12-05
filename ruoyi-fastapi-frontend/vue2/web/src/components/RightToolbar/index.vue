<template>
  <div
    class="top-right-btn"
    :style="style"
  >
    <el-row>
      <el-tooltip
        class="item"
        effect="dark"
        :content="
          showSearch ? $t('common:expression.hideSearch') : $t('common:expression.showSearch')
        "
        placement="top"
        v-if="search"
      >
        <el-button
          circle
          icon="el-icon-search"
          :type="showSearch ? 'primary' : 'default'"
          :aria-label="
            showSearch ? $t('common:expression.hideSearch') : $t('common:expression.showSearch')
          "
          :aria-pressed="showSearch ? 'true' : 'false'"
          @click="toggleSearch()"
        />
      </el-tooltip>
      <el-tooltip
        class="item"
        effect="dark"
        :content="$t('layout:tags.refresh')"
        placement="top"
      >
        <el-button
          circle
          icon="el-icon-refresh"
          :aria-label="$t('layout:tags.refresh')"
          @click="refresh()"
        />
      </el-tooltip>
      <el-tooltip
        class="item"
        effect="dark"
        :content="$t('common:columnVisibility')"
        placement="top"
        v-if="Object.keys(columns).length > 0"
      >
        <el-button
          circle
          icon="el-icon-setting"
          :aria-label="$t('common:columnVisibility')"
          @click="showColumn()"
          v-if="showColumnsType == 'transfer'"
        />
        <el-dropdown
          trigger="click"
          :hide-on-click="false"
          v-if="showColumnsType == 'checkbox'"
        >
          <el-button
            circle
            icon="el-icon-setting"
            :aria-label="$t('common:columnVisibility')"
          />
          <el-dropdown-menu slot="dropdown">
            <!-- 全选/反选 按钮 -->
            <el-dropdown-item>
              <el-checkbox
                :indeterminate="isIndeterminate"
                v-model="isChecked"
                @change="toggleCheckAll"
              >
                {{ $t('common:columns') }}
              </el-checkbox>
            </el-dropdown-item>
            <div class="check-line"></div>
            <template v-for="[key, item] in columnEntries">
              <el-dropdown-item :key="key">
                <el-checkbox
                  v-model="item.visible"
                  @change="checkboxChange($event, key)"
                  :label="item.label"
                />
              </el-dropdown-item>
            </template>
          </el-dropdown-menu>
        </el-dropdown>
      </el-tooltip>
    </el-row>
    <el-dialog
      :title="title"
      :visible.sync="open"
      append-to-body
    >
      <el-transfer
        :titles="[$t('common:action.show'), $t('common:action.hide')]"
        v-model="value"
        :data="transferData"
        @change="dataChange"
      ></el-transfer>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
interface Column {
  key?: string | number
  label: string
  visible: boolean
}
import { t } from '@/i18n/adapter'

export default defineComponent({
  name: 'RightToolbar',
  data() {
    return {
      // 显隐数据
      value: [] as (number | string)[],
      // 弹出层标题
      get title() {
        return t('common:showHide')
      },
      // 是否显示弹出层
      open: false,
    }
  },
  props: {
    /* 是否显示检索条件 */
    showSearch: {
      type: Boolean,
      default: true,
    },
    /* 显隐列信息（数组格式、对象格式） */
    columns: {
      type: [Array, Object] as PropType<Column[] | Record<string, Column>>,
      default: () => ({}),
    },
    /* 是否显示检索图标 */
    search: {
      type: Boolean,
      default: true,
    },
    /* 显隐列类型（transfer穿梭框、checkbox复选框） */
    showColumnsType: {
      type: String,
      default: 'checkbox',
    },
    /* 右外边距 */
    gutter: {
      type: Number,
      default: 10,
    },
  },
  computed: {
    columnEntries(): [string | number, Column][] {
      return Array.isArray(this.columns)
        ? this.columns.map((column, index) => [column.key ?? index, column])
        : Object.entries(this.columns)
    },
    style() {
      const ret: { marginRight?: string } = {}
      if (this.gutter) {
        ret.marginRight = `${this.gutter / 2}px`
      }
      return ret
    },
    isChecked: {
      get(): boolean {
        return Array.isArray(this.columns)
          ? this.columns.every((col) => col.visible)
          : Object.values(this.columns).every((col) => col.visible)
      },
      set() {},
    },
    isIndeterminate() {
      return Array.isArray(this.columns)
        ? this.columns.some((col) => col.visible) && !this.isChecked
        : Object.values(this.columns).some((col) => col.visible) && !this.isChecked
    },
    transferData() {
      if (Array.isArray(this.columns)) {
        return this.columns.map((item, index) => ({ key: index, label: item.label }))
      } else {
        return Object.values(this.columns).map((column, index) => ({
          key: index,
          label: column.label,
        }))
      }
    },
  },
  created() {
    if (this.showColumnsType == 'transfer') {
      // transfer穿梭显隐列初始默认隐藏列
      if (Array.isArray(this.columns)) {
        for (let item in this.columns) {
          if (this.columns[item].visible === false) {
            this.value.push(parseInt(item))
          }
        }
      } else {
        Object.entries(this.columns).forEach(([key, column], index) => {
          if (column.visible === false) {
            this.value.push(index)
          }
        })
      }
    }
  },
  methods: {
    // 搜索
    toggleSearch() {
      let el: Element | null = this.$el
      let formEl = null
      while ((el = el.parentElement) && el !== document.body) {
        if ((formEl = el.querySelector<HTMLElement>('.el-form'))) break
      }
      if (!formEl) return this.$emit('update:showSearch', !this.showSearch)
      this._animateSearch(formEl, this.showSearch)
    },
    // 搜索栏动画
    _animateSearch(el: HTMLElement, isHide: boolean) {
      const DURATION = 260
      const TRANSITION = 'max-height 0.25s ease, opacity 0.2s ease'
      const clear = () =>
        Object.assign(el.style, { transition: '', maxHeight: '', opacity: '', overflow: '' })
      Object.assign(el.style, { overflow: 'hidden', transition: '' })
      if (isHide) {
        Object.assign(el.style, {
          maxHeight: el.scrollHeight + 'px',
          opacity: '1',
          transition: TRANSITION,
        })
        requestAnimationFrame(() => Object.assign(el.style, { maxHeight: '0', opacity: '0' }))
        setTimeout(() => {
          this.$emit('update:showSearch', false)
          clear()
        }, DURATION)
      } else {
        this.$emit('update:showSearch', true)
        this.$nextTick(() => {
          Object.assign(el.style, { maxHeight: '0', opacity: '0' })
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              Object.assign(el.style, {
                transition: TRANSITION,
                maxHeight: el.scrollHeight + 'px',
                opacity: '1',
              })
            })
          )
          setTimeout(clear, DURATION)
        })
      }
    },
    // 刷新
    refresh() {
      this.$emit('queryTable')
    },
    // 右侧列表元素变化
    dataChange(data: (string | number)[]) {
      if (Array.isArray(this.columns)) {
        for (let item in this.columns) {
          const key = this.columns[item].key ?? Number(item)
          this.columns[item].visible = !data.includes(key)
        }
      } else {
        Object.entries(this.columns).forEach(([key, column], index) => {
          column.visible = !data.includes(index)
        })
      }
    },
    // 打开显隐列dialog
    showColumn() {
      this.open = true
    },
    // 单勾选
    checkboxChange(event: boolean, key: string | number) {
      if (Array.isArray(this.columns)) {
        this.columns.filter((item) => item.key == key)[0].visible = event
      } else {
        this.columns[key].visible = event
      }
    },
    // 切换全选/反选
    toggleCheckAll() {
      const newValue = !this.isChecked
      if (Array.isArray(this.columns)) {
        this.columns.forEach((col) => (col.visible = newValue))
      } else {
        Object.values(this.columns).forEach((col) => (col.visible = newValue))
      }
    },
  },
})
</script>

<style lang="scss" scoped>
::v-deep .el-transfer__button {
  border-radius: 50%;
  padding: 0;
  display: grid;
  place-items: center;
  width: var(--ui-action-tool-size);
  height: var(--ui-action-tool-size);
  margin-left: 0px;
}
::v-deep .el-transfer__button:first-child {
  margin-bottom: 10px;
}
.check-line {
  width: 90%;
  height: 1px;
  background-color: #ccc;
  margin: 3px auto;
}
</style>
