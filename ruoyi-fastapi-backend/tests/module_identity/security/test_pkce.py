"""
自动化测试：pkce。

公开接口（按定义顺序）:
    test_s256_round_trip_and_mismatch: Verify s256 round trip and mismatch.
    test_plain_and_invalid_lengths_are_rejected: Verify plain and invalid lengths are rejected.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import pytest  # noqa: I001

from module_identity.security.pkce import (
    PkceError,
    generate_code_challenge,
    generate_code_verifier,
    verify_code_challenge,
)


_VERIFIER_LENGTH = 64
_CHALLENGE_LENGTH = 43


def test_s256_round_trip_and_mismatch() -> None:
    """
    Verify s256 round trip and mismatch.

    Returns:
        None: 无返回值。
    """
    verifier = generate_code_verifier()
    challenge = generate_code_challenge(verifier)

    assert len(verifier) == _VERIFIER_LENGTH
    assert len(challenge) == _CHALLENGE_LENGTH
    assert verify_code_challenge(verifier, challenge)
    assert not verify_code_challenge(f'{verifier}a', challenge)


def test_plain_and_invalid_lengths_are_rejected() -> None:
    """
    Verify plain and invalid lengths are rejected.

    Returns:
        None: 无返回值。
    """
    with pytest.raises(PkceError):
        verify_code_challenge('a' * 43, 'a' * 43, method='plain')
    with pytest.raises(ValueError):
        generate_code_verifier(42)
    with pytest.raises(PkceError):
        generate_code_challenge('a' * 42)
    assert not verify_code_challenge('a' * 43, '!' * 43)
