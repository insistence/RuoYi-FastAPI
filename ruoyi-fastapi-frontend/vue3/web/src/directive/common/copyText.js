/**
 * 模块说明：Directive / 公共 / 复制文本。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
export default
{
  /**
   * 之前Mount
   * @param {unknown} el - 组件
   * @param {Object} options1 - Options1
   */
  beforeMount(el, { value, arg })
  {
    if (arg === 'callback')
    {
      el.$copyCallback = value
    }
    else
    {
      el.$copyValue = value
      /**
       * 响应 数据 变化并执行对应处理
       */
      const handler = () =>
      {
        copyTextToClipboard(el.$copyValue)
        if (el.$copyCallback)
        {
          el.$copyCallback(el.$copyValue)
        }
      }
      el.addEventListener('click', handler)
      el.$destroyCopy = () => el.removeEventListener('click', handler)
    }
  },
}
/**
 * 复制文本目标Clipboard
 * @param {unknown} input - 输入
 * @param {Object} options1 - Options1
 * @returns {Boolean} 是否满足对应条件
 */
function copyTextToClipboard(input, { target = document.body } = {})
{
  const element = document.createElement('textarea')
  const previouslyFocusedElement = document.activeElement
  element.value = input
  // Prevent keyboard from showing on mobile
  // Prevent keyboard from showing on mobile
  element.setAttribute('readonly', '')
  element.style.contain = 'strict'
  element.style.position = 'absolute'
  element.style.left = '-9999px'
  element.style.fontSize = '12pt'
  // Prevent zooming on iOS

  // Prevent zooming on iOS

  const selection = document.getSelection()
  const originalRange = selection.rangeCount > 0 && selection.getRangeAt(0)
  target.append(element)
  element.select()
  // Explicit selection workaround for iOS
  // Explicit selection workaround for iOS
  element.selectionStart = 0
  element.selectionEnd = input.length
  let isSuccess = false
  try
  {
    isSuccess = document.execCommand('copy')
  }
  catch
  {
  }
  element.remove()
  if (originalRange)
  {
    selection.removeAllRanges()
    selection.addRange(originalRange)
  }
  // Get the focus back on the previously focused element, if any
  // Get the focus back on the previously focused element, if any
  if (previouslyFocusedElement)
  {
    previouslyFocusedElement.focus()
  }
  return isSuccess
}
