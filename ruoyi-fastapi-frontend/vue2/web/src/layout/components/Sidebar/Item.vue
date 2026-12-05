<script lang="ts">
import type { FunctionalComponentOptions } from 'vue'
export default {
  name: 'MenuItem',
  functional: true,
  props: {
    icon: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      default: '',
    },
  },
  render(h, context) {
    const { icon, title } = context.props
    const vnodes = []

    if (icon && icon !== '#') {
      vnodes.push(h('svg-icon', { props: { iconClass: icon } }))
    }

    if (title) {
      vnodes.push(
        h(
          'span',
          { slot: 'title', class: 'menu-title', attrs: title.length > 5 ? { title } : {} },
          title
        )
      )
    }
    return vnodes
  },
} satisfies FunctionalComponentOptions<{ icon: string; title: string }>
</script>
