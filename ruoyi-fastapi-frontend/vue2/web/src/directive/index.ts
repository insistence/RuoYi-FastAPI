import type { VueConstructor } from 'vue'
import hasRole from './permission/hasRole'
import hasPermi from './permission/hasPermi'
import dialogDrag from './dialog/drag'
import dialogDragWidth from './dialog/dragWidth'
import dialogDragHeight from './dialog/dragHeight'
import clipboard from './module/clipboard'

const install = function (Vue: VueConstructor) {
  Vue.directive('hasRole', hasRole)
  Vue.directive('hasPermi', hasPermi)
  Vue.directive('clipboard', clipboard)
  Vue.directive('dialogDrag', dialogDrag)
  Vue.directive('dialogDragWidth', dialogDragWidth)
  Vue.directive('dialogDragHeight', dialogDragHeight)
}

const host = window as Window & {
  Vue?: VueConstructor
  hasRole?: typeof hasRole
  hasPermi?: typeof hasPermi
}
if (host.Vue) {
  host['hasRole'] = hasRole
  host['hasPermi'] = hasPermi
  host.Vue.use(install)
}

export default install
