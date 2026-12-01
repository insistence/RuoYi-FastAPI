from .naming import PluginScaffoldNaming


class PluginFrontendApiScaffoldTemplateBuilder:
    """各宿主框架共用的请求封装模板。"""

    @staticmethod
    def build_api(plugin_id: str) -> str:
        """
        构建前端 API 模板内容。

        :param plugin_id: 插件ID
        :return: 前端 API 模板内容
        """
        return f"""import request from '@/utils/request'

export function ping{PluginScaffoldNaming.to_class_name(plugin_id)}() {{
  return request<{{ message: string }}>({{
    url: '/{plugin_id}/ping',
    method: 'get'
  }})
}}
"""

    @staticmethod
    def build_crud_api(plugin_id: str) -> str:
        """
        构建前端 CRUD API 模板内容。

        :param plugin_id: 插件ID
        :return: 前端 CRUD API 模板内容
        """
        class_name = PluginScaffoldNaming.to_class_name(plugin_id)
        return f"""import type {{ ItemForm, ItemPage, PluginItem }} from './{plugin_id}.types'
{PluginFrontendApiScaffoldTemplateBuilder.build_api(plugin_id).rstrip()}

export async function list{class_name}Items(query: {{ keyword?: string }}) {{
  const response = await request<ItemPage | {{ data: ItemPage }}>({{
    url: '/{plugin_id}/items',
    method: 'get',
    params: query
  }})
  return 'data' in response ? response.data : response
}}

export function add{class_name}Item(data: ItemForm) {{
  return request<PluginItem>({{
    url: '/{plugin_id}/items',
    method: 'post',
    data
  }})
}}

export function update{class_name}Item(itemId: number, data: ItemForm) {{
  return request<PluginItem>({{
    url: '/{plugin_id}/items/' + itemId,
    method: 'put',
    data
  }})
}}

export function del{class_name}Item(itemId: number) {{
  return request<{{ deleted: boolean; itemId: number }}>({{
    url: '/{plugin_id}/items/' + itemId,
    method: 'delete'
  }})
}}
"""

    @staticmethod
    def build_crud_types() -> str:
        """
        生成与后端 CRUD 示例模型对应的插件本地类型。

        :return: 插件记录和表单类型
        """
        return """export interface ItemForm {
  itemName: string
  status: string
  remark: string
}

export interface PluginItem extends ItemForm {
  itemId: number
}

export interface ItemPage {
  rows: PluginItem[]
  total: number
}
"""
