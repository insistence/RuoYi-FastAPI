/**
 * 模块说明：工具 / Generator / Html。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
/* eslint-disable max-len*/
import { trigger } from './config'
let confGlobal
let someSpanIsNot24
/**
 * 对话框容器
 * @param {unknown} str - 字符串
 * @returns {String} 处理后得到的文本
 */
export function dialogWrapper(str)
{
  return `<el-dialog v-model="dialogVisible"  @open="onOpen" @close="onClose" title="Dialog Titile">
    ${str}
    <template #footer>
      <el-button @click="close">取消</el-button>
	  <el-button type="primary" @click="handelConfirm">确定</el-button>
    </template>
  </el-dialog>`
}
/**
 * Vue模板
 * @param {unknown} str - 字符串
 * @returns {String} 处理后得到的文本
 */
export function vueTemplate(str)
{
  return `<template>
    <div class="app-container">
      ${str}
    </div>
  </template>`
}
/**
 * VueScript
 * @param {unknown} str - 字符串
 * @returns {String} 处理后得到的文本
 */
export function vueScript(str)
{
  return `<script setup>
    ${str}
  </script>`
}
/**
 * 样式样式
 * @param {unknown} cssStr - 样式字符串
 * @returns {String} 处理后得到的文本
 */
export function cssStyle(cssStr)
{
  return `<style>
    ${cssStr}
  </style>`
}
/**
 * 构建表单模板
 * @param {unknown} conf - 配置
 * @param {unknown} child - 子节点
 * @param {String} type - 类型
 * @returns {String} 处理后得到的文本
 */
function buildFormTemplate(conf, child, type)
{
  let labelPosition = ''
  if (conf.labelPosition !== 'right')
  {
    labelPosition = `label-position="${conf.labelPosition}"`
  }
  const disabled = conf.disabled ? `:disabled="${conf.disabled}"` : ''
  let str = `<el-form ref="${conf.formRef}" :model="${conf.formModel}" :rules="${conf.formRules}" size="${conf.size}" ${disabled} label-width="${conf.labelWidth}px" ${labelPosition}>
      ${child}
      ${buildFromBtns(conf, type)}
    </el-form>`
  if (someSpanIsNot24)
  {
    str = `<el-row :gutter="${conf.gutter}">
        ${str}
      </el-row>`
  }
  return str
}
/**
 * 构建FromBtns
 * @param {unknown} conf - 配置
 * @param {String} type - 类型
 * @returns {String} 处理后得到的文本
 */
function buildFromBtns(conf, type)
{
  let str = ''
  if (conf.formBtns && type === 'file')
  {
    str = `<el-form-item>
          <el-button type="primary" @click="submitForm">提交</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>`
    if (someSpanIsNot24)
    {
      str = `<el-col :span="24">
          ${str}
        </el-col>`
    }
  }
  return str
}
// span不为24的用el-col包裹

// span不为24的用el-col包裹
/**
 * span不为24的用elcol包裹
 * @param {unknown} element - 元素
 * @param {unknown} str - 字符串
 * @returns {String} 处理后得到的文本
 */
