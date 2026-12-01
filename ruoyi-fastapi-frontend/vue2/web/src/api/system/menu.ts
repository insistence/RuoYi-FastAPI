import { withLocalePatch } from '@/utils/localePayload'
import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  FlatResponse,
  IdBatch,
} from '@/types/api/contracts'
import type {
  CreateMenu,
  Menu,
  MenuQuery,
  MenuSort,
  MenuTree,
  UpdateMenu,
} from '@/types/api/system/menu.types'
import type { RoleMenuQuery } from '@/types/api/system/role.types'

// 查询菜单列表
export function listMenu(query?: MenuQuery) {
  return request<DataResponse<Menu[]>>({
    url: '/system/menu/list',
    method: 'get',
    params: query,
  })
}

// 查询菜单详细
export function getMenu(menuId: EntityId) {
  return request<DataResponse<Menu>>({
    url: '/system/menu/' + menuId,
    method: 'get',
  })
}

// 查询菜单下拉树结构
export function treeselect() {
  return request<DataResponse<MenuTree[]>>({
    url: '/system/menu/treeselect',
    method: 'get',
  })
}

// 根据角色ID查询菜单下拉树结构
export function roleMenuTreeselect(roleId: EntityId) {
  return request<FlatResponse<RoleMenuQuery>>({
    url: '/system/menu/roleMenuTreeselect/' + roleId,
    method: 'get',
  })
}

// 新增菜单
export function addMenu(data: CreateMenu) {
  return request<ApiResponse>({
    url: '/system/menu',
    method: 'post',
    data: withLocalePatch(data),
  })
}

// 修改菜单
export function updateMenu(data: UpdateMenu) {
  return request<ApiResponse>({
    url: '/system/menu',
    method: 'put',
    data: withLocalePatch(data),
  })
}

// 保存菜单排序
export function updateMenuSort(data: MenuSort) {
  return request<ApiResponse>({
    url: '/system/menu/updateSort',
    method: 'put',
    data: data,
  })
}

// 删除菜单
export function delMenu(menuId: IdBatch) {
  return request<ApiResponse>({
    url: '/system/menu/' + menuId,
    method: 'delete',
  })
}
