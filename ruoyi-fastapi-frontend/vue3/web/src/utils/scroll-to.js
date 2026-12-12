/**
 * 模块说明：工具 / 滚动to。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
Math.easeInOutQuad = function (t, b, c, d)
{
  t /= d / 2
  if (t < 1)
  {
    return (c / 2) * t * t + b
  }
  t--
  return (-c / 2) * (t * (t - 2) - 1) + b
}
// requestAnimationFrame for Smart Animating http://goo.gl/sx5sts
const requestAnimFrame = (function ()
{
  return (
    window.requestAnimationFrame ||
    window.webkitRequestAnimationFrame ||
    window.mozRequestAnimationFrame ||
    function (callback)
    {
      window.setTimeout(callback, 1000 / 60)
    }
  )
})()
/**
 * Because it's so fucking difficult 目标 detect the scrolling 元素, just move them 全部
 * @param {unknown} amount - 方法使用的 amount
 */

function move(amount)
{
  document.documentElement.scrollTop = amount
  document.body.parentNode.scrollTop = amount
  document.body.scrollTop = amount
}
/**
 * 位置
 * @returns {unknown} 当前处理结果
 */
function position()
{
  return (
    document.documentElement.scrollTop ||
    document.body.parentNode.scrollTop ||
    document.body.scrollTop
  )
}
/**
 * 滚动目标
 * @param {unknown} to - 目标
 * @param {unknown} duration - 方法使用的 duration
 * @param {Function} callback - 方法使用的 callback
 */
export function scrollTo(to, duration, callback)
{
  const start = position()
  const change = to - start
  const increment = 20
  let currentTime = 0
  duration = typeof duration === 'undefined' ? 500 : duration
  /**
   * Animate滚动
   */
  const animateScroll = function ()
  {
    // increment the time
    currentTime += increment
    // find the value with the quadratic in-out easing function
    // find the value with the quadratic in-out easing function
    const val = Math.easeInOutQuad(currentTime, start, change, duration)
    // move the document.body
    // move the document.body
    move(val)
    // do the animation unless its over
    // do the animation unless its over
    if (currentTime < duration)
    {
      requestAnimFrame(animateScroll)
    }
    else
    {
      if (callback && typeof callback === 'function')
      {
        // the animation is done so lets callback
        callback()
      }
    }
  }
  animateScroll()
}