function colWrapper(element, str)
{
  if (someSpanIsNot24 || element.span !== 24)
  {
    return `<el-col :span="${element.span}">
      ${str}
    </el-col>`
  }
  return str
}
const layouts = {
  /**
   * Col表单项
   * @param {unknown} element - 元素
   * @returns {String} 处理后得到的文本
   */
  colFormItem(element)
  {
    let labelWidth = ''
    if (element.labelWidth && element.labelWidth !== confGlobal.labelWidth)
    {
      labelWidth = `label-width="${element.labelWidth}px"`
    }
    const required = !trigger[element.tag] && element.required ? 'required' : ''
    const tagDom = tags[element.tag] ? tags[element.tag](element) : null
    let str = `<el-form-item ${labelWidth} label="${element.label}" prop="${element.vModel}" ${required}>
        ${tagDom}
      </el-form-item>`
    str = colWrapper(element, str)
    return str
  },
  /**
   * 行表单项
   * @param {unknown} element - 元素
   * @returns {String} 处理后得到的文本
   */
  rowFormItem(element)
  {
    const type = element.type === 'default' ? '' : `type="${element.type}"`
    const justify = element.type === 'default' ? '' : `justify="${element.justify}"`
    const align = element.type === 'default' ? '' : `align="${element.align}"`
    const gutter = element.gutter ? `gutter="${element.gutter}"` : ''
    const children = element.children.map((el) => layouts[el.layout](el))
    let str = `<el-row ${type} ${justify} ${align} ${gutter}>
      ${children.join('\n')}
    </el-row>`
    str = colWrapper(element, str)
    return str
  },
}
const tags = {
  /**
   * Elbutton
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-button': (el) =>
  {
    const { tag, disabled } = attrBuilder(el)
    const type = el.type ? `type="${el.type}"` : ''
    const icon = el.icon ? `icon="${el.icon}"` : ''
    const size = el.size ? `size="${el.size}"` : ''
    let child = buildElButtonChild(el)
    if (child) child = `\n${child}\n`
    // 换行
    // 换行
    return `<${el.tag} ${type} ${icon} ${size} ${disabled}>${child}</${el.tag}>`
  },
  /**
   * Elinput
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-input': (el) =>
  {
    const { disabled, vModel, clearable, placeholder, width } = attrBuilder(el)
    const maxlength = el.maxlength ? `:maxlength="${el.maxlength}"` : ''
    const showWordLimit = el['show-word-limit'] ? 'show-word-limit' : ''
    const readonly = el.readonly ? 'readonly' : ''
    const prefixIcon = el['prefix-icon'] ? `prefix-icon='${el['prefix-icon']}'` : ''
    const suffixIcon = el['suffix-icon'] ? `suffix-icon='${el['suffix-icon']}'` : ''
    const showPassword = el['show-password'] ? 'show-password' : ''
    const type = el.type ? `type="${el.type}"` : ''
    const autosize =
      el.autosize && el.autosize.minRows
        ? `:autosize="{minRows: ${el.autosize.minRows}, maxRows: ${el.autosize.maxRows}}"`
        : ''
    let child = buildElInputChild(el)
    if (child) child = `\n${child}\n`
    // 换行
    // 换行
    return `<${el.tag} ${vModel} ${type} ${placeholder} ${maxlength} ${showWordLimit} ${readonly} ${disabled} ${clearable} ${prefixIcon} ${suffixIcon} ${showPassword} ${autosize} ${width}>${child}</${el.tag}>`
  },
  /**
   * Elinputnumber
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-input-number': (el) =>
  {
    const { disabled, vModel, placeholder } = attrBuilder(el)
    const controlsPosition = el['controls-position']
      ? `controls-position=${el['controls-position']}`
      : ''
    const min = el.min ? `:min='${el.min}'` : ''
    const max = el.max ? `:max='${el.max}'` : ''
    const step = el.step ? `:step='${el.step}'` : ''
    const stepStrictly = el['step-strictly'] ? 'step-strictly' : ''
    const precision = el.precision ? `:precision='${el.precision}'` : ''
    return `<${el.tag} ${vModel} ${placeholder} ${step} ${stepStrictly} ${precision} ${controlsPosition} ${min} ${max} ${disabled}></${el.tag}>`
  },
  /**
   * Elselect
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-select': (el) =>
  {
    const { disabled, vModel, clearable, placeholder, width } = attrBuilder(el)
    const filterable = el.filterable ? 'filterable' : ''
    const multiple = el.multiple ? 'multiple' : ''
    let child = buildElSelectChild(el)
    if (child) child = `\n${child}\n`
    // 换行
    // 换行
    return `<${el.tag} ${vModel} ${placeholder} ${disabled} ${multiple} ${filterable} ${clearable} ${width}>${child}</${el.tag}>`
  },
  /**
   * Elradiogroup
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-radio-group': (el) =>
  {
    const { disabled, vModel } = attrBuilder(el)
    const size = `size="${el.size}"`
    let child = buildElRadioGroupChild(el)
    if (child) child = `\n${child}\n`
    // 换行
    // 换行
    return `<${el.tag} ${vModel} ${size} ${disabled}>${child}</${el.tag}>`
  },
  /**
   * Elcheckboxgroup
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-checkbox-group': (el) =>
  {
    const { disabled, vModel } = attrBuilder(el)
    const size = `size="${el.size}"`
    const min = el.min ? `:min="${el.min}"` : ''
    const max = el.max ? `:max="${el.max}"` : ''
    let child = buildElCheckboxGroupChild(el)
    if (child) child = `\n${child}\n`
    // 换行
    // 换行
    return `<${el.tag} ${vModel} ${min} ${max} ${size} ${disabled}>${child}</${el.tag}>`
  },
  /**
   * Elswitch
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-switch': (el) =>
  {
    const { disabled, vModel } = attrBuilder(el)
    const activeText = el['active-text'] ? `active-text="${el['active-text']}"` : ''
    const inactiveText = el['inactive-text'] ? `inactive-text="${el['inactive-text']}"` : ''
    const activeColor = el['active-color'] ? `active-color="${el['active-color']}"` : ''
    const inactiveColor = el['inactive-color'] ? `inactive-color="${el['inactive-color']}"` : ''
    const activeValue =
      el['active-value'] !== true ? `:active-value='${JSON.stringify(el['active-value'])}'` : ''
    const inactiveValue =
      el['inactive-value'] !== false
        ? `:inactive-value='${JSON.stringify(el['inactive-value'])}'`
        : ''
    return `<${el.tag} ${vModel} ${activeText} ${inactiveText} ${activeColor} ${inactiveColor} ${activeValue} ${inactiveValue} ${disabled}></${el.tag}>`
  },
  /**
   * Elcascader
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-cascader': (el) =>
  {
    const { disabled, vModel, clearable, placeholder, width } = attrBuilder(el)
    const options = el.options ? `:options="${el.vModel}Options"` : ''
    const props = el.props ? `:props="${el.vModel}Props"` : ''
    const showAllLevels = el['show-all-levels'] ? '' : ':show-all-levels="false"'
    const filterable = el.filterable ? 'filterable' : ''
    const separator = el.separator === '/' ? '' : `separator="${el.separator}"`
    return `<${el.tag} ${vModel} ${options} ${props} ${width} ${showAllLevels} ${placeholder} ${separator} ${filterable} ${clearable} ${disabled}></${el.tag}>`
  },
  /**
   * Elslider
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-slider': (el) =>
  {
    const { disabled, vModel } = attrBuilder(el)
    const min = el.min ? `:min='${el.min}'` : ''
    const max = el.max ? `:max='${el.max}'` : ''
    const step = el.step ? `:step='${el.step}'` : ''
    const range = el.range ? 'range' : ''
    const showStops = el['show-stops'] ? `:show-stops="${el['show-stops']}"` : ''
    return `<${el.tag} ${min} ${max} ${step} ${vModel} ${range} ${showStops} ${disabled}></${el.tag}>`
  },
  /**
   * Eltimepicker
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-time-picker': (el) =>
  {
    const { disabled, vModel, clearable, placeholder, width } = attrBuilder(el)
    const startPlaceholder = el['start-placeholder']
      ? `start-placeholder="${el['start-placeholder']}"`
      : ''
    const endPlaceholder = el['end-placeholder'] ? `end-placeholder="${el['end-placeholder']}"` : ''
    const rangeSeparator = el['range-separator'] ? `range-separator="${el['range-separator']}"` : ''
    const isRange = el['is-range'] ? 'is-range' : ''
    const format = el.format ? `format="${el.format}"` : ''
    const valueFormat = el['value-format'] ? `value-format="${el['value-format']}"` : ''
    const pickerOptions = el['picker-options']
      ? `:picker-options='${JSON.stringify(el['picker-options'])}'`
      : ''
    return `<${el.tag} ${vModel} ${isRange} ${format} ${valueFormat} ${pickerOptions} ${width} ${placeholder} ${startPlaceholder} ${endPlaceholder} ${rangeSeparator} ${clearable} ${disabled}></${el.tag}>`
  },
  /**
   * Eldatepicker
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-date-picker': (el) =>
  {
    const { disabled, vModel, clearable, placeholder, width } = attrBuilder(el)
    const startPlaceholder = el['start-placeholder']
      ? `start-placeholder="${el['start-placeholder']}"`
      : ''
    const endPlaceholder = el['end-placeholder'] ? `end-placeholder="${el['end-placeholder']}"` : ''
    const rangeSeparator = el['range-separator'] ? `range-separator="${el['range-separator']}"` : ''
    const format = el.format ? `format="${el.format}"` : ''
    const valueFormat = el['value-format'] ? `value-format="${el['value-format']}"` : ''
    const type = el.type === 'date' ? '' : `type="${el.type}"`
    const readonly = el.readonly ? 'readonly' : ''
    return `<${el.tag} ${type} ${vModel} ${format} ${valueFormat} ${width} ${placeholder} ${startPlaceholder} ${endPlaceholder} ${rangeSeparator} ${clearable} ${readonly} ${disabled}></${el.tag}>`
  },
  /**
   * Elrate
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-rate': (el) =>
  {
    const { disabled, vModel } = attrBuilder(el)
    const max = el.max ? `:max='${el.max}'` : ''
    const allowHalf = el['allow-half'] ? 'allow-half' : ''
    const showText = el['show-text'] ? 'show-text' : ''
    const showScore = el['show-score'] ? 'show-score' : ''
    return `<${el.tag} ${vModel} ${allowHalf} ${showText} ${showScore} ${disabled}></${el.tag}>`
  },
  /**
   * Elcolorpicker
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-color-picker': (el) =>
  {
    const { disabled, vModel } = attrBuilder(el)
    const size = `size="${el.size}"`
    const showAlpha = el['show-alpha'] ? 'show-alpha' : ''
    const colorFormat = el['color-format'] ? `color-format="${el['color-format']}"` : ''
    return `<${el.tag} ${vModel} ${size} ${showAlpha} ${colorFormat} ${disabled}></${el.tag}>`
  },
  /**
   * Elupload
   * @param {unknown} el - 组件
   * @returns {String} 处理后得到的文本
   */
  'el-upload': (el) =>
  {
    const disabled = el.disabled ? ":disabled='true'" : ''
    const action = el.action ? `:action="${el.vModel}Action"` : ''
    const multiple = el.multiple ? 'multiple' : ''
    const listType = el['list-type'] !== 'text' ? `list-type="${el['list-type']}"` : ''
    const accept = el.accept ? `accept="${el.accept}"` : ''
    const name = el.name !== 'file' ? `name="${el.name}"` : ''
    const autoUpload = el['auto-upload'] === false ? ':auto-upload="false"' : ''
    const beforeUpload = `:before-upload="${el.vModel}BeforeUpload"`
    const fileList = `:file-list="${el.vModel}fileList"`
    const ref = `ref="${el.vModel}"`
    let child = buildElUploadChild(el)
    if (child) child = `\n${child}\n`
    // 换行
    // 换行
    return `<${el.tag} ${ref} ${fileList} ${action} ${autoUpload} ${multiple} ${beforeUpload} ${listType} ${accept} ${name} ${disabled}>${child}</${el.tag}>`
  },
}
/**
 * AttrBuilder
 * @param {unknown} el - 组件
 * @returns {Object} 处理后得到的对象
 */
