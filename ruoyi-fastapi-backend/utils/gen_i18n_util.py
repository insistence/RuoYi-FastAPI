import io
import json
import re
from typing import Any, Never

from babel import Locale, UnknownLocaleError
from babel.messages.catalog import Catalog
from babel.messages.pofile import PoFileError, read_po, write_po

from config.env import I18nConfig
from exceptions.exception import ServiceWarning
from i18n.registry import LocaleRegistry
from module_generator.entity.vo.gen_vo import GenTableColumnModel, GenTableModel
from utils.gen_util import GenProjectLayout, GenUtils


class GenI18nUtil:
    """
    生成模块的独立语言资源与增量合并工具。

    :cvar KEY_PATTERN: 检查消息键格式的正则表达式
    :cvar PO_LINE_PATTERN: 校验 PO 消息行语法的正则表达式
    :ivar framework: 目标前端框架
    :ivar layout: 本次生成识别到的前后端工程目录
    :ivar frontend_src: 目标应用源码在生成包中的路径
    :ivar docs_path: 当前业务待译清单及接入说明共用的路径前缀
    :ivar app_root: 生成翻译资源时使用的应用根目录
    :ivar source_locale: 源消息使用的语言标识
    :ivar locales: 生成翻译资源的目标语言列表
    :ivar translations: 按语言和消息键索引的译文
    :ivar namespace: 隔离当前资源的命名空间
    :ivar frontend: 前端部分的配置
    :ivar backend: 后端部分的配置或处理对象
    :ivar field_prefixes: 生成字段消息键时识别的前缀
    """

    KEY_PATTERN = re.compile(r'^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*$')
    PO_LINE_PATTERN = re.compile(r'^(?:msg(?:ctxt|id(?:_plural)?|str(?:\[\d+\])?)\s+)?"(?:[^"\\]|\\.)*"$')

    def __init__(self, table: GenTableModel) -> None:
        """
        从目标应用配置确定语言，保留表注释作为基准文案。

        :param table: 本次生成使用的业务表副本
        :raises ServiceWarning: 生成基准语言与目标应用或后端配置不一致
        """
        self.framework = GenUtils.get_web_framework(table.tpl_web_type)
        self.layout = GenProjectLayout.discover(table.tpl_web_type)
        self.frontend_src = self.layout.frontend_src_path(self.framework)
        self.app_root = self.layout.frontend_root / self.framework / 'web'
        try:
            options = json.loads(table.options or '{}')
        except (TypeError, ValueError):
            self.invalid_configuration()
        if not isinstance(options, dict):
            self.invalid_configuration()
        selected = options.get('i18nLocales')
        if selected is not None and (not isinstance(selected, list) or not selected):
            self.invalid_configuration()
        # 显式语言参数适用于独立部署的后端；没有参数时才尝试读取同仓库目标应用。
        # Docker 等仅部署后端的场景使用后端已注册语言作为生成默认值，不要求挂载前端源码。
        self.source_locale = I18nConfig.SOURCE_LOCALE
        enabled = LocaleRegistry.enabled_locales()
        meta_path = self.app_root / 'src/i18n/locale-meta.json'
        if selected is None and meta_path.is_file():
            try:
                meta = json.loads(meta_path.read_text(encoding='utf-8'))
                self.source_locale = meta['sourceLocale']
                enabled = [item['code'] for item in meta['locales'] if item.get('enabled')]
                if not enabled or self.source_locale not in enabled:
                    self.invalid_configuration()
            except (OSError, KeyError, TypeError, ValueError):
                self.invalid_configuration()
        requested_source = options.get('i18nSourceLocale') or self.source_locale
        if requested_source != self.source_locale or self.source_locale != I18nConfig.SOURCE_LOCALE:
            raise ServiceWarning(
                message=f'生成基准语言必须与目标应用及后端一致：{self.source_locale}',
                msg_key='generator.i18nSourceLocaleMismatch',
                msg_params={'locale': self.source_locale},
            )
        try:
            self.locales = list(
                dict.fromkeys(
                    LocaleRegistry.normalize_locale(code) for code in [self.source_locale, *(selected or enabled)]
                )
            )
        except (TypeError, ValueError):
            self.invalid_configuration()
        self.translations = options.get('i18nTranslations') or {}
        if not isinstance(self.translations, dict) or any(
            locale not in self.locales
            or not isinstance(entries, dict)
            or any(not isinstance(key, str) or not isinstance(value, str) for key, value in entries.items())
            for locale, entries in self.translations.items()
        ):
            self.invalid_configuration()
        self.namespace = f'generated.{table.module_name}.{table.business_name}'
        if not table.module_name or not table.business_name or not self.KEY_PATTERN.fullmatch(self.namespace):
            self.invalid_configuration()
        self.docs_path = f'{self.layout.backend_root.name}/docs/code-generation/{self.framework}/{self.namespace}'
        self.frontend = {locale: {} for locale in self.locales}
        self.backend = {locale: {} for locale in self.locales}
        self.field_prefixes = {id(column): 'fields' for column in table.columns or []}
        if table.sub_table:
            self.field_prefixes.update(
                {id(column): f'subfields.{table.sub_table.business_name}' for column in table.sub_table.columns or []}
            )
        name = table.function_name or table.business_name
        for suffix, source in {
            'title': name,
            'createTitle': f'添加{name}',
            'editTitle': f'修改{name}',
            'detailTitle': f'{name}详情',
            'deleteConfirm': f'是否确认删除{name}编号为“{{{{ids}}}}”的数据项？',
        }.items():
            self.text(suffix, source)

    @staticmethod
    def invalid_configuration() -> Never:
        """
        拒绝无法安全注册或插值的生成参数。

        :raises ServiceWarning: 国际化生成配置无效，请检查语言列表与译文占位符
        """
        raise ServiceWarning(
            message='国际化生成配置无效，请检查语言列表与译文占位符',
            msg_key='generator.i18nInvalidConfiguration',
        )

    def key(self, suffix: str) -> str:
        """
        生成可由静态扫描识别的完整前端消息标识。

        :param suffix: 模块内稳定语义路径
        :return: 完整命名空间和消息标识
        """
        if not self.KEY_PATTERN.fullmatch(suffix):
            self.invalid_configuration()
        return f'{self.namespace}:{suffix}'

    def text(self, suffix: str, source: str, english: str | None = None) -> str:
        """
        登记模板文案，未提供的目标语言译文保持为空。

        :param suffix: 模块内稳定语义路径
        :param source: 基准文案
        :param english: 已知且无需推断业务含义的英文译文
        :return: 完整前端消息标识
        """
        key = self.key(suffix)
        placeholders = set(re.findall(r'\{\{([^{}]+)\}\}', source))
        for locale in self.locales:
            value = source if locale == self.source_locale else english if locale == 'en-US' and english else ''
            if locale != self.source_locale:
                value = self.translations.get(locale, {}).get(suffix, value)
            if value and set(re.findall(r'\{\{([^{}]+)\}\}', value)) != placeholders:
                self.invalid_configuration()
            self.frontend[locale][suffix] = value
        return key

    def menu_translations(self, key: str) -> dict[str, str]:
        """
        从生成配置中取出平台菜单已有的译名。

        :param key: 菜单标题或按钮对应的翻译键
        :return: 已有译文的语言与名称映射
        """
        return {
            locale: entries[key]
            for locale, entries in self.translations.items()
            if locale != self.source_locale and entries.get(key, '').strip()
        }

    @classmethod
    def _field_label(cls, column: GenTableColumnModel) -> str:
        """
        从列描述或列名提取用于翻译的字段标签。

        :param column: 待生成语言资源的字段
        :return: 去除括号说明的字段标签
        """
        label = column.column_comment or column.column_name
        if not label:
            cls.invalid_configuration()
        return label.split('（', 1)[0]

    def field_key(self, column: GenTableColumnModel, suffix: str = 'label') -> str:
        """
        根据代码字段生成标签、占位符或必填提示。

        :param column: 主表或子表字段
        :param suffix: label、input、select 或 required
        :return: 完整前端字段消息标识
        """
        label = self._field_label(column)
        source = {'label': label, 'input': f'请输入{label}', 'select': f'请选择{label}', 'required': f'{label}不能为空'}
        if suffix not in source:
            self.invalid_configuration()
        prefix = self.field_prefixes.get(id(column), 'fields')
        return self.text(f'{prefix}.{column.python_field}.{suffix}', source[suffix])

    def backend_text(self, suffix: str, source: str, english: str | None = None) -> str:
        """
        登记后端 gettext 消息，使用与前端独立的语义路径。

        :param suffix: 模块内稳定消息路径
        :param source: 基准文案，插值使用命名百分号形式
        :param english: 已知英文译文
        :return: 完整后端消息标识
        """
        self.key(suffix)
        key = f'{self.namespace}.{suffix}'
        placeholders = set(re.findall(r'%\(([^)]+)\)[sdf]', source))
        for locale in self.locales:
            value = source if locale == self.source_locale else english if locale == 'en-US' and english else ''
            if locale != self.source_locale:
                value = self.translations.get(locale, {}).get(f'backend.{suffix}', value)
            if value and set(re.findall(r'%\(([^)]+)\)[sdf]', value)) != placeholders:
                self.invalid_configuration()
            self.backend[locale][key] = re.sub(r'%(?!\([A-Za-z_][A-Za-z0-9_]*\)[sdf])', '%%', value)
        return key

    def backend_field_key(self, column: GenTableColumnModel, suffix: str = 'label') -> str:
        """
        生成后端校验与导出字段消息。

        :param column: 主表或子表字段
        :param suffix: label 或 required
        :return: 完整后端字段消息标识
        """
        label = self._field_label(column)
        if suffix not in {'label', 'required'}:
            self.invalid_configuration()
        prefix = self.field_prefixes.get(id(column), 'fields')
        source = label if suffix == 'label' else f'{label}不能为空'
        return self.backend_text(f'{prefix}.{column.python_field}.{suffix}', source)

    @staticmethod
    def nest(values: dict[str, str]) -> dict[str, Any]:
        """
        将稳定点路径转换为独立命名空间内的嵌套字典。

        :param values: 点路径及文案
        :return: 嵌套资源字典
        """
        result = {}
        for key, value in values.items():
            target = result
            parts = key.split('.')
            for part in parts[:-1]:
                target = target.setdefault(part, {})
            target[parts[-1]] = value
        return result

    @classmethod
    def merge_json(cls, existing: dict[str, Any], generated: dict[str, Any]) -> dict[str, Any]:
        """
        只补充缺失键，不覆盖已有人工文案或删除旧键。

        :param existing: 已有语言资源
        :param generated: 本次生成资源
        :return: 合并后的资源
        """
        result = dict(existing)
        for key, value in generated.items():
            if key not in result:
                result[key] = value
            elif isinstance(value, dict) and isinstance(result[key], dict):
                result[key] = cls.merge_json(result[key], value)
        return result

    @staticmethod
    def po_content(entries: dict[str, str], locale: str) -> str:
        """
        生成可合并到 core 域的 gettext 文本。

        :param entries: 稳定消息标识和译文
        :param locale: 目标语言
        :return: PO 文件内容
        """
        try:
            catalog = Catalog(locale=Locale.parse(locale, sep='-'), domain='core')
        except (ValueError, UnknownLocaleError):
            catalog = Catalog(domain='core')
        for key, value in entries.items():
            catalog.add(key, value)
        output = io.BytesIO()
        write_po(output, catalog, width=120, sort_output=True, omit_header=False)
        return output.getvalue().decode('utf-8')

    @classmethod
    def read_catalog(cls, content: str) -> Catalog:
        """
        严格解析词库，避免宽松解析器静默截断未加引号的人工译文。

        :param content: PO 文件内容
        :return: 已校验的词库
        :raises ValueError: 输入包含不受支持的 PO 语句
        """
        for raw_line in content.lstrip('\ufeff').splitlines():
            line = raw_line.strip()
            if line and not line.startswith('#') and not cls.PO_LINE_PATTERN.fullmatch(line):
                raise ValueError('Invalid PO statement')
        return read_po(io.StringIO(content), abort_invalid=True)

    @classmethod
    def merge_po(cls, existing: str, generated: str) -> str:
        """
        合并模块消息，保留已有 gettext 译文和消息标志。

        :param existing: 目标目录已有 PO 内容
        :param generated: 新增模块 PO 内容
        :return: 合并后的完整 PO 内容
        """
        catalog = cls.read_catalog(existing)
        additions = cls.read_catalog(generated)
        for message in additions:
            if message.id and message.id not in catalog:
                catalog.add(message.id, message.string, flags=message.flags)
        output = io.BytesIO()
        write_po(output, catalog, width=120, sort_output=True)
        return output.getvalue().decode('utf-8')

    def backend_catalog_path(self, locale: str) -> str:
        """
        获取当前业务模块在生成包中的后端 PO 路径。

        :param locale: 目标语言
        :return: 当前业务模块在生成包中的后端 PO 路径
        """
        return f'{self.layout.backend_root.name}/i18n/catalogs/{locale}/LC_MESSAGES/core/{self.namespace}.po'

    def frontend_catalog_path(self, locale: str) -> str:
        """
        获取目标前端框架下的模块语言资源路径。

        :param locale: 目标语言
        :return: 相对仓库根目录的 JSON 文件路径
        """
        return f'{self.frontend_src}/i18n/locales/{locale}/{self.namespace}.json'

    @classmethod
    def merge_content(cls, relative_path: str, existing: str, generated: str) -> str:
        """
        按资源类型保留已有人工翻译。

        :param relative_path: 生成包内相对路径
        :param existing: 已有内容
        :param generated: 本次生成内容
        :return: 合并后的内容，非词库文件按原有规则更新
        :raises ServiceWarning: 已有语言资源格式无效，生成已停止以保留原文件
        """
        try:
            if '/src/i18n/locales/' in relative_path and relative_path.endswith('.json'):
                old = json.loads(existing)
                new = json.loads(generated)
                if not isinstance(old, dict) or not isinstance(new, dict):
                    raise ValueError('Locale resources must be objects')
                return json.dumps(cls.merge_json(old, new), ensure_ascii=False, indent=2) + '\n'
            if '/i18n/catalogs/' in relative_path and relative_path.endswith('.po'):
                return cls.merge_po(existing, generated)
        except (ValueError, TypeError, PoFileError) as exc:
            raise ServiceWarning(
                message='已有语言资源格式无效，生成已停止以保留原文件',
                msg_key='generator.i18nCatalogInvalid',
            ) from exc
        return generated

    def refresh_pending(self, artifacts: dict[str, str]) -> None:
        """
        按合并后的实际词库更新待补译清单。

        :param artifacts: 已渲染并完成增量合并的生成文件
        """
        pending = {}
        for locale in self.locales:
            frontend = json.loads(artifacts[self.frontend_catalog_path(locale)])
            backend = self.read_catalog(artifacts[self.backend_catalog_path(locale)])
            missing_frontend = []
            for suffix in self.frontend[locale]:
                value = frontend
                for part in suffix.split('.'):
                    value = value.get(part) if isinstance(value, dict) else None
                if not isinstance(value, str) or not value.strip():
                    missing_frontend.append(self.key(suffix))
            pending[locale] = {
                'frontend': missing_frontend,
                'backend': [
                    key
                    for key in self.backend[locale]
                    if key not in backend or not backend[key].string or backend[key].fuzzy
                ],
            }
        artifacts[f'{self.docs_path}.pending.json'] = json.dumps(pending, ensure_ascii=False, indent=2) + '\n'

    def artifacts(self) -> dict[str, str]:
        """
        生成独立语言资源、待补译清单和接入说明。

        :return: 生成包内相对路径和文本内容
        """
        result = {}
        pending = {}
        for locale in self.locales:
            values = self.frontend[locale]
            path = self.frontend_catalog_path(locale)
            result[path] = json.dumps(self.nest(values), ensure_ascii=False, indent=2) + '\n'
            result[self.backend_catalog_path(locale)] = self.po_content(self.backend[locale], locale)
            pending[locale] = {
                'frontend': [self.key(key) for key, value in values.items() if not value.strip()],
                'backend': [key for key, value in self.backend[locale].items() if not value.strip()],
            }
        result[f'{self.docs_path}.pending.json'] = json.dumps(pending, ensure_ascii=False, indent=2) + '\n'
        result[f'{self.docs_path}.README.md'] = (
            f'# {self.namespace}\n\n'
            f'本模块使用 {self.framework}/web，基准语言为 {self.source_locale}，生成语言包括 {", ".join(self.locales)}。\n\n'
            f'按仓库相对路径合并生成包。前端代码和语言资源位于 `{self.frontend_src}/`。'
            '目标应用在构建时注册 `generated.*` 命名空间。新增语言时，在目标应用的 '
            '`src/i18n/locale-meta.json` 中启用该语言。生成器优先采用 `i18nLocales`，'
            '其次读取目标应用配置，单独部署后端时默认使用后端已注册的语言。\n\n'
            f'字段和表注释提供基准文案。查看同目录的 `{self.namespace}.pending.json` 补齐空译文。'
            '使用目标应用固定版本的 `x18n apply/set` 补译后，运行 `i18n:check`。'
            '`i18nTranslations` 可按语言和模块内的键指定译文，后端键使用 `backend.` 前缀。'
            '菜单 SQL 使用 `title` 作为菜单译名，并按 `menu.query`、`menu.add`、`menu.edit`、'
            '`menu.remove` 和 `menu.export` 读取按钮译名。\n\n'
            f'后端语言资源位于 `{self.backend_catalog_path("<语言>")}`。补译后进入 '
            f'`{self.layout.backend_root.name}`，运行 `python scripts/compile_i18n.py` 编译为 `core.mo`。'
            '再次生成到同一输出目录时，已有 JSON 和模块 PO 中的人工译文会保留。\n'
        )
        return result
