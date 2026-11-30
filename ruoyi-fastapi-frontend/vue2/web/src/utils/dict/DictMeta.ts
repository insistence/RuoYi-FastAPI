import type { DictMetaOptions, DictSpec } from '@/types/utils/dict/types'
import DictOptions from './DictOptions'

/**
 * @classdesc 字典元数据
 * @property {String} type 类型
 * @property {Function} request 请求
 * @property {String} label 标签字段
 * @property {String} value 值字段
 */
export default class DictMeta {
  type: string
  request: DictMetaOptions['request']
  responseConverter: DictMetaOptions['responseConverter']
  labelField: string
  valueField: string
  lazy: boolean

  constructor(options: DictMetaOptions) {
    this.type = options.type
    this.request = options.request
    this.responseConverter = options.responseConverter
    this.labelField = options.labelField
    this.valueField = options.valueField
    this.lazy = options.lazy === true
  }
  static parse(options: DictSpec) {
    const custom =
      typeof options === 'string' ? { ...DictOptions.metas[options], type: options } : options
    return new DictMeta({ ...DictOptions.metas['*'], ...custom })
  }
}
