import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type {
  EditGenTable,
  GenDataSource,
  GenTableDbRow,
  GenTableDetail,
  GenTablePageQuery,
  GenTableRow,
} from '@/types/api/tool/gen.types'

// 查询代码生成数据源选项
export function listDataSources() {
  return request<DataResponse<GenDataSource[]>>({
    url: '/tool/gen/dataSources',
    method: 'get',
  })
}

// 查询生成表数据
export function listTable(query: GenTablePageQuery) {
  return request<PageResponse<GenTableRow>>({
    url: '/tool/gen/list',
    method: 'get',
    params: query,
  })
}
// 查询db数据库列表
export function listDbTable(query: GenTablePageQuery) {
  return request<PageResponse<GenTableDbRow>>({
    url: '/tool/gen/db/list',
    method: 'get',
    params: query,
  })
}

// 查询表详细信息
export function getGenTable(tableId: EntityId) {
  return request<DataResponse<GenTableDetail>>({
    url: '/tool/gen/' + tableId,
    method: 'get',
  })
}

// 修改代码生成信息
export function updateGenTable(data: EditGenTable) {
  return request<ApiResponse>({
    url: '/tool/gen',
    method: 'put',
    data: data,
  })
}

// 导入表
export function importTable(data: { tables: string; dataSourceName?: string | null }) {
  return request<ApiResponse>({
    url: '/tool/gen/importTable',
    method: 'post',
    params: data,
  })
}

// 创建表
export function createTable(data: { sql: string; dataSourceName?: string | null }) {
  return request<ApiResponse>({
    url: '/tool/gen/createTable',
    method: 'post',
    params: data,
  })
}

// 预览生成代码
export function previewTable(tableId: EntityId) {
  return request<DataResponse<Record<string, string>>>({
    url: '/tool/gen/preview/' + tableId,
    method: 'get',
  })
}

// 删除表数据
export function delTable(tableId: IdBatch) {
  return request<ApiResponse>({
    url: '/tool/gen/' + tableId,
    method: 'delete',
  })
}

// 生成代码（自定义路径）
export function genCode(tableName: string, dataSourceName?: string | null) {
  return request<ApiResponse>({
    url: '/tool/gen/genCode/' + tableName,
    method: 'get',
    params: { dataSourceName },
  })
}

// 同步数据库
export function synchDb(tableName: string, dataSourceName?: string | null) {
  return request<DataResponse<string>>({
    url: '/tool/gen/synchDb/' + tableName,
    method: 'get',
    params: { dataSourceName },
  })
}