function attrBuilder(el)
{
  return {
    vModel: `v-model="${confGlobal.formModel}.${el.vModel}"`,
    clearable: el.clearable ? 'clearable' : '',
    placeholder: el.placeholder ? `placeholder="${el.placeholder}"` : '',
    width: el.style && el.style.width ? ':style="{width: \'100%\'}"' : '',
    disabled: el.disabled ? ":disabled='true'" : '',
  }
}
// el-buttin 子级

// el-buttin 子级
/**
 * elbuttin 子级
 * @param {unknown} conf - 配置
 * @returns {String} 处理后得到的文本
 */
function buildElButtonChild(conf)
{
  const children = []
  if (conf.default)
  {
    children.push(conf.default)
  }
  return children.join('\n')
}
// el-input innerHTML

// el-input innerHTML
/**
 * elinput innerHTML
 * @param {unknown} conf - 配置
 * @returns {String} 处理后得到的文本
 */
function buildElInputChild(conf)
{
  const children = []
  if (conf.prepend)
  {
    children.push(`<template slot="prepend">${conf.prepend}</template>`)
  }
  if (conf.append)
  {
    children.push(`<template slot="append">${conf.append}</template>`)
  }
  return children.join('\n')
}
/**
 * 构建组件选择子节点
 * @param {unknown} conf - 配置
 * @returns {String} 处理后得到的文本
 */
