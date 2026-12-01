import Clipboard from 'clipboard'
import type { DirectiveOptions } from 'vue'

interface ClipboardState {
  instance?: Clipboard
  text?: string
  cut?: boolean
  success?: (event: Clipboard.Event) => void
  error?: (event: Clipboard.Event) => void
}
const states = new WeakMap<HTMLElement, ClipboardState>()

function update(el: HTMLElement, arg: string | undefined, value: unknown) {
  const state = states.get(el) ?? {}
  states.set(el, state)
  if (arg === 'success' || arg === 'error') {
    state[arg] = typeof value === 'function' ? (event) => value(event) : undefined
    return
  }
  state.text = String(value ?? '')
  state.cut = arg === 'cut'
  if (state.instance) return
  const instance = new Clipboard(el, {
    text: () => state.text ?? '',
    action: () => (state.cut ? 'cut' : 'copy'),
  })
  instance.on('success', (event) => state.success?.(event))
  instance.on('error', (event) => state.error?.(event))
  state.instance = instance
}

export default {
  bind(el, binding) {
    update(el, binding.arg, binding.value)
  },
  update(el, binding) {
    update(el, binding.arg, binding.value)
  },
  unbind(el, binding) {
    const state = states.get(el)
    if (!state) return
    if (binding.arg === 'success' || binding.arg === 'error') {
      delete state[binding.arg]
    } else {
      state.instance?.destroy()
      delete state.instance
    }
    if (!state.instance && !state.success && !state.error) states.delete(el)
  },
} satisfies DirectiveOptions
