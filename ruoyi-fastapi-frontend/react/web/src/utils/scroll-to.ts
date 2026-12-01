function easeInOutQuad(t: number, b: number, c: number, d: number) {
  t /= d / 2
  if (t < 1) {
    return (c / 2) * t * t + b
  }
  t--
  return (-c / 2) * (t * (t - 2) - 1) + b
}

// requestAnimationFrame with a fallback for embedded browsers.
const embeddedWindow = window as Window & {
  webkitRequestAnimationFrame?: typeof window.requestAnimationFrame
  mozRequestAnimationFrame?: typeof window.requestAnimationFrame
}
const requestAnimFrame = (
  window.requestAnimationFrame ||
  embeddedWindow.webkitRequestAnimationFrame ||
  embeddedWindow.mozRequestAnimationFrame ||
  ((callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(performance.now()), 1000 / 60))
).bind(window)

function getScrollingElement(): Element {
  return document.scrollingElement ?? document.documentElement
}

/**
 * @param {number} to
 * @param {number} duration
 * @param {Function} callback
 */
export function scrollTo(to: number, duration = 500, callback?: () => void) {
  const element = getScrollingElement()
  const start = element.scrollTop
  const change = to - start
  const increment = 20
  let currentTime = 0
  const animateScroll = function () {
    // increment the time
    currentTime += increment
    // find the value with the quadratic in-out easing function
    const val = easeInOutQuad(currentTime, start, change, duration)
    // move the document.body
    element.scrollTop = val
    // do the animation unless its over
    if (currentTime < duration) {
      requestAnimFrame(animateScroll)
    } else {
      if (callback && typeof callback === 'function') {
        // the animation is done so lets callback
        callback()
      }
    }
  }
  animateScroll()
}
