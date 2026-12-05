import { nextTick } from 'vue'

let activeTransition: ViewTransition | undefined

export async function changeTheme(event: MouseEvent | undefined, toggle: () => boolean) {
  activeTransition?.skipTransition()
  if (
    !document.startViewTransition ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    toggle()
    return
  }

  const pointer = event && (event.clientX !== 0 || event.clientY !== 0)
  const x = pointer ? event.clientX : window.innerWidth / 2
  const y = pointer ? event.clientY : window.innerHeight / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  let dark: boolean | undefined
  const update = () => {
    if (dark === undefined) dark = toggle()
    return nextTick()
  }

  let transition: ViewTransition
  try {
    transition = document.startViewTransition(update)
  } catch {
    await update()
    return
  }
  activeTransition = transition
  try {
    await transition.ready
    const clips = [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
    await document.documentElement.animate(
      { clipPath: dark ? clips.reverse() : clips },
      {
        duration: 650,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        fill: 'forwards',
        pseudoElement: dark ? '::view-transition-old(root)' : '::view-transition-new(root)',
      }
    ).finished
  } catch {
    // Even skipped transitions run their update callback.
    await transition.updateCallbackDone.catch(update)
  } finally {
    if (activeTransition === transition) activeTransition = undefined
  }
}
