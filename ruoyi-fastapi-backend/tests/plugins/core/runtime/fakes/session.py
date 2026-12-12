"""
自动化测试：session。

公开接口（按定义顺序）:
    FakeSession: 测试用异步数据库会话。
        commit: 记录提交动作。
        rollback: 记录回滚动作。
        execute: 记录 SQL 执行动作。
    FakeSessionLocal: 测试用异步数据库会话工厂。
        audit_session: 获取最后一个审计会话。
        committed_session: 获取最后一个已提交会话。
        executed_session: 获取最后一个执行过 SQL 的会话。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
class FakeSession:
    """测试用异步数据库会话。"""

    def __init__(self) -> None:
        """
        初始化测试用异步数据库会话。

        Returns:
            None: 无返回值。
        """
        self.committed = False
        self.rolled_back = False
        self.executed_statements = []

    async def __aenter__(self) -> 'FakeSession':
        """
        进入异步上下文。

        Returns:
            FakeSession: 处理结果。
        """
        return self

    async def __aexit__(
        self,
        exc_type: object,
        exc: object,
        traceback: object,
    ) -> None:
        """
        退出异步上下文。

        Args:
            exc_type (object): Exc type 参数。
            exc (object): 待处理的异常。
            traceback (object): Traceback 参数。

        Returns:
            None: 无返回值。
        """

    async def commit(self) -> None:
        """
        记录提交动作。

        Returns:
            None: 无返回值。
        """
        self.committed = True

    async def rollback(self) -> None:
        """
        记录回滚动作。

        Returns:
            None: 无返回值。
        """
        self.rolled_back = True

    async def execute(self, statement: object) -> None:
        """
        记录 SQL 执行动作。

        Args:
            statement (object): 待执行的数据库语句。

        Returns:
            None: 无返回值。
        """
        self.executed_statements.append(str(statement))


class FakeSessionLocal:
    """测试用异步数据库会话工厂。"""

    def __init__(self) -> None:
        """
        初始化测试用异步数据库会话工厂。

        Returns:
            None: 无返回值。
        """
        self.last_session: FakeSession | None = None
        self.sessions: list[FakeSession] = []

    def __call__(self) -> FakeSession:
        """
        创建测试会话。

        Returns:
            FakeSession: 处理结果。
        """
        self.last_session = FakeSession()
        self.sessions.append(self.last_session)
        return self.last_session

    @property
    def audit_session(self) -> FakeSession | None:
        """
        获取最后一个审计会话。

        Returns:
            FakeSession | None: 处理结果。
        """
        return self.sessions[-1] if self.sessions else None

    @property
    def committed_session(self) -> FakeSession | None:
        """
        获取最后一个已提交会话。

        Returns:
            FakeSession | None: 处理结果。
        """
        committed_sessions = [session for session in self.sessions if session.committed]
        return committed_sessions[-1] if committed_sessions else None

    @property
    def executed_session(self) -> FakeSession | None:
        """
        获取最后一个执行过 SQL 的会话。

        Returns:
            FakeSession | None: 处理结果。
        """
        executed_sessions = [session for session in self.sessions if session.executed_statements]
        return executed_sessions[-1] if executed_sessions else None
