"""
系统管理模块：dept service。

公开接口（按定义顺序）:
    DeptService: 部门管理模块服务层
        get_dept_tree_services: 获取部门树信息service
        get_dept_for_edit_option_services: 获取部门编辑部门树信息service
        get_dept_list_services: 获取部门列表信息service
        check_dept_data_scope_services: 校验部门是否有数据权限service
        check_dept_name_unique_services: 校验部门名称是否唯一service
        add_dept_services: 新增部门信息service
        edit_dept_services: 编辑部门信息service
        update_dept_sort_services: 批量保存部门显示顺序
        parse_dept_sort_items: 解析并校验部门排序参数
        delete_dept_services: 删除部门信息service
        dept_detail_services: 获取部门详细信息service
        list_to_tree: 工具方法：根据部门列表信息生成树形嵌套数据
        replace_first: 工具方法：替换字符串
        update_parent_dept_status_normal: 更新父部门状态为正常
        update_dept_children: 更新子部门信息

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Sequence
from typing import Any

from sqlalchemy import ColumnElement
from sqlalchemy.ext.asyncio import AsyncSession

from common.constant import CommonConstant
from common.vo import CrudResponseModel
from exceptions.exception import ServiceException, ServiceWarning
from module_admin.dao.dept_dao import DeptDao
from module_admin.entity.do.dept_do import SysDept
from module_admin.entity.vo.dept_vo import DeleteDeptModel, DeptModel, DeptSortModel, DeptTreeModel
from utils.common_util import CamelCaseUtil


class DeptService:
    """部门管理模块服务层"""

    @classmethod
    async def get_dept_tree_services(
        cls,
        query_db: AsyncSession,
        page_object: DeptModel,
        data_scope_sql: ColumnElement,
    ) -> list[dict[str, Any]]:
        """
        获取部门树信息service

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeptModel): 查询参数对象
            data_scope_sql (ColumnElement): 数据权限对应的查询sql语句

        Returns:
            list[dict[str, Any]]: 部门树信息对象
        """
        dept_list_result = await DeptDao.get_dept_list_for_tree(query_db, page_object, data_scope_sql)
        dept_tree_model_result = cls.list_to_tree(dept_list_result)
        dept_tree_result = [dept.model_dump(exclude_unset=True, by_alias=True) for dept in dept_tree_model_result]

        return dept_tree_result

    @classmethod
    async def get_dept_for_edit_option_services(
        cls,
        query_db: AsyncSession,
        page_object: DeptModel,
        data_scope_sql: ColumnElement,
    ) -> list[dict[str, Any]]:
        """
        获取部门编辑部门树信息service

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeptModel): 查询参数对象
            data_scope_sql (ColumnElement): 数据权限对应的查询sql语句

        Returns:
            list[dict[str, Any]]: 部门树信息对象
        """
        dept_list_result = await DeptDao.get_dept_info_for_edit_option(query_db, page_object, data_scope_sql)

        return CamelCaseUtil.transform_result(dept_list_result)

    @classmethod
    async def get_dept_list_services(
        cls,
        query_db: AsyncSession,
        page_object: DeptModel,
        data_scope_sql: ColumnElement,
    ) -> list[dict[str, Any]]:
        """
        获取部门列表信息service

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeptModel): 分页查询参数对象
            data_scope_sql (ColumnElement): 数据权限对应的查询sql语句

        Returns:
            list[dict[str, Any]]: 部门列表信息对象
        """
        dept_list_result = await DeptDao.get_dept_list(query_db, page_object, data_scope_sql)

        return CamelCaseUtil.transform_result(dept_list_result)

    @classmethod
    async def check_dept_data_scope_services(
        cls,
        query_db: AsyncSession,
        dept_id: int,
        data_scope_sql: ColumnElement,
    ) -> CrudResponseModel:
        """
        校验部门是否有数据权限service

        Args:
            query_db (AsyncSession): orm对象
            dept_id (int): 部门id
            data_scope_sql (ColumnElement): 数据权限对应的查询sql语句

        Returns:
            CrudResponseModel: 校验结果

        Raises:
            ServiceException: 未满足当前函数显式校验的约束时抛出。
        """
        depts = await DeptDao.get_dept_list(query_db, DeptModel(deptId=dept_id), data_scope_sql)
        if depts:
            return CrudResponseModel(is_success=True, message='校验通过')
        raise ServiceException(message='没有权限访问部门数据')

    @classmethod
    async def check_dept_name_unique_services(
        cls,
        query_db: AsyncSession,
        page_object: DeptModel,
    ) -> bool:
        """
        校验部门名称是否唯一service

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeptModel): 部门对象

        Returns:
            bool: 校验结果
        """
        dept_id = -1 if page_object.dept_id is None else page_object.dept_id
        dept = await DeptDao.get_dept_detail_by_info(
            query_db, DeptModel(deptName=page_object.dept_name, parentId=page_object.parent_id)
        )
        if dept and dept.dept_id != dept_id:
            return CommonConstant.NOT_UNIQUE
        return CommonConstant.UNIQUE

    @classmethod
    async def add_dept_services(
        cls,
        query_db: AsyncSession,
        page_object: DeptModel,
    ) -> CrudResponseModel:
        """
        新增部门信息service

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeptModel): 新增部门对象

        Returns:
            CrudResponseModel: 新增部门校验结果

        Raises:
            ServiceException: 未满足当前函数显式校验的约束时抛出。
            e: 未满足当前函数显式校验的约束时抛出。
        """
        if not await cls.check_dept_name_unique_services(query_db, page_object):
            raise ServiceException(message=f'新增部门{page_object.dept_name}失败，部门名称已存在')
        parent_info = await DeptDao.get_dept_by_id(query_db, page_object.parent_id)
        if parent_info.status != CommonConstant.DEPT_NORMAL:
            raise ServiceException(message=f'部门{parent_info.dept_name}停用，不允许新增')
        page_object.ancestors = f'{parent_info.ancestors},{page_object.parent_id}'
        try:
            await DeptDao.add_dept_dao(query_db, page_object)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='新增成功')
        except Exception as e:
            await query_db.rollback()
            raise e

    @classmethod
    async def edit_dept_services(
        cls,
        query_db: AsyncSession,
        page_object: DeptModel,
    ) -> CrudResponseModel:
        """
        编辑部门信息service

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeptModel): 编辑部门对象

        Returns:
            CrudResponseModel: 编辑部门校验结果

        Raises:
            ServiceException: 未满足当前函数显式校验的约束时抛出。
            e: 未满足当前函数显式校验的约束时抛出。
        """
        if not await cls.check_dept_name_unique_services(query_db, page_object):
            raise ServiceException(message=f'修改部门{page_object.dept_name}失败，部门名称已存在')
        if page_object.dept_id == page_object.parent_id:
            raise ServiceException(message=f'修改部门{page_object.dept_name}失败，上级部门不能是自己')
        if (
            page_object.status == CommonConstant.DEPT_DISABLE
            and (await DeptDao.count_normal_children_dept_dao(query_db, page_object.dept_id)) > 0
        ):
            raise ServiceException(message=f'修改部门{page_object.dept_name}失败，该部门包含未停用的子部门')
        new_parent_dept = await DeptDao.get_dept_by_id(query_db, page_object.parent_id)
        old_dept = await DeptDao.get_dept_by_id(query_db, page_object.dept_id)
        try:
            if new_parent_dept and old_dept:
                new_ancestors = f'{new_parent_dept.ancestors},{new_parent_dept.dept_id}'
                old_ancestors = old_dept.ancestors
                page_object.ancestors = new_ancestors
                await cls.update_dept_children(query_db, page_object.dept_id, new_ancestors, old_ancestors)
            edit_dept = page_object.model_dump(exclude_unset=True, exclude={'create_time', 'update_time'})
            await DeptDao.edit_dept_dao(query_db, edit_dept)
            if (
                page_object.status == CommonConstant.DEPT_NORMAL
                and page_object.ancestors
                and page_object.ancestors != 0
            ):
                await cls.update_parent_dept_status_normal(query_db, page_object)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='更新成功')
        except Exception as e:
            await query_db.rollback()
            raise e

    @classmethod
    async def update_dept_sort_services(
        cls,
        query_db: AsyncSession,
        page_object: DeptSortModel,
        data_scope_sql: ColumnElement | None = None,
    ) -> CrudResponseModel:
        """
        批量保存部门显示顺序

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeptSortModel): 部门排序参数
            data_scope_sql (ColumnElement | None): 数据权限对应的查询sql语句

        Returns:
            CrudResponseModel: 保存结果

        Raises:
            ServiceException: 未满足当前函数显式校验的约束时抛出。
        """
        dept_sort_list = cls.parse_dept_sort_items(page_object)
        try:
            if data_scope_sql is not None:
                for item in dept_sort_list:
                    await cls.check_dept_data_scope_services(query_db, item['dept_id'], data_scope_sql)
            await DeptDao.update_dept_sort_dao(query_db, dept_sort_list)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='保存成功')
        except ServiceException:
            await query_db.rollback()
            raise
        except Exception as exc:
            await query_db.rollback()
            raise ServiceException(message='保存排序异常，请联系管理员') from exc

    @classmethod
    def parse_dept_sort_items(cls, page_object: DeptSortModel) -> list[dict[str, int]]:
        """
        解析并校验部门排序参数

        Args:
            page_object (DeptSortModel): 部门排序参数

        Returns:
            list[dict[str, int]]: 部门id与显示顺序列表

        Raises:
            ServiceException: 未满足当前函数显式校验的约束时抛出。
        """
        dept_id_values = [value.strip() for value in page_object.dept_ids.split(',') if value.strip()]
        order_num_values = [value.strip() for value in page_object.order_nums.split(',') if value.strip()]
        if not dept_id_values or len(dept_id_values) != len(order_num_values):
            raise ServiceException(message='部门排序参数不正确')
        try:
            dept_ids = [int(value) for value in dept_id_values]
            order_nums = [int(value) for value in order_num_values]
        except ValueError as exc:
            raise ServiceException(message='部门排序参数不正确') from exc
        if any(dept_id <= 0 for dept_id in dept_ids) or any(order_num < 0 for order_num in order_nums):
            raise ServiceException(message='部门排序参数不正确')
        if len(set(dept_ids)) != len(dept_ids):
            raise ServiceException(message='部门排序参数不正确')

        return [
            {'dept_id': dept_id, 'order_num': order_num}
            for dept_id, order_num in zip(dept_ids, order_nums, strict=True)
        ]

    @classmethod
    async def delete_dept_services(
        cls,
        query_db: AsyncSession,
        page_object: DeleteDeptModel,
    ) -> CrudResponseModel:
        """
        删除部门信息service

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeleteDeptModel): 删除部门对象

        Returns:
            CrudResponseModel: 删除部门校验结果

        Raises:
            e: 未满足当前函数显式校验的约束时抛出。
            ServiceException: 未满足当前函数显式校验的约束时抛出。
        """
        if page_object.dept_ids:
            dept_id_list = page_object.dept_ids.split(',')
            try:
                for dept_id in dept_id_list:
                    if (await DeptDao.count_children_dept_dao(query_db, int(dept_id))) > 0:
                        raise ServiceWarning(message='存在下级部门,不允许删除')
                    if (await DeptDao.count_dept_user_dao(query_db, int(dept_id))) > 0:
                        raise ServiceWarning(message='部门存在用户,不允许删除')

                    await DeptDao.delete_dept_dao(query_db, DeptModel(deptId=dept_id))
                await query_db.commit()
                return CrudResponseModel(is_success=True, message='删除成功')
            except Exception as e:
                await query_db.rollback()
                raise e
        else:
            raise ServiceException(message='传入部门id为空')

    @classmethod
    async def dept_detail_services(
        cls,
        query_db: AsyncSession,
        dept_id: int,
    ) -> DeptModel:
        """
        获取部门详细信息service

        Args:
            query_db (AsyncSession): orm对象
            dept_id (int): 部门id

        Returns:
            DeptModel: 部门id对应的信息
        """
        dept = await DeptDao.get_dept_detail_by_id(query_db, dept_id=dept_id)
        result = DeptModel(**CamelCaseUtil.transform_result(dept)) if dept else DeptModel()

        return result

    @classmethod
    def list_to_tree(cls, permission_list: Sequence[SysDept]) -> list[DeptTreeModel]:
        """
        工具方法：根据部门列表信息生成树形嵌套数据

        Args:
            permission_list (Sequence[SysDept]): 部门列表信息

        Returns:
            list[DeptTreeModel]: 部门树形嵌套数据
        """
        _permission_list = [
            DeptTreeModel(id=item.dept_id, label=item.dept_name, parentId=item.parent_id) for item in permission_list
        ]
        # 转成id为key的字典
        mapping: dict[int, DeptTreeModel] = dict(zip([i.id for i in _permission_list], _permission_list, strict=False))

        # 树容器
        container: list[DeptTreeModel] = []

        for d in _permission_list:
            # 如果找不到父级项，则是根节点
            parent = mapping.get(d.parent_id)
            if parent is None:
                container.append(d)
            else:
                children: list[DeptTreeModel] = parent.children
                if not children:
                    children = []
                children.append(d)
                parent.children = children

        return container

    @classmethod
    async def replace_first(
        cls,
        original_str: str,
        old_str: str,
        new_str: str,
    ) -> str:
        """
        工具方法：替换字符串

        Args:
            original_str (str): 需要替换的原始字符串
            old_str (str): 用于匹配的字符串
            new_str (str): 替换的字符串

        Returns:
            str: 替换后的字符串
        """
        if original_str.startswith(old_str):
            return original_str.replace(old_str, new_str, 1)
        return original_str

    @classmethod
    async def update_parent_dept_status_normal(
        cls,
        query_db: AsyncSession,
        dept: DeptModel,
    ) -> None:
        """
        更新父部门状态为正常

        Args:
            query_db (AsyncSession): orm对象
            dept (DeptModel): 部门对象

        Returns:
            None:
        """
        dept_id_list = dept.ancestors.split(',')
        await DeptDao.update_dept_status_normal_dao(query_db, list(map(int, dept_id_list)))

    @classmethod
    async def update_dept_children(
        cls,
        query_db: AsyncSession,
        dept_id: int,
        new_ancestors: str,
        old_ancestors: str,
    ) -> None:
        """
        更新子部门信息

        Args:
            query_db (AsyncSession): orm对象
            dept_id (int): 部门id
            new_ancestors (str): 新的祖先
            old_ancestors (str): 旧的祖先

        Returns:
            None:
        """
        children = await DeptDao.get_children_dept_dao(query_db, dept_id)
        update_children = []
        for child in children:
            child_ancestors = await cls.replace_first(child.ancestors, old_ancestors, new_ancestors)
            update_children.append({'dept_id': child.dept_id, 'ancestors': child_ancestors})
        if children:
            await DeptDao.update_dept_children_dao(query_db, update_children)
