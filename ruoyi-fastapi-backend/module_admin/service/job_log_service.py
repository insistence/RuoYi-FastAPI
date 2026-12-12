"""
系统管理模块：job log service。

公开接口（按定义顺序）:
    JobLogService: 定时任务日志管理模块服务层
        get_job_log_list_services: 获取定时任务日志列表信息service
        add_job_log_services: 新增定时任务日志信息service
        delete_job_log_services: 删除定时任务日志信息service
        clear_job_log_services: 清除定时任务日志信息service
        export_job_log_list_services: 导出定时任务日志信息service

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import json
from typing import Any

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Session

from common.vo import CrudResponseModel, PageModel
from module_admin.dao.job_log_dao import JobLogDao
from module_admin.entity.vo.job_vo import DeleteJobLogModel, JobLogModel, JobLogPageQueryModel
from module_admin.service.dict_service import DictDataService
from utils.excel_util import ExcelUtil


class JobLogService:
    """定时任务日志管理模块服务层"""

    @classmethod
    async def get_job_log_list_services(
        cls,
        query_db: AsyncSession,
        query_object: JobLogPageQueryModel,
        is_page: bool = False,
    ) -> PageModel | list[dict[str, Any]]:
        """
        获取定时任务日志列表信息service

        Args:
            query_db (AsyncSession): orm对象
            query_object (JobLogPageQueryModel): 查询参数对象
            is_page (bool): 是否开启分页

        Returns:
            PageModel | list[dict[str, Any]]: 定时任务日志列表信息对象
        """
        job_log_list_result = await JobLogDao.get_job_log_list(query_db, query_object, is_page)

        return job_log_list_result

    @classmethod
    def add_job_log_services(
        cls,
        query_db: Session,
        page_object: JobLogModel,
    ) -> CrudResponseModel:
        """
        新增定时任务日志信息service

        Args:
            query_db (Session): orm对象
            page_object (JobLogModel): 新增定时任务日志对象

        Returns:
            CrudResponseModel: 新增定时任务日志校验结果
        """
        try:
            JobLogDao.add_job_log_dao(query_db, page_object)
            query_db.commit()
            result = {'is_success': True, 'message': '新增成功'}
        except Exception as e:
            query_db.rollback()
            result = {'is_success': False, 'message': str(e)}

        return CrudResponseModel(**result)

    @classmethod
    async def delete_job_log_services(
        cls,
        query_db: AsyncSession,
        page_object: DeleteJobLogModel,
    ) -> CrudResponseModel:
        """
        删除定时任务日志信息service

        Args:
            query_db (AsyncSession): orm对象
            page_object (DeleteJobLogModel): 删除定时任务日志对象

        Returns:
            CrudResponseModel: 删除定时任务日志校验结果

        Raises:
            e: 未满足当前函数显式校验的约束时抛出。
        """
        if page_object.job_log_ids:
            job_log_id_list = page_object.job_log_ids.split(',')
            try:
                for job_log_id in job_log_id_list:
                    await JobLogDao.delete_job_log_dao(query_db, JobLogModel(jobLogId=job_log_id))
                await query_db.commit()
                result = {'is_success': True, 'message': '删除成功'}
            except Exception as e:
                await query_db.rollback()
                raise e
        else:
            result = {'is_success': False, 'message': '传入定时任务日志id为空'}
        return CrudResponseModel(**result)

    @classmethod
    async def clear_job_log_services(cls, query_db: AsyncSession) -> CrudResponseModel:
        """
        清除定时任务日志信息service

        Args:
            query_db (AsyncSession): orm对象

        Returns:
            CrudResponseModel: 清除定时任务日志校验结果

        Raises:
            e: 未满足当前函数显式校验的约束时抛出。
        """
        try:
            await JobLogDao.clear_job_log_dao(query_db)
            await query_db.commit()
            result = {'is_success': True, 'message': '清除成功'}
        except Exception as e:
            await query_db.rollback()
            raise e

        return CrudResponseModel(**result)

    @staticmethod
    async def export_job_log_list_services(request: Request, job_log_list: list) -> bytes:
        """
        导出定时任务日志信息service

        Args:
            request (Request): Request对象
            job_log_list (list): 定时任务日志信息列表

        Returns:
            bytes: 定时任务日志信息对应excel的二进制数据
        """
        # 创建一个映射字典，将英文键映射到中文键
        mapping_dict = {
            'jobLogId': '任务日志编码',
            'jobId': '任务ID',
            'executionId': '执行ID',
            'jobName': '任务名称',
            'jobGroup': '任务组名',
            'jobStore': '调度存储',
            'jobExecutor': '任务执行器',
            'invokeTarget': '调用目标字符串',
            'jobArgs': '位置参数',
            'jobKwargs': '关键字参数',
            'jobTrigger': '任务触发器',
            'jobMessage': '日志信息',
            'status': '执行状态',
            'exceptionInfo': '异常信息',
            'scheduledTime': '计划执行时刻',
            'runDurationMs': '执行耗时（毫秒）',
            'timeZone': '任务时区',
            'startTime': '执行开始时间',
            'endTime': '执行结束时间',
            'createTime': '创建时间',
        }

        job_executor_list = await DictDataService.query_dict_data_list_from_cache_services(
            request.app.state.redis, dict_type='sys_job_executor'
        )
        job_executor_option = [
            {'label': item.get('dictLabel'), 'value': item.get('dictValue')} for item in job_executor_list
        ]
        job_executor_option_dict = {item.get('value'): item for item in job_executor_option}

        for item in job_log_list:
            item['jobArgs'] = json.dumps(item.get('jobArgs'), ensure_ascii=False)
            item['jobKwargs'] = json.dumps(item.get('jobKwargs'), ensure_ascii=False)
            if item.get('status') == '0':
                item['status'] = '正常'
            else:
                item['status'] = '失败'
            if str(item.get('jobExecutor')) in job_executor_option_dict:
                item['jobExecutor'] = job_executor_option_dict.get(str(item.get('jobExecutor'))).get('label')
        binary_data = ExcelUtil.export_list2excel(job_log_list, mapping_dict)

        return binary_data
