import type { DictData as ApiDictData } from '@/types/api/system/dict.types'
import type Dict from '@/utils/dict/Dict'
import type DictData from '@/utils/dict/DictData'
import type DictMeta from '@/utils/dict/DictMeta'

export type DictRow = ApiDictData & Record<string, unknown>
export type DictResponse = DictRow[] | { content: DictRow[] } | null
export interface DictMetaOptions {
  type: string
  request(meta: DictMeta): Promise<DictResponse>
  responseConverter(response: DictResponse, meta: DictMeta): DictData[]
  labelField: string
  valueField: string
  lazy?: boolean
}
export type DictSpec = string | (Partial<DictMetaOptions> & { type: string })
export interface DictPluginOptions {
  metas?: Record<string, Partial<DictMetaOptions>>
  onCreated?(dict: Dict): void
  onReady?(dict: Dict): void
}
