import { defineComponent } from 'vue'
import store from '@/store'

const mobile = window.matchMedia('(max-width: 991px)')

export default defineComponent({
  watch: {
    $route() {
      if (store.getters.device === 'mobile' && store.getters.sidebar.opened) {
        store.dispatch('app/closeSideBar', { withoutAnimation: false })
      }
    },
  },
  beforeMount() {
    mobile.addEventListener('change', this.$_resizeHandler)
  },
  beforeDestroy() {
    mobile.removeEventListener('change', this.$_resizeHandler)
  },
  mounted() {
    this.$_resizeHandler()
  },
  methods: {
    $_resizeHandler() {
      store.dispatch('app/toggleDevice', mobile.matches ? 'mobile' : 'desktop')
      if (mobile.matches) store.dispatch('app/closeSideBar', { withoutAnimation: true })
    },
  },
})
