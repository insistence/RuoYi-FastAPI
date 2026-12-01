import type VueInstance from 'vue'
import type { VueConstructor } from 'vue'
import type { DictPluginOptions } from '@/types/utils/dict/types'
import Dict from './Dict'
import { mergeOptions } from './DictOptions'

export default function (Vue: VueConstructor, options: DictPluginOptions) {
  mergeOptions(options)
  Vue.mixin({
    data(this: VueInstance) {
      if (
        this.$options === undefined ||
        this.$options.dicts === undefined ||
        this.$options.dicts === null
      ) {
        return {}
      }
      const dict = new Dict()
      dict.owner = this
      return {
        dict,
      }
    },
    watch: {
      '$store.state.dict.revision'(this: VueInstance) {
        if (!(this.dict instanceof Dict)) return
        for (const meta of this.dict._dictMetas || []) {
          if (!meta.lazy) this.dict.reloadDict(meta.type).catch(() => {})
        }
      },
      '$locale.locale'(this: VueInstance) {
        if (!(this.dict instanceof Dict)) return
        Object.entries(this.dict.type).forEach(([type, rows]) => {
          rows.forEach((row) => Vue.set(this.dict.label[type], row.value, row.label))
        })
      },
    },
    created(this: VueInstance) {
      if (!(this.dict instanceof Dict)) {
        return
      }
      options.onCreated && options.onCreated(this.dict)
      this.dict.init(this.$options.dicts || []).then(() => {
        options.onReady && options.onReady(this.dict)
        this.$nextTick(() => {
          this.$emit('dictReady', this.dict)
          if (this.$options.methods && this.$options.methods.onDictReady instanceof Function) {
            this.$options.methods.onDictReady.call(this, this.dict)
          }
        })
      })
    },
  })
}
