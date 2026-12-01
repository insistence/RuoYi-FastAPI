import type { DictRow } from '@/types/utils/dict/types'
import type DictMeta from './DictMeta'
import DictOptions from './DictOptions'
import DictData from './DictData'

export default function (dict: DictRow, dictMeta: DictMeta) {
  const label = determineDictField(dict, dictMeta.labelField, ...DictOptions.DEFAULT_LABEL_FIELDS)
  const value = determineDictField(dict, dictMeta.valueField, ...DictOptions.DEFAULT_VALUE_FIELDS)
  const rawLabel = label && dict[label]
  const rawValue = value && dict[value]
  return new DictData(
    String(rawLabel ?? ''),
    typeof rawValue === 'number' ? rawValue : String(rawValue ?? ''),
    dict
  )
}

/**
 * 确定字典字段
 * @param {DictData} dict
 * @param  {...String} fields
 */
function determineDictField(dict: DictRow, ...fields: string[]) {
  return fields.find((f) => Object.prototype.hasOwnProperty.call(dict, f))
}
