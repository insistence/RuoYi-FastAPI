<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 布局与操作区域 -->
    <el-row :gutter="10">
      <el-col class="card-box" :span="12">
        <el-card>
          <template #header><cpu style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">CPU</span></template>
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table style="width: 100%" cellspacing="0">
              <thead>
                <tr>
                  <th class="el-table__cell is-leaf"><div class="cell">属性</div></th>
                  <th class="el-table__cell is-leaf"><div class="cell">值</div></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">核心数</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.cpu">
                      {{ server.cpu.cpuNum }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">用户使用率</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.cpu">
                      {{ server.cpu.used }}%
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">系统使用率</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.cpu">
                      {{ server.cpu.sys }}%
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">当前空闲率</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.cpu">
                      {{ server.cpu.free }}%
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <el-col class="card-box" :span="12">
        <el-card>
          <template #header><tickets style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">内存</span></template>
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table style="width: 100%" cellspacing="0">
              <thead>
                <tr>
                  <th class="el-table__cell is-leaf"><div class="cell">属性</div></th>
                  <th class="el-table__cell is-leaf"><div class="cell">内存</div></th>
                  <th class="el-table__cell is-leaf"><div class="cell">Python</div></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">总内存</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.mem">
                      {{ server.mem.total }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.py">
                      {{ server.py.total }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">已用内存</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.mem">
                      {{ server.mem.used }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.py">
                      {{ server.py.used }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">剩余内存</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.mem">
                      {{ server.mem.free }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.py">
                      {{ server.py.free }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">使用率</div></td>
                  <td class="el-table__cell is-leaf">
                    <div
                      class="cell"
                      :class="cellClass"
                      v-if="server.mem">
                      {{ server.mem.usage }}%
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div
                      class="cell"
                      :class="cellClass2"
                      v-if="server.py">
                      {{ server.py.usage }}%
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <el-col class="card-box" :span="24">
        <el-card>
          <template #header><monitor style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">服务器信息</span></template>
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table style="width: 100%" cellspacing="0">
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">服务器名称</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.sys">
                      {{ server.sys.computerName }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf"><div class="cell">操作系统</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.sys">
                      {{ server.sys.osName }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">服务器IP</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.sys">
                      {{ server.sys.computerIp }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf"><div class="cell">系统架构</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.sys">
                      {{ server.sys.osArch }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <el-col class="card-box" :span="24">
        <el-card>
          <template #header><coffee-cup style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">Python解释器信息</span></template>
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table style="width: 100%; table-layout: fixed" cellspacing="0">
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">Python名称</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.py">
                      {{ server.py.name }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf"><div class="cell">Python版本</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.py">
                      {{ server.py.version }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf"><div class="cell">启动时间</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.py">
                      {{ parseTime(server.py.startTime) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf"><div class="cell">运行时长</div></td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="server.py">
                      {{ server.py.runTime }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf" colspan="1">
                    <div class="cell">安装路径</div>
                  </td>
                  <td class="el-table__cell is-leaf" colspan="3">
                    <div class="cell" v-if="server.py">
                      {{ server.py.home }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf" colspan="1">
                    <div class="cell">项目路径</div>
                  </td>
                  <td class="el-table__cell is-leaf" colspan="3">
                    <div class="cell" v-if="server.sys">
                      {{ server.sys.userDir }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <el-col class="card-box" :span="24">
        <el-card>
          <template #header><message-box style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">磁盘状态</span></template>
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table style="width: 100%" cellspacing="0">
              <thead>
                <tr>
                  <th class="el-table__cell el-table__cell is-leaf">
                    <div class="cell">盘符路径</div>
                  </th>
                  <th class="el-table__cell is-leaf"><div class="cell">文件系统</div></th>
                  <th class="el-table__cell is-leaf"><div class="cell">盘符名称</div></th>
                  <th class="el-table__cell is-leaf"><div class="cell">总大小</div></th>
                  <th class="el-table__cell is-leaf"><div class="cell">可用大小</div></th>
                  <th class="el-table__cell is-leaf"><div class="cell">已用大小</div></th>
                  <th class="el-table__cell is-leaf"><div class="cell">已用百分比</div></th>
                </tr>
              </thead>
              <tbody v-if="server.sysFiles">
                <tr :key="index" v-for="(sysFile, index) in server.sysFiles">
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ sysFile.dirName }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ sysFile.sysTypeName }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ sysFile.typeName }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ sysFile.total }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ sysFile.free }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ sysFile.used }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" :class="getCellClass(sysFile)">
                      {{ sysFile.usage }}%
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 监控管理 / 服务器 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array} server - 服务器
 *
 * 事件说明：
 * @event getList      - 查询列表数据
 * @event getCellClass - 计算cell的动态类名
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getServer } from '@/api/monitor/server'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.server = []
    return componentData
  },
  computed:
  {
    /**
     * 计算cell的动态类名
     * @returns {Object} 模板绑定结果
     */
    cellClass()
    {
      return {
        'text-danger': this.server.mem.usage > 80,
      }
    },
    /**
     * 计算cell的动态类名
     * @returns {Object} 模板绑定结果
     */
    cellClass2()
    {
      return {
        'text-danger': this.server.py.usage > 80,
      }
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
  },
  methods:
  {
    /**
     * 查询列表数据
     */
    getList()
    {
      this.$modal.loading('正在加载服务监控数据，请稍候！')
      getServer().then((response) =>
      {
        this.server = response.data
        this.$modal.closeLoading()
      })
    },
    /**
     * 计算cell的动态类名
     * @param {unknown} sysFile - 模板作用域中的系统文件
     * @returns {Object} 模板绑定结果
     */
    getCellClass(sysFile)
    {
      return {
        'text-danger': sysFile.usage > 80,
      }
    },
  },
}
</script>
