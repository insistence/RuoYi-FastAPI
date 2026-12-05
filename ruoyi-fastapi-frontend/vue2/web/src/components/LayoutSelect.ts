import Vue from 'vue'

interface MultiSelect extends Vue {
  multiple: boolean
  initialInputHeight: number
  resetInputHeight(): void
}

// Element UI 2 caches the input height on mount to allow multiple rows of tags.
export function registerLayoutSelect() {
  Vue.component('ElSelect', {
    extends: Vue.component('ElSelect'),
    watch: {
      selectSize(this: MultiSelect) {
        if (!this.multiple) return
        this.$nextTick(() => {
          const reference = this.$refs.reference as Vue | undefined
          const input = reference?.$el.querySelector('input')
          if (!input) return
          input.style.removeProperty('height')
          this.initialInputHeight = parseFloat(getComputedStyle(input).height)
          this.resetInputHeight()
        })
      },
    },
  })
}
