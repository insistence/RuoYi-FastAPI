<style lang="scss" scoped>
.linkGroup { padding: 20px 0 8px 24px; font-size: 0; }
.linkGroup > a { display: inline-block; width: 25%; margin-bottom: 13px; font-size: 14px; color: var(--el-text-color-regular); }
.linkGroup > a:hover { color: var(--el-color-primary); }
</style>

<template>
  <div class="linkGroup">
    <a
      :key="index"
      v-for="(item, index) in links"
      :href="item.href">
      {{ item.title }}
    </a>
    <a-button
      size="small"
      type="primary"
      ghost>
      <plus-outlined /> 添加
    </a-button>
  </div>
</template>

<script>
/**
 * 组件名称：editable-link-group
 * 功能说明：页面 / 仪表盘 / Editablelinkgroup组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array} links - Links
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { Button } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
export default
{
  components:
  {
    AButton: Button,
    PlusOutlined,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.links = markRaw([
      {
        title: '操作一',
        href: '',
      },
      {
        title: '操作二',
        href: '',
      },
      {
        title: '操作三',
        href: '',
      },
      {
        title: '操作四',
        href: '',
      },
      {
        title: '操作五',
        href: '',
      },
      {
        title: '操作六',
        href: '',
      },
    ])
    return componentData
  },
}
</script>
