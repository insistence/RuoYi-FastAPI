import { defineComponent } from 'vue'
import type { ECharts } from 'echarts'
import { debounce } from '@/utils'

export default defineComponent({
  data() {
    return {
      chart: null as ECharts | null,
      sidebarElement: null as HTMLElement | null,
      resizeHandler: null as (() => void) | null,
    }
  },
  mounted() {
    this.initListener()
  },
  activated() {
    if (!this.resizeHandler) this.initListener()
    this.resize()
  },
  beforeDestroy() {
    this.destroyListener()
  },
  deactivated() {
    this.destroyListener()
  },
  methods: {
    sidebarResizeHandler(e: TransitionEvent) {
      if (e.propertyName === 'width') this.resizeHandler?.()
    },
    initListener() {
      this.resizeHandler = debounce(() => this.resize(), 100)
      window.addEventListener('resize', this.resizeHandler)
      this.sidebarElement = document.querySelector<HTMLElement>('.sidebar-container')
      this.sidebarElement?.addEventListener('transitionend', this.sidebarResizeHandler)
    },
    destroyListener() {
      if (this.resizeHandler) window.removeEventListener('resize', this.resizeHandler)
      this.resizeHandler = null
      this.sidebarElement?.removeEventListener('transitionend', this.sidebarResizeHandler)
    },
    resize() {
      this.chart?.resize()
    },
  },
})
