import { localizeDictionary } from '@/i18n/names'
import { getToken } from '@/utils/auth'
import useDictStore, { type DictOption } from '@/store/modules/dict'
import { getDicts } from '@/api/system/dict/data'
import { computed, type ComputedRef } from 'vue'
import { resolveText } from '@/i18n/adapter'

/**
 * 获取字典数据，缓存原始名称及译文，显示标签随语言切换。
 */
export function useDict<T extends string>(...types: T[]) {
  const store = useDictStore()
  const result = {} as Record<T, ComputedRef<DictOption[]>>
  types.forEach((type) => {
    result[type] = computed(() => localizeDictionary(store.getDict(type) ?? [], resolveText))
    if (!store.getDict(type)) {
      const token = getToken()
      getDicts(type).then((response) => {
        if (getToken() !== token) return
        store.setDict(
          type,
          response.data.map((item) => ({
            originalLabel: item.dictLabel ?? '',
            label: item.dictLabel ?? '',
            labelI18n: item.dictLabelI18n || {},
            value: item.dictValue ?? '',
            elTagType: item.listClass,
            elTagClass: item.cssClass,
          }))
        )
      })
    }
  })
  return result
}
