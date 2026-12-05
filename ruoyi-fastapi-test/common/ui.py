from __future__ import annotations

import re
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from playwright.async_api import Locator


def button_name(label: str) -> re.Pattern[str]:
    """
    保留 Vue 字体图标前缀，同时兼容 Ant Design 双字按钮插入的空格。

    :param label: 显示给用户的标签
    :return: 可匹配实际按钮文本的名称模式
    """
    text = r'\s*'.join(re.escape(character) for character in label)
    return re.compile(rf'{text}\s*$')


async def form_layout(form: Locator, submit: Locator) -> tuple[int, int]:
    """
    读取可见表单的布局。

    :param form: 待测表单的定位器
    :param submit: 提交按钮的定位器
    :return: 表单布局高度和提交按钮沿定位父元素累加的纵向偏移，单位为 CSS 像素
    """
    await submit.wait_for(state='visible')
    # 校验应保留正常布局；弹窗的入场缩放只会改变视口中的绘制尺寸。
    height = await form.evaluate('element => element.offsetHeight')
    top = await submit.evaluate("""element => {
        let top = 0;
        for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
        return top;
    }""")
    assert isinstance(height, int) and height > 0
    assert isinstance(top, int)
    return height, top
