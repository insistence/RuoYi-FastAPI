import type { DateRangeQuery, IsoTimestamp, PageQuery } from '../contracts'

export interface EditGenTable extends GenTable {
  params?: GenTableParams | null
}

export interface GenDataSource {
  name: string
  dbType: string
  isDefault?: boolean
}

export interface GenTableDbRow {
  tableName?: string | null
  tableComment?: string | null
  createTime?: IsoTimestamp | null
  updateTime?: IsoTimestamp | null
}

export interface GenTableDetail {
  info?: GenTable | null
  rows?: GenTableColumn[] | null
  tables?: GenTable[] | null
}

export interface GenTableColumn extends GenTableColumnBase {
  capPythonField?: string | null
  pk?: boolean | null
  increment?: boolean | null
  required?: boolean | null
  unique?: boolean | null
  insert?: boolean | null
  edit?: boolean | null
  list?: boolean | null
  query?: boolean | null
  superColumn?: boolean | null
  usableColumn?: boolean | null
  timeKind?: string | null
  voType?: string | null
}

export interface GenTableColumnBase {
  columnId?: number | null
  tableId?: number | null
  columnName?: string | null
  columnComment?: string | null
  columnType?: string | null
  pythonType?: string | null
  pythonField?: string | null
  isPk?: string | null
  isIncrement?: string | null
  isRequired?: string | null
  isUnique?: string | null
  isInsert?: string | null
  isEdit?: string | null
  isList?: string | null
  isQuery?: string | null
  queryType?: string | null
  htmlType?: string | null
  dictType?: string | null
  sort?: number | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
}

export interface GenTable extends GenTableBase {
  pkColumn?: GenTableColumn | null
  subTable?: GenTable | null
  columns?: GenTableColumn[] | null
  treeCode?: string | null
  treeParentCode?: string | null
  treeName?: string | null
  parentMenuId?: number | null
  parentMenuName?: string | null
  view?: boolean
  sub?: boolean | null
  tree?: boolean | null
  crud?: boolean | null
}

export interface GenTableBase {
  tableId?: number | null
  tableName?: string | null
  tableComment?: string | null
  dataSourceName?: string | null
  subTableName?: string | null
  subTableFkName?: string | null
  className?: string | null
  tplCategory?: string | null
  tplWebType?: string | null
  packageName?: string | null
  moduleName?: string | null
  businessName?: string | null
  functionName?: string | null
  functionAuthor?: string | null
  formColNum?: 1 | 2 | 3
  genType?: '0' | '1' | null
  genPath?: string | null
  options?: string | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export type GenTablePageQuery = GenTableQuery & PageQuery

export interface GenTableParams {
  treeCode?: string | null
  treeParentCode?: string | null
  treeName?: string | null
  parentMenuId?: number | null
  genView?: boolean
  i18nSourceLocale?: string | null
  i18nLocales?: string[] | null
  i18nTranslations?: Record<string, Record<string, string>> | null
}

export type GenTableQuery = DateRangeQuery & GenTableBase

export interface GenTableRow extends GenTableBase {
  columns?: GenTableColumnBase[] | null
}
