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


async def form_layout(form: Locator, submit: Locator) -> tuple[float, float]:
    """
    读取可见表单的布局。

    :param form: 待测表单的定位器
    :param submit: 提交按钮的定位器
    :return: 表单高度和提交按钮相对视口的纵坐标，单位为 CSS 像素
    """
    form_box = await form.bounding_box()
    submit_box = await submit.bounding_box()
    assert form_box and submit_box
    return form_box['height'], submit_box['y']