function buildElSelectChild(conf)
{
  const children = []
  if (conf.options && conf.options.length)
  {
    children.push(
      `<el-option v-for="(item, index) in ${conf.vModel}Options" :key="index" :label="item.label" :value="item.value" :disabled="item.disabled"></el-option>`
    )
  }
  return children.join('\n')
}
/**
 * 构建组件单选项分组子节点
 * @param {unknown} conf - 配置
 * @returns {String} 处理后得到的文本
 */
function buildElRadioGroupChild(conf)
{
  const children = []
  if (conf.options && conf.options.length)
  {
    const tag = conf.optionType === 'button' ? 'el-radio-button' : 'el-radio'
    const border = conf.border ? 'border' : ''
    children.push(
      `<${tag} v-for="(item, index) in ${conf.vModel}Options" :key="index" :value="item.value" :disabled="item.disabled" ${border}>{{item.label}}</${tag}>`
    )
  }
  return children.join('\n')
}
/**
 * 构建组件复选项分组子节点
 * @param {unknown} conf - 配置
 * @returns {String} 处理后得到的文本
 */
function buildElCheckboxGroupChild(conf)
{
  const children = []
  if (conf.options && conf.options.length)
  {
    const tag = conf.optionType === 'button' ? 'el-checkbox-button' : 'el-checkbox'
    const border = conf.border ? 'border' : ''
    children.push(
      `<${tag} v-for="(item, index) in ${conf.vModel}Options" :key="index" :label="item.value" :value="item.label" :disabled="item.disabled" ${border} />`
    )
  }
  return children.join('\n')
}
/**
 * 构建组件上传子节点
 * @param {unknown} conf - 配置
 * @returns {String} 处理后得到的文本
 */
function buildElUploadChild(conf)
{
  const list = []
  if (conf['list-type'] === 'picture-card') list.push('<i class="el-icon-plus"></i>')
  else
    list.push(
      `<el-button size="small" type="primary" icon="el-icon-upload">${conf.buttonText}</el-button>`
    )
  if (conf.showTip)
    list.push(
      `<div slot="tip" class="el-upload__tip">只能上传不超过 ${conf.fileSize}${conf.sizeUnit} 的${conf.accept}文件</div>`
    )
  return list.join('\n')
}
/**
 * 生成UpHtml
 * @param {unknown} conf - 配置
 * @param {String} type - 类型
 * @returns {unknown} 当前处理结果
 */
export function makeUpHtml(conf, type)
{
  const htmlList = []
  confGlobal = conf
  someSpanIsNot24 = conf.fields.some((item) => item.span !== 24)
  conf.fields.forEach((el) =>
  {
    htmlList.push(layouts[el.layout](el))
  })
  const htmlStr = htmlList.join('\n')
  let temp = buildFormTemplate(conf, htmlStr, type)
  if (type === 'dialog')
  {
    temp = dialogWrapper(temp)
  }
  confGlobal = null
  return temp
}
