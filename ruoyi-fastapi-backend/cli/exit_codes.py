"""
命令行工具模块：exit codes。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
SUCCESS = 0
ARGUMENT_ERROR = 2
DEPENDENCY_ERROR = 10
DATABASE_ERROR = 20
REDIS_ERROR = 21
SCHEDULER_ERROR = 22
GUARD_REJECTED = 30
RUNTIME_ERROR = 50
