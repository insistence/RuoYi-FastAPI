import Vue from 'vue'
import type { DictSpec } from '@/types/utils/dict/types'
import DictMeta from './DictMeta'
import DictData from './DictData'

/**
 * @classdesc 字典
 * @property {Object} label 标签对象，内部属性名为字典类型名称
 * @property {Object} dict 字段数组，内部属性名为字典类型名称
 * @property {Array.<DictMeta>} _dictMetas 字典元数据数组
 */
export default class Dict {
  owner: Vue | null = null
  label: Record<string, Record<string, string>> = {}
  type: Record<string, DictData[]> = {}
  _loads = new Map<string, number>()
  _dictMetas: DictMeta[] = []

  init(options: DictSpec[] | { types: DictSpec[] }) {
    const opts = Array.isArray(options) ? { types: options } : options
    if (opts.types === undefined) {
      throw new Error('need dict types')
    }
    const ps: Promise<DictData[]>[] = []
    this._dictMetas = opts.types.map((t) => DictMeta.parse(t))
    this._dictMetas.forEach((dictMeta) => {
      const type = dictMeta.type
      Vue.set(this.label, type, {})
      Vue.set(this.type, type, [])
      if (dictMeta.lazy) {
        return
      }
      ps.push(loadDict(this, dictMeta))
    })
    return Promise.all(ps)
  }

  /**
   * 重新加载字典
   * @param {String} type 字典类型
   */
  reloadDict(type: string) {
    const dictMeta = this._dictMetas.find((e) => e.type === type)
    if (dictMeta === undefined) {
      return Promise.reject(`the dict meta of ${type} was not found`)
    }
    return loadDict(this, dictMeta)
  }
}

/**
 * 加载字典
 * @param {Dict} dict 字典
 * @param {DictMeta} dictMeta 字典元数据
 * @returns {Promise}
 */
function loadDict(dict: Dict, dictMeta: DictMeta) {
  const generation = (dict._loads.get(dictMeta.type) || 0) + 1
  dict._loads.set(dictMeta.type, generation)
  return dictMeta.request(dictMeta).then((response) => {
    const type = dictMeta.type
    if (response === null || dict._loads.get(type) !== generation) return dict.type[type]
    let dicts = dictMeta.responseConverter(response, dictMeta)
    if (!(dicts instanceof Array)) {
      console.error('the return of responseConverter must be Array.<DictData>')
      dicts = []
    } else if (dicts.filter((d) => d instanceof DictData).length !== dicts.length) {
      console.error('the type of elements in dicts must be DictData')
      dicts = []
    }
    dict.type[type].splice(0, Number.MAX_SAFE_INTEGER, ...dicts)
    Object.keys(dict.label[type]).forEach((key) => Vue.delete(dict.label[type], key))
    dicts.forEach((d) => {
      Vue.set(dict.label[type], d.value, d.label)
    })
    return dicts
  })
}
