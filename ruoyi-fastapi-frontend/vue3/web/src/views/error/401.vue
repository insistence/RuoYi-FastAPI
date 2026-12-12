<style lang="scss" scoped>
.errPage-container { width: 800px; max-width: 100%; margin: 100px auto; }
.errPage-container .pan-back-btn { border: none !important; background: #008489; color: #fff; }
.errPage-container .pan-gif { display: block; margin: 0 auto; }
.errPage-container .pan-img { display: block; width: 100%; margin: 0 auto; }
.errPage-container .text-jumbo { font-size: 60px; font-weight: 700; color: #484848; }
.errPage-container .list-unstyled { font-size: 14px; }
.errPage-container .list-unstyled li { padding-bottom: 5px; }
.errPage-container .list-unstyled a { color: #008489; text-decoration: none; }
.errPage-container .list-unstyled a:hover { text-decoration: underline; }
</style>

<template>
  <div class="errPage-container">
    <el-button
      class="pan-back-btn"
      icon="arrow-left"
      @click="back">
      返回
    </el-button>
    <el-row>
      <el-col :span="12">
        <h1 class="text-jumbo text-ginormous">401错误!</h1>
        <h2>您没有访问权限！</h2>
        <h6>对不起，您没有访问权限，请不要进行非法操作！您可以返回主页面</h6>
        <ul class="list-unstyled">
          <li class="link-type">
            <router-link to="/"> 回首页 </router-link>
          </li>
        </ul>
      </el-col>
      <el-col :span="12">
        <img
          :src="errGif"
          width="313"
          height="428"
          alt="Girl has dropped her ice cream." />
      </el-col>
    </el-row>
  </div>
</template>

<script>
/**
 * 组件名称：401
 * 功能说明：页面 / 错误 / 401组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {String} errGif - ErrGif
 *
 * 事件说明：
 * @event back - Back
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import errImage from '@/assets/401_images/401.gif'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.errGif = `${errImage}?${+new Date()}`
    return componentData
  },
  methods:
  {
    /**
     * Back
     */
    back()
    {
      if (this.$route.query.noGoBack)
      {
        this.$router.push({
          path: '/',
        })
      }
      else
      {
        this.$router.go(-1)
      }
    },
  },
}
</script>
