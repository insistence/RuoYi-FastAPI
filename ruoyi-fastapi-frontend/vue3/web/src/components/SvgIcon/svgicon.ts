import type { App } from 'vue'
import * as components from '@element-plus/icons-vue'

export default {
  install(app: App) {
    for (const [name, component] of Object.entries(components)) {
      app.component(name, component)
    }
  },
}
