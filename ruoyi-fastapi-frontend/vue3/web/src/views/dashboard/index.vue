<style lang="scss" scoped>
.activitiesList { padding: 0 24px 8px 24px; }
.activitiesList .username { color: var(--el-text-color-regular); }
.activitiesList .event { font-weight: normal; }
.pageHeaderContent { display: flex; padding: 12px; margin-bottom: 24px; box-shadow: var(--el-box-shadow-light); }
.pageHeaderContent .avatar { flex: 0 1 72px; }
.pageHeaderContent .avatar > span { display: block; width: 72px; height: 72px; border-radius: 72px; }
.pageHeaderContent .content { position: relative; top: 4px; margin-left: 24px; color: var(--el-text-color-secondary); flex: 1 1 auto; line-height: 22px; }
.pageHeaderContent .content .contentTitle { margin-bottom: 12px; font-weight: 500; font-size: 20px; color: var(--el-text-color-primary); line-height: 28px; }
.extraContent { float: right; white-space: nowrap; zoom: 1; }
.extraContent::before, .extraContent::after { display: table; content: ' '; }
.extraContent::after { clear: both; height: 0; font-size: 0; visibility: hidden; }
.extraContent .statItem { position: relative; display: inline-block; padding: 0 32px; }
.extraContent .statItem > p:first-child { margin-bottom: 4px; font-size: 14px; color: var(--el-text-color-secondary); line-height: 22px; }
.extraContent .statItem > p { margin: 0; font-size: 30px; color: var(--el-text-color-primary); line-height: 38px; }
.extraContent .statItem > p > span { font-size: 20px; color: var(--el-text-color-secondary); }
.extraContent .statItem::after { position: absolute; right: 0; top: 8px; width: 1px; height: 40px; background-color: var(--el-border-color); content: ''; }
.extraContent .statItem:last-child { padding-right: 0; }
.extraContent .statItem:last-child::after { display: none; }
.members a { display: block; overflow: hidden; height: 24px; margin: 12px 0; color: var(--el-text-color-regular); white-space: nowrap; text-overflow: ellipsis; transition: all 0.3s; word-break: break-all; }
.members a .member { margin-left: 12px; font-size: 14px; vertical-align: top; line-height: 24px; }
.members a:hover { color: var(--el-color-primary); }
.projectList :deep(.ant-card-meta-description) { overflow: hidden; height: 44px; color: var(--el-text-color-secondary); line-height: 22px; }
.projectList .cardTitle { font-size: 0; }
.projectList .cardTitle a { display: inline-block; height: 24px; margin-left: 12px; font-size: 14px; color: var(--el-text-color-primary); vertical-align: top; line-height: 24px; }
.projectList .cardTitle a:hover { color: var(--el-color-primary); }
.projectList .projectGrid { width: 33.33%; }
.projectList .projectItemContent { display: flex; overflow: hidden; height: 20px; margin-top: 8px; font-size: 12px; white-space: nowrap; text-overflow: ellipsis; flex-basis: 100%; line-height: 20px; word-break: break-all; }
.projectList .projectItemContent a { display: inline-block; overflow: hidden; color: var(--el-text-color-secondary); white-space: nowrap; text-overflow: ellipsis; flex: 1 1 0; word-break: break-all; }
.projectList .projectItemContent a:hover { color: var(--el-color-primary); }
.projectList .projectItemContent .datetime { float: right; color: var(--el-text-color-placeholder); flex: 0 0 auto; }
.datetime { color: var(--el-text-color-placeholder); }
@media screen and (max-width: 1200px) and (min-width: 992px) {
  .activeCard { margin-bottom: 24px; }
  .members { margin-bottom: 0; }
  .extraContent { margin-left: -44px; }
  .extraContent .statItem { padding: 0 16px; }
}
@media screen and (max-width: 992px) {
  .activeCard { margin-bottom: 24px; }
  .members { margin-bottom: 0; }
  .extraContent { float: none; margin-right: 0; }
  .extraContent .statItem { padding: 0 16px; text-align: left; }
  .extraContent .statItem::after { display: none; }
}
@media screen and (max-width: 768px) {
  .extraContent { margin-left: -16px; }
  .projectList .projectGrid { width: 50%; }
}
@media screen and (max-width: 576px) {
  .pageHeaderContent { display: block; }
  .pageHeaderContent .content { margin-left: 0; }
  .extraContent .statItem { float: none; }
}
@media screen and (max-width: 480px) {
  .projectList .projectGrid { width: 100%; }
}
</style>

