<style lang="scss" scoped>
.el-image { background-color: #ebeef5; box-shadow: 0 0 5px 1px #ccc; border-radius: 5px; }
.el-image :deep(.el-image__inner) { transition: all 0.3s; cursor: pointer; }
.el-image :deep(.el-image__inner):hover { transform: scale(1.2); }
.el-image :deep(.image-slot) { display: flex; width: 100%; height: 100%; font-size: 30px; color: #909399; justify-content: center; align-items: center; }
</style>

<template>
  <el-image
    :style="`width:${realWidth};height:${realHeight};`"
    :src="`${realSrc}`"
    fit="cover"
    :preview-src-list="realSrcList"
    preview-teleported>
    <template #error>
      <div class="image-slot">
        <el-icon><picture-filled /></el-icon>
      </div>
    </template>
  </el-image>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：展示图片及其预览内容
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String}        src    - 来源地址
 * @prop {Number|String} width  - 宽度
 * @prop {Number|String} height - 高度
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { isExternal } from '@/utils/validate'
export default
{
  props:
  {
    src: { type: String, default: '' },
    width: { type: [Number, String], default: '' },
    height: { type: [Number, String], default: '' },
  },
  computed:
  {
    /**
     * 实际来源地址
     * @returns {unknown} 当前处理结果
     */
    realSrc()
    {
      if (!this.$props.src)
      {
        return
      }
      const realSrc = this.$props.src.split(',')[0]
      if (isExternal(realSrc))
      {
        return realSrc
      }
      return import.meta.env.VITE_APP_BASE_API + realSrc
    },
    /**
     * 实际来源地址列表
     * @returns {Array} 处理后得到的列表
     */
    realSrcList()
    {
      if (!this.$props.src)
      {
        return
      }
      const realSrcList = this.$props.src.split(',')
      const srcList = []
      realSrcList.forEach((item) =>
      {
        if (isExternal(item))
        {
          return srcList.push(item)
        }
        return srcList.push(import.meta.env.VITE_APP_BASE_API + item)
      })
      return srcList
    },
    /**
     * 实际宽度
     * @returns {unknown} 当前处理结果
     */
    realWidth()
    {
      return typeof this.$props.width == 'string' ? this.$props.width : `${this.$props.width}px`
    },
    /**
     * 实际高度
     * @returns {unknown} 当前处理结果
     */
    realHeight()
    {
      return typeof this.$props.height == 'string' ? this.$props.height : `${this.$props.height}px`
    },
  },
}
</script>
