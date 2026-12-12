<style lang="scss" scoped>
.wscn-http404-container { position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%); }
.wscn-http404 { position: relative; overflow: hidden; width: 1200px; padding: 0 50px; }
.wscn-http404 .pic-404 { position: relative; float: left; overflow: hidden; width: 600px; }
.wscn-http404 .pic-404__parent { width: 100%; }
.wscn-http404 .pic-404__child { position: absolute; }
.wscn-http404 .pic-404__child.left { left: 220px; top: 17px; width: 80px; opacity: 0; animation-name: cloudLeft; animation-duration: 2s; animation-timing-function: linear; animation-fill-mode: forwards; animation-delay: 1s; }
.wscn-http404 .pic-404__child.mid { left: 420px; top: 10px; width: 46px; opacity: 0; animation-name: cloudMid; animation-duration: 2s; animation-timing-function: linear; animation-fill-mode: forwards; animation-delay: 1.2s; }
.wscn-http404 .pic-404__child.right { left: 500px; top: 100px; width: 62px; opacity: 0; animation-name: cloudRight; animation-duration: 2s; animation-timing-function: linear; animation-fill-mode: forwards; animation-delay: 1s; }
@keyframes cloudLeft {
  0% { left: 220px; top: 17px; opacity: 0; }
  20% { left: 188px; top: 33px; opacity: 1; }
  80% { left: 92px; top: 81px; opacity: 1; }
  100% { left: 60px; top: 97px; opacity: 0; }
}
@keyframes cloudMid {
  0% { left: 420px; top: 10px; opacity: 0; }
  20% { left: 360px; top: 40px; opacity: 1; }
  70% { left: 180px; top: 130px; opacity: 1; }
  100% { left: 120px; top: 160px; opacity: 0; }
}
@keyframes cloudRight {
  0% { left: 500px; top: 100px; opacity: 0; }
  20% { left: 460px; top: 120px; opacity: 1; }
  80% { left: 340px; top: 180px; opacity: 1; }
  100% { left: 300px; top: 200px; opacity: 0; }
}
.wscn-http404 .bullshit { position: relative; float: left; overflow: hidden; width: 300px; padding: 30px 0; }
.wscn-http404 .bullshit__oops { margin-bottom: 20px; font-size: 32px; font-weight: bold; color: #1482f0; line-height: 40px; opacity: 0; animation-name: slideUp; animation-duration: 0.5s; animation-fill-mode: forwards; }
.wscn-http404 .bullshit__headline { margin-bottom: 10px; font-size: 20px; font-weight: bold; color: #222; line-height: 24px; opacity: 0; animation-name: slideUp; animation-duration: 0.5s; animation-delay: 0.1s; animation-fill-mode: forwards; }
.wscn-http404 .bullshit__info { margin-bottom: 30px; font-size: 13px; color: grey; line-height: 21px; opacity: 0; animation-name: slideUp; animation-duration: 0.5s; animation-delay: 0.2s; animation-fill-mode: forwards; }
.wscn-http404 .bullshit__return-home { display: block; float: left; width: 110px; height: 36px; background: #1482f0; font-size: 14px; color: #ffffff; text-align: center; border-radius: 100px; opacity: 0; line-height: 36px; cursor: pointer; animation-name: slideUp; animation-duration: 0.5s; animation-delay: 0.3s; animation-fill-mode: forwards; }
@keyframes slideUp {
  0% { transform: translateY(60px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}
</style>

<template>
  <div class="wscn-http404-container">
    <div class="wscn-http404">
      <div class="pic-404">
        <img
          class="pic-404__parent"
          src="@/assets/404_images/404.png"
          alt="404" />
        <img
          class="pic-404__child left"
          src="@/assets/404_images/404_cloud.png"
          alt="404" />
        <img
          class="pic-404__child mid"
          src="@/assets/404_images/404_cloud.png"
          alt="404" />
        <img
          class="pic-404__child right"
          src="@/assets/404_images/404_cloud.png"
          alt="404" />
      </div>
      <div class="bullshit">
        <div class="bullshit__oops">404错误!</div>
        <div class="bullshit__headline">{{ message }}</div>
        <div class="bullshit__info">
          对不起，您正在寻找的页面不存在。尝试检查URL的错误，然后按浏览器上的刷新按钮或尝试在我们的应用程序中找到其他内容。
        </div>
        <router-link class="bullshit__return-home" to="/index">
          返回首页
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：404
 * 功能说明：页面 / 错误 / 404组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
export default
{
  computed:
  {
    /**
     * 消息
     * @returns {String} 处理后得到的文本
     */
    message()
    {
      return '找不到网页！'
    },
  },
}
</script>