<template>
  <div>
    <a-config-provider
      :theme="{ algorithm: settingsStore.isDark ? theme.darkAlgorithm : theme.defaultAlgorithm, }">
      <!-- 用户概览与统计 -->
      <div class="pageHeaderContent">
        <div class="avatar">
          <a-avatar size="large" :src="currentUser.avatar" />
        </div>
        <!-- 页面主要内容 -->
        <div class="content">
          <div class="contentTitle">早安， {{ currentUser.name }} ，祝你开心每一天！</div>
          <div>{{ currentUser.title }} |{{ currentUser.group }}</div>
        </div>
        <div class="extraContent">
          <div class="statItem">
            <a-statistic title="项目数" :value="56" />
          </div>
          <div class="statItem">
            <a-statistic
              title="团队内排名"
              :value="8"
              suffix="/ 24" />
          </div>
          <div class="statItem">
            <a-statistic title="项目访问" :value="2223" />
          </div>
        </div>
      </div>

      <div style="padding: 10px">
        <a-row :gutter="24">
          <a-col
            :xl="16"
            :lg="24"
            :md="24"
            :sm="24"
            :xs="24">
            <a-card
              class="projectList"
              :style="projectListStyle"
              title="进行中的项目"
              :bordered="false"
              :loading="false"
              :body-style="{ padding: 0 }">
              <template #extra>
                <a href="">
                  <span style="color: var(--el-color-primary)">全部项目</span>
                </a>
              </template>
              <a-card-grid
                class="projectGrid"
                :key="item.id"
                v-for="item in projectNotice">
                <a-card
                  style="box-shadow: none"
                  :body-style="{ padding: 0 }"
                  :bordered="false">
                  <a-card-meta class="w-full" :description="item.description">
                    <template #title>
                      <div class="cardTitle">
                        <a-avatar size="small" :src="item.logo" />
                        <a :href="item.href"> {{ item.title }} </a>
                      </div>
                    </template>
                  </a-card-meta>
                  <div class="projectItemContent">
                    <a :href="item.memberLink"> {{ item.member || '' }} </a>
                    <span
                      class="datetime"
                      ml-2
                      :title="item.updatedAt">
                      {{ item.updatedAt }}
                    </span>
                  </div>
                </a-card>
              </a-card-grid>
            </a-card>
            <a-card
              class="activeCard"
              :body-style="{ padding: 0 }"
              :bordered="false"
              title="动态"
              :loading="false">
              <a-list class="activitiesList" :data-source="activities">
                <template #renderItem="{ item }">
                  <a-list-item :key="item.id">
                    <a-list-item-meta>
                      <template #title>
                        <span>
                          <a class="username">{{ item.user.name }}</a>&nbsp;
                          <span class="event">
                            <span>{{ item.template1 }}</span>&nbsp;
                            <a style="color: var(--el-color-primary)" href="">
                              {{ item?.group?.name }} </a>&nbsp; <span>{{ item.template2 }}</span>&nbsp;
                            <a style="color: var(--el-color-primary)" href="">
                              {{ item?.project?.name }}
                            </a>
                          </span>
                        </span>
                      </template>
                      <template #avatar>
                        <a-avatar :src="item.user.avatar" />
                      </template>
                      <template #description>
                        <span class="datetime" :title="item.updatedAt">
                          {{ item.updatedAt }}
                        </span>
                      </template>
                    </a-list-item-meta>
                  </a-list-item>
                </template>
              </a-list>
            </a-card>
          </a-col>
          <a-col
            :xl="8"
            :lg="24"
            :md="24"
            :sm="24"
            :xs="24">
            <a-card
              :style="aCardStyle"
              title="快速开始 / 便捷导航"
              :bordered="false"
              :body-style="{ padding: 0 }">
              <editable-link-group />
            </a-card>
            <a-card
              :style="aCardStyle2"
              :bordered="false"
              title="XX 指数">
              <div class="chart">
                <div ref="radarContainer" />
              </div>
            </a-card>
            <a-card
              :body-style="{ paddingTop: '12px', paddingBottom: '12px' }"
              :bordered="false"
              title="团队">
              <div class="members">
                <a-row :gutter="48">
                  <a-col
                    :key="`members-item-${item.id}`"
                    v-for="item in projectNotice"
                    :span="12">
                    <a :href="item.href">
                      <a-avatar :src="item.logo" size="small" />
                      <span class="member">{{ item.member }}</span>
                    </a>
                  </a-col>
                </a-row>
              </div>
            </a-card>
          </a-col>
        </a-row>
      </div>
    </a-config-provider>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 仪表盘 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}   runtimeState  - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Object}   settingsStore - 设置状态仓库
 * @data {Object}   currentUser   - 当前用户
 * @data {Array}    projectNotice - Project通知
 * @data {Array}    activities    - Activities
 * @data {Array}    radarData     - Radar数据
 * @data {Function} theme         - 模板使用的主题
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  Statistic,
  Row,
  Col,
  Card,
  CardGrid,
  CardMeta,
  List,
  ListItem,
  ListItemMeta,
  Avatar,
  ConfigProvider,
  theme,
} from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import { Radar } from '@antv/g2plot'
import EditableLinkGroup from './editable-link-group.vue'
import useSettingsStore from '@/store/modules/settings'
export default
{
  name: 'DashBoard',
  components:
  {
    AStatistic: Statistic,
    ARow: Row,
    ACol: Col,
    ACard: Card,
    ACardGrid: CardGrid,
    ACardMeta: CardMeta,
    AList: List,
    AListItem: ListItem,
    AListItemMeta: ListItemMeta,
    AAvatar: Avatar,
    AConfigProvider: ConfigProvider,
    EditableLinkGroup,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.settingsStore = useSettingsStore()
    componentData.currentUser = markRaw({
      avatar: 'https://gw.alipayobjects.com/zos/rmsportal/BiazfanxmamNRoxxVxka.png',
      name: '吴彦祖',
      userid: '00000001',
      email: 'antdesign@alipay.com',
      signature: '海纳百川，有容乃大',
      title: '交互专家',
      group: '蚂蚁金服－某某某事业群－某某平台部－某某技术部－UED',
    })
    componentData.projectNotice = markRaw([
      {
        id: 'xxx1',
        title: 'Alipay',
        logo: 'https://gw.alipayobjects.com/zos/rmsportal/WdGqmHpayyMjiEhcKoVE.png',
        description: '那是一种内在的东西，他们到达不了，也无法触及的',
        updatedAt: '几秒前',
        member: '科学搬砖组',
        href: '',
        memberLink: '',
      },
      {
        id: 'xxx2',
        title: 'Angular',
        logo: 'https://gw.alipayobjects.com/zos/rmsportal/zOsKZmFRdUtvpqCImOVY.png',
        description: '希望是一个好东西，也许是最好的，好东西是不会消亡的',
        updatedAt: '6 年前',
        member: '全组都是吴彦祖',
        href: '',
        memberLink: '',
      },
      {
        id: 'xxx3',
        title: 'Ant Design',
        logo: 'https://gw.alipayobjects.com/zos/rmsportal/dURIMkkrRFpPgTuzkwnB.png',
        description: '城镇中有那么多的酒馆，她却偏偏走进了我的酒馆',
        updatedAt: '几秒前',
        member: '中二少女团',
        href: '',
        memberLink: '',
      },
      {
        id: 'xxx4',
        title: 'Ant Design Pro',
        logo: 'https://gw.alipayobjects.com/zos/rmsportal/sfjbOqnsXXJgNCjCzDBL.png',
        description: '那时候我只会想自己想要什么，从不想自己拥有什么',
        updatedAt: '6 年前',
        member: '程序员日常',
        href: '',
        memberLink: '',
      },
      {
        id: 'xxx5',
        title: 'Bootstrap',
        logo: 'https://gw.alipayobjects.com/zos/rmsportal/siCrBXXhmvTQGWPNLBow.png',
        description: '凛冬将至',
        updatedAt: '6 年前',
        member: '高逼格设计天团',
        href: '',
        memberLink: '',
      },
      {
        id: 'xxx6',
        title: 'React',
        logo: 'https://gw.alipayobjects.com/zos/rmsportal/kZzEzemZyKLKFsojXItE.png',
        description: '生命就像一盒巧克力，结果往往出人意料',
        updatedAt: '6 年前',
        member: '骗你来学计算机',
        href: '',
        memberLink: '',
      },
    ])
    componentData.activities = markRaw([
      {
        id: 'trend-1',
        updatedAt: '几秒前',
        user: {
          name: '曲丽丽',
          avatar: 'https://gw.alipayobjects.com/zos/rmsportal/BiazfanxmamNRoxxVxka.png',
        },
        group: {
          name: '高逼格设计天团',
          link: 'http://github.com/',
        },
        project: {
          name: '六月迭代',
          link: 'http://github.com/',
        },
        template1: '在',
        template2: '新建项目',
      },
      {
        id: 'trend-2',
        updatedAt: '几秒前',
        user: {
          name: '付小小',
          avatar: 'https://gw.alipayobjects.com/zos/rmsportal/cnrhVkzwxjPwAaCfPbdc.png',
        },
        group: {
          name: '高逼格设计天团',
          link: 'http://github.com/',
        },
        project: {
          name: '六月迭代',
          link: 'http://github.com/',
        },
        template1: '在',
        template2: '新建项目',
      },
      {
        id: 'trend-3',
        updatedAt: '几秒前',
        user: {
          name: '林东东',
          avatar: 'https://gw.alipayobjects.com/zos/rmsportal/gaOngJwsRYRaVAuXXcmB.png',
        },
        group: {
          name: '中二少女团',
          link: 'http://github.com/',
        },
        project: {
          name: '六月迭代',
          link: 'http://github.com/',
        },
        template1: '在',
        template2: '新建项目',
      },
      {
        id: 'trend-4',
        updatedAt: '几秒前',
        user: {
          name: '周星星',
          avatar: 'https://gw.alipayobjects.com/zos/rmsportal/WhxKECPNujWoWEFNdnJE.png',
        },
        group: {
          name: '5 月日常迭代',
          link: 'http://github.com/',
        },
        template1: '将',
        template2: '更新至已发布状态',
      },
      {
        id: 'trend-5',
        updatedAt: '几秒前',
        user: {
          name: '朱偏右',
          avatar: 'https://gw.alipayobjects.com/zos/rmsportal/ubnKSIfAJTxIgXOKlciN.png',
        },
        group: {
          name: '工程效能',
          link: 'http://github.com/',
        },
        project: {
          name: '留言',
          link: 'http://github.com/',
        },
        template1: '在',
        template2: '发布了',
      },
      {
        id: 'trend-6',
        updatedAt: '几秒前',
        user: {
          name: '乐哥',
          avatar: 'https://gw.alipayobjects.com/zos/rmsportal/jZUIxmJycoymBprLOUbT.png',
        },
        group: {
          name: '程序员日常',
          link: 'http://github.com/',
        },
        project: {
          name: '品牌迭代',
          link: 'http://github.com/',
        },
        template1: '在',
        template2: '新建项目',
      },
    ])
    componentData.radarData = markRaw([
      {
        name: '个人',
        label: '引用',
        value: 10,
      },
      {
        name: '个人',
        label: '口碑',
        value: 8,
      },
      {
        name: '个人',
        label: '产量',
        value: 4,
      },
      {
        name: '个人',
        label: '贡献',
        value: 5,
      },
      {
        name: '个人',
        label: '热度',
        value: 7,
      },
      {
        name: '团队',
        label: '引用',
        value: 3,
      },
      {
        name: '团队',
        label: '口碑',
        value: 9,
      },
      {
        name: '团队',
        label: '产量',
        value: 6,
      },
      {
        name: '团队',
        label: '贡献',
        value: 3,
      },
      {
        name: '团队',
        label: '热度',
        value: 1,
      },
      {
        name: '部门',
        label: '引用',
        value: 4,
      },
      {
        name: '部门',
        label: '口碑',
        value: 1,
      },
      {
        name: '部门',
        label: '产量',
        value: 6,
      },
      {
        name: '部门',
        label: '贡献',
        value: 5,
      },
      {
        name: '部门',
        label: '热度',
        value: 7,
      },
    ])
    componentData.runtimeState.radar = undefined
    componentData.theme = theme
    return componentData
  },
  computed:
  {
    /**
     * 计算project列表的动态样式
     * @returns {Object} 模板绑定结果
     */
    projectListStyle()
    {
      return {
        marginBottom: '24px',
      }
    },
    /**
     * 计算a-card的动态样式
     * @returns {Object} 模板绑定结果
     */
    aCardStyle()
    {
      return {
        marginBottom: '24px',
      }
    },
    /**
     * 计算a-card的动态样式
     * @returns {Object} 模板绑定结果
     */
    aCardStyle2()
    {
      return {
        marginBottom: '24px',
      }
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.runtimeState.radar = new Radar(this.$refs.radarContainer, {
      data: this.radarData,
      xField: 'label',
      yField: 'value',
      seriesField: 'name',
      point: {
        size: 4,
      },
      legend: {
        layout: 'horizontal',
        position: 'bottom',
      },
    })
    this.runtimeState.radar.render()
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.runtimeState.radar?.destroy?.()
  },
}
</script>
