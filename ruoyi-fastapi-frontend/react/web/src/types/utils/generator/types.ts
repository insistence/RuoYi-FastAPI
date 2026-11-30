export type FieldId = number | null | undefined
export type FieldValue = string | number | boolean | null | undefined | unknown[]
export interface FieldDrag {
  id?: FieldId
  template?: FieldConfig
}
export type Layout = 'colFormItem' | 'rowFormItem'
export type GenerationType = 'file' | 'dialog'
export interface GenerationOptions {
  type: GenerationType
  fileName?: string
}

export interface FieldOption {
  label?: string
  value?: string | number | boolean
  id?: number
  children?: FieldOption[]
}

export interface FieldConfig {
  [attribute: string]: unknown
  tag?: string
  icon?: string
  tagIcon: string
  label?: string
  formId?: number
  renderKey?: number
  vModel?: string
  layout?: Layout
  type?: string
  changeTag?: boolean
  layoutTree?: boolean
  componentName?: string
  span?: number
  gutter?: number
  children?: FieldConfig[]
  options?: FieldOption[]
  defaultValue?: FieldValue
  default?: string
  placeholder?: string
  labelWidth?: number | null
  style?: { width?: string }
  props?: { props: { value?: string; label?: string; children?: string; multiple?: boolean } }
  autosize?: { minRows?: number; maxRows?: number }
  regList?: { pattern: string; message: string }[]
  valueKey?: string
  labelKey?: string
  childrenKey?: string
  fileSize?: number
  sizeUnit?: 'KB' | 'MB' | 'GB'
  document?: string
  class?: string
  align?: 'top' | 'middle' | 'bottom'
  justify?: 'start' | 'end' | 'center' | 'space-around' | 'space-between' | 'space-evenly'
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  multiple?: boolean
  clearable?: boolean
  filterable?: boolean
  showTip?: boolean
  border?: boolean
  range?: boolean
  min?: number
  max?: number
  step?: number
  precision?: number
  maxlength?: number | null
  prepend?: string
  append?: string
  separator?: string
  accept?: string
  action?: string
  name?: string
  size?: string
  buttonText?: string
  dataType?: string
  optionType?: string
  'start-placeholder'?: string
  'end-placeholder'?: string
  'prefix-icon'?: string
  'suffix-icon'?: string
  'controls-position'?: string
  'color-format'?: string
  'active-text'?: string
  'inactive-text'?: string
  'active-color'?: string | null
  'inactive-color'?: string | null
  'list-type'?: string
  format?: string
  'value-format'?: string
  'show-all-levels'?: boolean
  'show-password'?: boolean
  'show-word-limit'?: boolean
  'show-alpha'?: boolean
  'show-text'?: boolean
  'show-score'?: boolean
  'show-stops'?: boolean
  'allow-half'?: boolean
  'auto-upload'?: boolean
  'step-strictly'?: boolean
  'is-range'?: boolean
  'picker-options'?: { selectableRange?: string }
  'range-separator'?: string
  'active-value'?: string | number | boolean
  'inactive-value'?: string | number | boolean
}

export interface FormConfig {
  formRef: string
  formModel: string
  formRules: string
  size: 'default' | 'large' | 'small'
  labelPosition: 'right' | 'left' | 'top'
  labelWidth: number
  gutter: number
  disabled: boolean
  span: number
  formBtns: boolean
  unFocusedComponentBorder?: boolean
}

export interface GenerationConfig extends FormConfig {
  fields: FieldConfig[]
}
