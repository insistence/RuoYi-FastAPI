/**
 * 模块说明：工具 / 字典。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import useDictStore from '@/store/modules/dict'
import { getDicts } from '@/api/system/dict/data'
/**
 * 获取字典数据
 * @param {...*} args - 参数
 * @returns {unknown} 当前处理结果
 */
export function useDict(...args)
{
  const res = ref({})
  return (() =>
  {
    args.forEach((dictType, index) =>
    {
      res.value[dictType] = []
      const dicts = useDictStore().getDict(dictType)
      if (dicts)
      {
        res.value[dictType] = dicts
      }
      else
      {
        getDicts(dictType).then((resp) =>
        {
          res.value[dictType] = resp.data.map((p) => ({
            label: p.dictLabel,
            value: p.dictValue,
            elTagType: p.listClass,
            elTagClass: p.cssClass,
          }))
          useDictStore().setDict(dictType, res.value[dictType])
        })
      }
    })
    return toRefs(res.value)
  })()
}
