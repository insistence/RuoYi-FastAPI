"""
身份认证与授权模块：infrastructure service。

公开接口（按定义顺序）:
    RateLimitExceeded: 请求超过 Redis 原子窗口限额
    RateLimitUnavailable: Redis 限流依赖不可用，调用方必须 fail closed
    OidcRateLimiter: 认证限流模块服务层
        enforce: 原子增加计数，超限或 Redis 故障均不静默放行
    AfterCommitCoordinator: 提交后副作用协调模块服务层
        pending_count: 返回尚未处理的回调数量
        callback_errors: 返回已记录的提交后回调异常
        register: 登记一个只应在数据库提交成功后运行的异步闭包
        commit: 先提交数据库，再按登记顺序执行副作用
        rollback: 回滚数据库并丢弃全部提交后副作用

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Awaitable, Callable

from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession


class RateLimitExceeded(ValueError):
    """请求超过 Redis 原子窗口限额"""

    def __init__(self, retry_after: int) -> None:
        """
        创建限流异常

        Args:
            retry_after (int): 建议重试等待秒数

        Returns:
            None: None
        """

        super().__init__('请求过于频繁，请稍后重试')
        self.retry_after = max(1, retry_after)


class RateLimitUnavailable(RuntimeError):
    """Redis 限流依赖不可用，调用方必须 fail closed"""


class OidcRateLimiter:
    """认证限流模块服务层"""

    _SCRIPT = """
local value = redis.call('INCR', KEYS[1])
if value == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
local ttl = redis.call('TTL', KEYS[1])
return {value, ttl}
"""

    @classmethod
    async def enforce(
        cls,
        redis: Redis,
        key: str,
        *,
        limit: int,
        window_seconds: int,
    ) -> None:
        """
        原子增加计数，超限或 Redis 故障均不静默放行

        Args:
            redis (Redis): Redis 客户端
            key (str): 不含 Token、Secret 或用户名原文的限流 Key
            limit (int): 窗口最大请求数
            window_seconds (int): 窗口秒数

        Returns:
            None: None

        Raises:
            RateLimitExceeded: 请求超过限额
            RateLimitUnavailable: Redis 执行失败
        """

        try:
            result = await redis.eval(cls._SCRIPT, 1, key, window_seconds)
            count, ttl = int(result[0]), max(1, int(result[1]))
        except Exception as exc:
            raise RateLimitUnavailable('认证限流服务暂不可用') from exc
        if count > limit:
            raise RateLimitExceeded(ttl)


AfterCommitCallback = Callable[[], Awaitable[None]]


class AfterCommitCoordinator:
    """
    提交后副作用协调模块服务层

    ``register`` 只登记闭包，不会执行；生产调用方必须使用 ``commit`` 或
    ``rollback`` 完成事务，避免在数据库事实落盘前修改缓存
    """

    def __init__(self) -> None:
        """
        创建空的提交后回调队列

        Returns:
            None: None
        """

        self._callbacks: list[AfterCommitCallback] = []
        self._callback_errors: list[Exception] = []

    @property
    def pending_count(self) -> int:
        """
        返回尚未处理的回调数量

        Returns:
            int: 尚未执行的回调数量
        """

        return len(self._callbacks)

    @property
    def callback_errors(self) -> tuple[Exception, ...]:
        """
        返回已记录的提交后回调异常

        Returns:
            tuple[Exception, ...]: 提交后回调异常元组
        """

        return tuple(self._callback_errors)

    async def register(self, callback: AfterCommitCallback) -> None:
        """
        登记一个只应在数据库提交成功后运行的异步闭包

        Args:
            callback (AfterCommitCallback): 不读取可变 ORM 状态的异步副作用闭包

        Returns:
            None: None

        Raises:
            TypeError: callback 不是可调用对象
        """

        if not callable(callback):
            raise TypeError('事务提交后回调必须为可调用对象')
        self._callbacks.append(callback)

    async def commit(self, db: AsyncSession) -> None:
        """
        先提交数据库，再按登记顺序执行副作用

        Args:
            db (AsyncSession): 要提交的异步数据库会话

        Returns:
            None: None

        Raises:
            Exception: 数据库提交失败
        """

        callbacks, self._callbacks = self._callbacks, []
        try:
            await db.commit()
        except Exception:
            callbacks.clear()
            raise
        for callback in callbacks:
            try:
                await callback()
            except Exception as exc:  # noqa: PERF203
                self._callback_errors.append(exc)
        callbacks.clear()

    async def rollback(self, db: AsyncSession) -> None:
        """
        回滚数据库并丢弃全部提交后副作用

        Args:
            db (AsyncSession): 要回滚的异步数据库会话

        Returns:
            None: None
        """

        self._callbacks.clear()
        await db.rollback()
