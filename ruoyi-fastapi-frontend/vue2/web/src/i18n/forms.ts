import type Vue from 'vue'
import type { VueConstructor } from 'vue'
function isFormItem(vm: Vue): vm is Vue & { getRules(...args: unknown[]): unknown } {
  return vm.$options.name === 'ElFormItem'
}
function isForm(vm: Vue): vm is Vue & {
  fields: { validateState: string; validate(trigger: string, done: () => void): void }[]
} {
  return vm.$options.name === 'ElForm'
}
import { resolveRuleMessages } from './validation.ts'

export default {
  install(Vue: VueConstructor) {
    Vue.mixin({
      created(this: Vue) {
        if (!isFormItem(this)) return
        const getRules = this.getRules
        this.getRules = (...args) => resolveRuleMessages(getRules(...args))
      },
      watch: {
        '$locale.locale'(this: Vue) {
          if (!isForm(this)) return
          this.$nextTick(() => {
            this.fields
              .filter((field) => field.validateState === 'error')
              .forEach((field) => {
                field.validate('', () => {})
              })
          })
        },
      },
    })
  },
}
