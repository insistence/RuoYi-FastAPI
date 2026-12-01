import type { FieldConfig } from '@/types/utils/generator/types'
import { translateMessage } from '../../i18n/message.ts'

export const drawingDefaultValue: FieldConfig[] = []

export function initDrawingDefaultValue() {
  if (drawingDefaultValue.length === 0) {
    drawingDefaultValue.push({
      layout: 'colFormItem',
      tagIcon: 'input',
      label: translateMessage('tools:builder.fields.phone', '手机号'),
      vModel: 'mobile',
      formId: 6,
      tag: 'el-input',
      placeholder: translateMessage('tools:builder.fields.phonePlaceholder', '请输入手机号'),
      defaultValue: '',
      span: 24,
      style: { width: '100%' },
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
          message: translateMessage('tools:builder.fields.phoneInvalid', '手机号格式错误'),
        },
      ],
    })
  }
}

export function cleanDrawingDefaultValue() {
  drawingDefaultValue.splice(0, drawingDefaultValue.length)
}
