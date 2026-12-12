/**
 * 模块说明：工具 / Generator / Drawing默认。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
export const drawingDefaultValue = []
/**
 * 初始化表单设计默认值
 */
export function initDrawingDefaultValue()
{
  if (drawingDefaultValue.length === 0)
  {
    drawingDefaultValue.push({
      layout: 'colFormItem',
      tagIcon: 'input',
      label: '手机号',
      vModel: 'mobile',
      formId: 6,
      tag: 'el-input',
      placeholder: '请输入手机号',
      defaultValue: '',
      span: 24,
      style: {
        width: '100%',
      },
      clearable: true,
      prepend: '',
      append: '',
      'prefix-icon': 'Cellphone',
      'suffix-icon': '',
      maxlength: 11,
      'show-word-limit': true,
      readonly: false,
      disabled: false,
      required: true,
      changeTag: true,
      regList: [
        {
          pattern: '/^1(3|4|5|7|8|9)\\d{9}$/',
          message: '手机号格式错误',
        },
      ],
    })
  }
}
/**
 * Clean表单设计默认值
 */
export function cleanDrawingDefaultValue()
{
  drawingDefaultValue.splice(0, drawingDefaultValue.length)
}
