<style lang="scss" scoped>
.right-board { position: absolute; right: 0; top: 0; width: 350px; padding-top: 3px; }
.right-board:deep() .el-tabs__header { margin: 0; }
.right-board:deep() .el-input-group__append .el-button { display: inline-flex; }
.right-board .field-box { position: relative; overflow: hidden; height: calc(100vh - 50px - 40px - 42px); box-sizing: border-box; }
.right-board .el-scrollbar { height: 100%; }
.right-board .el-scrollbar:deep() .el-scrollbar__view { padding: 30px 20px; }
.reg-item { position: relative; padding: 12px 6px; background: var(--el-border-color-extra-light); border-radius: 4px; }
.reg-item .close-btn { position: absolute; display: flex; right: -6px; top: -6px; z-index: 1; width: 16px; height: 16px; background: rgba(0, 0, 0, 0.2); font-size: 12px; color: #fff; border-radius: 50%; align-items: center; justify-content: center; line-height: 16px; cursor: pointer; }
.select-item { display: flex; border: 1px dashed #fff; box-sizing: border-box; }
.select-item .close-btn { color: #f56c6c; cursor: pointer; }
.select-item .el-input + .el-input { margin-left: 4px; }
.select-item + .select-item { margin-top: 4px; }
.select-item.sortable-chosen { border: 1px dashed #409eff; }
.select-line-icon { padding: 0 4px; font-size: 22px; color: #777; line-height: 32px; }
.option-drag { cursor: move; }
.time-range .el-date-editor { width: 227px; }
.time-range :deep() .el-icon-time { display: none; }
.document-link { position: absolute; display: flex; left: 0; top: 0; z-index: 1; width: 26px; height: 26px; background: #409eff; font-size: 18px; color: #fff; border-radius: 0 0 6px 0; cursor: pointer; justify-content: center; align-items: center; }
.node-label { font-size: 14px; }
.node-icon { color: #bebfc3; }
.custom-tree-node { display: flex; padding-right: 8px; font-size: 14px; flex: 1; align-items: center; justify-content: space-between; }
</style>

<template>
  <div class="right-board">
    <!-- 分页签内容 -->
    <el-tabs
      class="center-tabs"
      v-model="currentTab"
      stretch>
      <!-- 组件属性 -->
      <el-tab-pane label="组件属性" name="field" />
      <!-- 表单属性 -->
      <el-tab-pane label="表单属性" name="form" />
    </el-tabs>
    <div class="field-box">
      <!-- 查看组件文档 -->
      <a
        class="document-link"
        target="_blank"
        :href="documentLink"
        title="查看组件文档">
        <el-icon>
          <link />
        </el-icon>
      </a>
      <el-scrollbar class="right-scrollbar">
        <!-- 组件属性 -->
        <el-form
          style=""
          v-show="currentTabShowFieldVisible"
          size="default"
          label-width="90px"
          label-position="top">
          <el-form-item v-if="activeData.changeTag" label="组件类型">
            <el-select
              v-model="activeData.tagIcon"
              :style="elSelectStyle"
              placeholder="请选择组件类型"
              @change="tagChange">
              <el-option-group
                :key="group.label"
                v-for="group in tagList"
                :label="group.label">
                <el-option
                  :key="item.label"
                  v-for="item in group.options"
                  :label="item.label"
                  :value="item.tagIcon">
                  <svg-icon
                    class="node-icon"
                    style="margin-right: 10px"
                    :icon-class="item.tagIcon" />
                  <span> {{ item.label }}</span>
                </el-option>
              </el-option-group>
            </el-select>
          </el-form-item>
          <el-form-item v-if="activeData.vModel !== undefined" label="字段名">
            <el-input v-model="activeData.vModel" placeholder="请输入字段名（v-model）" />
          </el-form-item>
          <el-form-item v-if="activeData.componentName !== undefined" label="组件名">
            {{ activeData.componentName }}
          </el-form-item>
          <el-form-item v-if="activeData.label !== undefined" label="标题">
            <el-input v-model="activeData.label" placeholder="请输入标题" />
          </el-form-item>
          <el-form-item v-if="activeData.placeholder !== undefined" label="占位提示">
            <el-input v-model="activeData.placeholder" placeholder="请输入占位提示" />
          </el-form-item>
          <el-form-item v-if="activeData['start-placeholder'] !== undefined" label="开始占位">
            <el-input v-model="activeData['start-placeholder']" placeholder="请输入占位提示" />
          </el-form-item>
          <el-form-item v-if="activeData['end-placeholder'] !== undefined" label="结束占位">
            <el-input v-model="activeData['end-placeholder']" placeholder="请输入占位提示" />
          </el-form-item>
          <el-form-item v-if="activeData.span !== undefined" label="表单栅格">
            <el-slider
              v-model="activeData.span"
              :max="24"
              :min="1"
              :marks="{ 12: '' }"
              @change="spanChange" />
          </el-form-item>
          <el-form-item v-if="activeData.layout === 'rowFormItem'" label="栅格间隔">
            <el-input-number
              v-model="activeData.gutter"
              :min="0"
              placeholder="栅格间隔" />
          </el-form-item>

          <el-form-item v-if="activeData.justify !== undefined" label="水平排列">
            <el-select
              v-model="activeData.justify"
              :style="elSelectStyle2"
              placeholder="请选择水平排列">
              <el-option
                :key="index"
                v-for="(item, index) in justifyOptions"
                :label="item.label"
                :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="activeData.align !== undefined" label="垂直排列">
            <el-radio-group v-model="activeData.align">
              <el-radio-button label="top" />
              <el-radio-button label="middle" />
              <el-radio-button label="bottom" />
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="activeData.labelWidth !== undefined" label="标签宽度">
            <el-input
              v-model.number="activeData.labelWidth"
              type="number"
              placeholder="请输入标签宽度" />
          </el-form-item>
          <el-form-item v-if="activeDataVisible" label="组件宽度">
            <el-input
              v-model="activeData.style.width"
              placeholder="请输入组件宽度"
              clearable />
          </el-form-item>
          <el-form-item v-if="activeData.vModel !== undefined" label="默认值">
            <el-input
              :value="setDefaultValue(activeData.defaultValue)"
              placeholder="请输入默认值"
              @input="onDefaultValueInput" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-checkbox-group'" label="至少应选">
            <el-input-number
              :value="activeData.min"
              :min="0"
              placeholder="至少应选"
              @input="activeData.min = $event ? $event : undefined" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-checkbox-group'" label="最多可选">
            <el-input-number
              :value="activeData.max"
              :min="0"
              placeholder="最多可选"
              @input="activeData.max = $event ? $event : undefined" />
          </el-form-item>
          <el-form-item v-if="activeData.prepend !== undefined" label="前缀">
            <el-input v-model="activeData.prepend" placeholder="请输入前缀" />
          </el-form-item>
          <el-form-item v-if="activeData.append !== undefined" label="后缀">
            <el-input v-model="activeData.append" placeholder="请输入后缀" />
          </el-form-item>
          <el-form-item v-if="activeData['prefix-icon'] !== undefined" label="前图标">
            <el-input v-model="activeData['prefix-icon']" placeholder="请输入前图标名称">
              <template #append>
                <el-button icon="Pointer" @click="openIconsDialog('prefix-icon')">
                  选择
                </el-button>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item v-if="activeData['suffix-icon'] !== undefined" label="后图标">
            <el-input v-model="activeData['suffix-icon']" placeholder="请输入后图标名称">
              <template #append>
                <el-button icon="Pointer" @click="openIconsDialog('suffix-icon')">
                  选择
                </el-button>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-cascader'" label="选项分隔符">
            <el-input v-model="activeData.separator" placeholder="请输入选项分隔符" />
          </el-form-item>
          <el-form-item v-if="activeData.autosize !== undefined" label="最小行数">
            <el-input-number
              v-model="activeData.autosize.minRows"
              :min="1"
              placeholder="最小行数" />
          </el-form-item>
          <el-form-item v-if="activeData.autosize !== undefined" label="最大行数">
            <el-input-number
              v-model="activeData.autosize.maxRows"
              :min="1"
              placeholder="最大行数" />
          </el-form-item>
          <el-form-item v-if="activeData.min !== undefined" label="最小值">
            <el-input-number v-model="activeData.min" placeholder="最小值" />
          </el-form-item>
          <el-form-item v-if="activeData.max !== undefined" label="最大值">
            <el-input-number v-model="activeData.max" placeholder="最大值" />
          </el-form-item>
          <el-form-item v-if="activeData.step !== undefined" label="步长">
            <el-input-number v-model="activeData.step" placeholder="步数" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-input-number'" label="精度">
            <el-input-number
              v-model="activeData.precision"
              :min="0"
              placeholder="精度" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-input-number'" label="按钮位置">
            <el-radio-group v-model="activeData['controls-position']">
              <el-radio-button label=""> 默认 </el-radio-button>
              <el-radio-button label="right"> 右侧 </el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="activeData.maxlength !== undefined" label="最多输入">
            <el-input v-model="activeData.maxlength" placeholder="请输入字符长度">
              <template slot="append"> 个字符 </template>
            </el-input>
          </el-form-item>
          <el-form-item v-if="activeData['active-text'] !== undefined" label="开启提示">
            <el-input v-model="activeData['active-text']" placeholder="请输入开启提示" />
          </el-form-item>
          <el-form-item v-if="activeData['inactive-text'] !== undefined" label="关闭提示">
            <el-input v-model="activeData['inactive-text']" placeholder="请输入关闭提示" />
          </el-form-item>
          <el-form-item v-if="activeData['active-value'] !== undefined" label="开启值">
            <el-input
              :value="setDefaultValue(activeData['active-value'])"
              placeholder="请输入开启值"
              @input="onSwitchValueInput($event, 'active-value')" />
          </el-form-item>
          <el-form-item v-if="activeData['inactive-value'] !== undefined" label="关闭值">
            <el-input
              :value="setDefaultValue(activeData['inactive-value'])"
              placeholder="请输入关闭值"
              @input="onSwitchValueInput($event, 'inactive-value')" />
          </el-form-item>
          <el-form-item v-if="activeDataVisible2" label="时间类型">
            <el-select
              v-model="activeData.type"
              :style="elSelectStyle3"
              placeholder="请选择时间类型"
              @change="dateTypeChange">
              <el-option
                :key="index"
                v-for="(item, index) in dateOptions"
                :label="item.label"
                :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="activeData.name !== undefined" label="文件字段名">
            <el-input v-model="activeData.name" placeholder="请输入上传文件字段名" />
          </el-form-item>
          <el-form-item v-if="activeData.accept !== undefined" label="文件类型">
            <el-select
              v-model="activeData.accept"
              :style="elSelectStyle4"
              placeholder="请选择文件类型"
              clearable>
              <el-option label="图片" value="image/*" />
              <el-option label="视频" value="video/*" />
              <el-option label="音频" value="audio/*" />
              <el-option label="excel" value=".xls,.xlsx" />
              <el-option label="word" value=".doc,.docx" />
              <el-option label="pdf" value=".pdf" />
              <el-option label="txt" value=".txt" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="activeData.fileSize !== undefined" label="文件大小">
            <el-input v-model.number="activeData.fileSize" placeholder="请输入文件大小">
              <el-select
                v-model="activeData.sizeUnit"
                :style="elSelectStyle5"
                slot="append">
                <el-option label="KB" value="KB" />
                <el-option label="MB" value="MB" />
                <el-option label="GB" value="GB" />
              </el-select>
            </el-input>
          </el-form-item>
          <el-form-item v-if="activeData.action !== undefined" label="上传地址">
            <el-input
              v-model="activeData.action"
              placeholder="请输入上传地址"
              clearable />
          </el-form-item>
          <el-form-item v-if="activeData['list-type'] !== undefined" label="列表类型">
            <el-radio-group v-model="activeData['list-type']" size="small">
              <el-radio-button label="text"> text </el-radio-button>
              <el-radio-button label="picture"> picture </el-radio-button>
              <el-radio-button label="picture-card"> picture-card </el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item
            v-if="activeData.buttonText !== undefined"
            v-show="'picture-card' !== activeData['list-type']"
            label="按钮文字">
            <el-input v-model="activeData.buttonText" placeholder="请输入按钮文字" />
          </el-form-item>
          <el-form-item v-if="activeData['range-separator'] !== undefined" label="分隔符">
            <el-input v-model="activeData['range-separator']" placeholder="请输入分隔符" />
          </el-form-item>
          <el-form-item v-if="activeData['picker-options'] !== undefined" label="时间段">
            <el-input v-model="activeData['picker-options'].selectableRange" placeholder="请输入时间段" />
          </el-form-item>
          <el-form-item v-if="activeData.format !== undefined" label="时间格式">
            <el-input
              :value="activeData.format"
              placeholder="请输入时间格式"
              @input="setTimeValue($event)" />
          </el-form-item>
          <template
            v-if="['el-checkbox-group', 'el-radio-group', 'el-select'].indexOf(activeData.tag) > -1">
            <el-divider>选项</el-divider>
            <draggable
              :list="activeData.options"
              :animation="340"
              group="selectItem"
              handle=".option-drag"
              item-key="label">
              <template #item="{ element, index }">
                <div class="select-item" :key="index">
                  <div class="select-line-icon option-drag">
                    <i class="el-icon-s-operation" />
                  </div>
                  <el-input
                    v-model="element.label"
                    placeholder="选项名"
                    size="small" />
                  <el-input
                    placeholder="选项值"
                    size="small"
                    :value="element.value"
                    @input="setOptionValue(element, $event)" />
                  <div
                    class="close-btn select-line-icon"
                    @click="activeData.options.splice(index, 1)">
                    <el-icon>
                      <remove />
                    </el-icon>
                  </div>
                </div>
              </template>
            </draggable>
            <div>
              <el-button
                style="margin-left: 8px; margin-top: 10px"
                icon="CirclePlus"
                text
                bg
                type="primary"
                @click="addSelectItem">
                添加选项
              </el-button>
            </div>
            <el-divider />
          </template>

          <template v-if="['el-cascader'].indexOf(activeData.tag) > -1">
            <el-divider>选项</el-divider>
            <el-form-item label="数据类型">
              <el-radio-group v-model="activeData.dataType" size="small">
                <el-radio-button label="dynamic"> 动态数据 </el-radio-button>
                <el-radio-button label="static"> 静态数据 </el-radio-button>
              </el-radio-group>
            </el-form-item>

            <template v-if="activeData.dataType === 'dynamic'">
              <el-form-item label="标签键名">
                <el-input v-model="activeData.labelKey" placeholder="请输入标签键名" />
              </el-form-item>
              <el-form-item label="值键名">
                <el-input v-model="activeData.valueKey" placeholder="请输入值键名" />
              </el-form-item>
              <el-form-item label="子级键名">
                <el-input v-model="activeData.childrenKey" placeholder="请输入子级键名" />
              </el-form-item>
            </template>

            <el-tree
              v-if="activeData.dataType === 'static'"
              draggable
              :data="activeData.options"
              node-key="id"
              :expand-on-click-node="false"
              :render-content="renderContent" />
            <div v-if="activeData.dataType === 'static'">
              <el-button
                style="margin-left: 0; margin-top: 10px"
                icon="CirclePlus"
                type="primary"
                text
                bg
                @click="addTreeItem">
                添加父级
              </el-button>
            </div>
            <el-divider />
          </template>

          <el-form-item v-if="activeData.optionType !== undefined" label="选项样式">
            <el-radio-group v-model="activeData.optionType">
              <el-radio-button label="default"> 默认 </el-radio-button>
              <el-radio-button label="button"> 按钮 </el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="activeData['active-color'] !== undefined" label="开启颜色">
            <el-color-picker v-model="activeData['active-color']" />
          </el-form-item>
          <el-form-item v-if="activeData['inactive-color'] !== undefined" label="关闭颜色">
            <el-color-picker v-model="activeData['inactive-color']" />
          </el-form-item>

          <el-form-item v-if="activeData['allow-half'] !== undefined" label="允许半选">
            <el-switch v-model="activeData['allow-half']" />
          </el-form-item>
          <el-form-item v-if="activeData['show-text'] !== undefined" label="辅助文字">
            <el-switch v-model="activeData['show-text']" @change="rateTextChange" />
          </el-form-item>
          <el-form-item v-if="activeData['show-score'] !== undefined" label="显示分数">
            <el-switch v-model="activeData['show-score']" @change="rateScoreChange" />
          </el-form-item>
          <el-form-item v-if="activeData['show-stops'] !== undefined" label="显示间断点">
            <el-switch v-model="activeData['show-stops']" />
          </el-form-item>
          <el-form-item v-if="activeData.range !== undefined" label="范围选择">
            <el-switch v-model="activeData.range" @change="rangeChange" />
          </el-form-item>
          <el-form-item v-if="activeDataVisible3" label="是否带边框">
            <el-switch v-model="activeData.border" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-color-picker'" label="颜色格式">
            <el-select
              v-model="activeData['color-format']"
              :style="elSelectStyle6"
              placeholder="请选择颜色格式"
              @change="colorFormatChange">
              <el-option
                :key="index"
                v-for="(item, index) in colorFormatOptions"
                :label="item.label"
                :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="activeDataVisible4" label="选项尺寸">
            <el-radio-group v-model="activeData.size">
              <el-radio-button label="large"> 较大 </el-radio-button>
              <el-radio-button label="default"> 默认 </el-radio-button>
              <el-radio-button label="small"> 较小 </el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="activeData['show-word-limit'] !== undefined" label="输入统计">
            <el-switch v-model="activeData['show-word-limit']" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-input-number'" label="严格步数">
            <el-switch v-model="activeData['step-strictly']" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-cascader'" label="是否多选">
            <el-switch v-model="activeData.props.props.multiple" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-cascader'" label="展示全路径">
            <el-switch v-model="activeData['show-all-levels']" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-cascader'" label="可否筛选">
            <el-switch v-model="activeData.filterable" />
          </el-form-item>
          <el-form-item v-if="activeData.clearable !== undefined" label="能否清空">
            <el-switch v-model="activeData.clearable" />
          </el-form-item>
          <el-form-item v-if="activeData.showTip !== undefined" label="显示提示">
            <el-switch v-model="activeData.showTip" />
          </el-form-item>
          <el-form-item v-if="activeData.multiple !== undefined" label="多选文件">
            <el-switch v-model="activeData.multiple" />
          </el-form-item>
          <el-form-item v-if="activeData['auto-upload'] !== undefined" label="自动上传">
            <el-switch v-model="activeData['auto-upload']" />
          </el-form-item>
          <el-form-item v-if="activeData.readonly !== undefined" label="是否只读">
            <el-switch v-model="activeData.readonly" />
          </el-form-item>
          <el-form-item v-if="activeData.disabled !== undefined" label="是否禁用">
            <el-switch v-model="activeData.disabled" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-select'" label="是否可搜索">
            <el-switch v-model="activeData.filterable" />
          </el-form-item>
          <el-form-item v-if="activeData.tag === 'el-select'" label="是否多选">
            <el-switch v-model="activeData.multiple" @change="multipleChange" />
          </el-form-item>
          <el-form-item v-if="activeData.required !== undefined" label="是否必填">
            <el-switch v-model="activeData.required" />
          </el-form-item>

          <template v-if="activeData.layoutTree">
            <el-divider>布局结构树</el-divider>
            <el-tree
              :data="[activeData]"
              :props="layoutTreeProps"
              node-key="renderKey"
              default-expand-all
              draggable>
              <template #default="{ node, data }">
                <span class="node-label">
                  <svg-icon
                    class="node-icon"
                    style="margin-right: 5px"
                    :icon-class="data.tagIcon" />
                  {{ node.label }}
                </span>
              </template>
            </el-tree>
          </template>

          <template v-if="activeData.layout === 'colFormItem'">
            <el-divider>正则校验</el-divider>
            <div
              class="reg-item"
              :key="index"
              v-for="(item, index) in activeData.regList">
              <span class="close-btn" @click="activeData.regList.splice(index, 1)">
                <el-icon>
                  <close />
                </el-icon>
              </span>
              <el-form-item label="表达式">
                <el-input v-model="item.pattern" placeholder="请输入正则" />
              </el-form-item>
              <el-form-item style="margin-bottom: 0" label="错误提示">
                <el-input v-model="item.message" placeholder="请输入错误提示" />
              </el-form-item>
            </div>
            <div>
              <el-button
                style="margin-left: 0; margin-top: 10px"
                icon="CirclePlus"
                type="primary"
                text
                bg
                @click="addReg">
                添加规则
              </el-button>
            </div>
          </template>
        </el-form>
        <!-- 表单属性 -->
        <el-form
          v-show="currentTab === 'form'"
          label-width="90px"
          label-position="top">
          <el-form-item label="表单名">
            <el-input v-model="formConf.formRef" placeholder="请输入表单名（ref）" />
          </el-form-item>
          <el-form-item label="表单模型">
            <el-input v-model="formConf.formModel" placeholder="请输入数据模型" />
          </el-form-item>
          <el-form-item label="校验模型">
            <el-input v-model="formConf.formRules" placeholder="请输入校验模型" />
          </el-form-item>
          <el-form-item label="表单尺寸">
            <el-radio-group v-model="formConf.size">
              <el-radio-button label="large" value="较大" />
              <el-radio-button label="default" value="默认" />
              <el-radio-button label="small" value="较小" />
            </el-radio-group>
          </el-form-item>
          <el-form-item label="标签对齐">
            <el-radio-group v-model="formConf.labelPosition">
              <el-radio-button label="left" value="左对齐" />
              <el-radio-button label="right" value="右对齐" />
              <el-radio-button label="top" value="顶部对齐" />
            </el-radio-group>
          </el-form-item>
          <el-form-item label="标签宽度">
            <el-input-number v-model="formConf.labelWidth" placeholder="标签宽度" />
          </el-form-item>
          <el-form-item label="栅格间隔">
            <el-input-number
              v-model="formConf.gutter"
              :min="0"
              placeholder="栅格间隔" />
          </el-form-item>
          <el-form-item label="禁用表单">
            <el-switch v-model="formConf.disabled" />
          </el-form-item>
          <el-form-item label="表单按钮">
            <el-switch v-model="formConf.formBtns" />
          </el-form-item>
          <el-form-item label="显示未选中组件边框">
            <el-switch v-model="formConf.unFocusedComponentBorder" />
          </el-form-item>
        </el-form>
      </el-scrollbar>
    </div>
    <icons-dialog
      v-model="iconsVisible"
      :current="activeData[currentIconModel]"
      @select="setIcon" />
    <tree-node-dialog v-model="dialogVisible" @commit="addNode" />
  </div>
</template>

<script>
/**
 * 组件名称：RightPanel
 * 功能说明：页面 / 开发工具 / 表单构建 / 右侧Panel组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} showField  - 显示字段
 * @prop {Object}  activeData - 激活数据
 * @prop {Object}  formConf   - 表单配置
 *
 * 变量说明：
 * @data {Object} dateTimeFormat - 日期时间格式化
 * @data {Object} data           - 数据
 * @data {Array}  tagList        - 标签列表
 *
 * 事件说明：
 * @event addReg              - 添加正则
 * @event addSelectItem       - 添加选择项
 * @event addTreeItem         - 添加树项
 * @event renderContent       - 渲染内容
 * @event append              - Append
 * @event remove              - 移除
 * @event addNode             - 添加节点
 * @event setOptionValue      - 设置选项值
 * @event setDefaultValue     - 设置默认值
 * @event onDefaultValueInput - 处理默认值输入
 * @event onSwitchValueInput  - 处理开关值输入
 * @event setTimeValue        - 设置时间值
 * @event spanChange          - Span变更
 * @event multipleChange      - 多选状态变更
 * @event dateTypeChange      - 日期类型变更
 * @event rangeChange         - 范围变更
 * @event rateTextChange      - 评分文本变更
 * @event rateScoreChange     - 评分Score变更
 * @event colorFormatChange   - 颜色格式化变更
 * @event openIconsDialog     - 打开图标对话框
 * @event setIcon             - 设置图标
 * @event tagChange           - 标签变更
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import draggable from 'vuedraggable/dist/vuedraggable.common'
import { isNumberStr } from '@/utils/index'
import IconsDialog from './IconsDialog'
import TreeNodeDialog from './TreeNodeDialog'
import { inputComponents, selectComponents } from '@/utils/generator/config'
export default
{
  emits: ['tag-change'],
  components:
  {
    draggable,
    IconsDialog,
    TreeNodeDialog,
  },
  props:
  {
    showField: Boolean,
    activeData: Object,
    formConf: Object,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.dateTimeFormat = markRaw({
      date: 'YYYY-MM-DD',
      week: 'YYYY 第 ww 周',
      month: 'YYYY-MM',
      year: 'YYYY',
      datetime: 'YYYY-MM-DD HH:mm:ss',
      daterange: 'YYYY-MM-DD',
      monthrange: 'YYYY-MM',
      datetimerange: 'YYYY-MM-DD HH:mm:ss',
    })
    componentData.data = {
      currentTab: 'field',
      currentNode: null,
      dialogVisible: false,
      iconsVisible: false,
      currentIconModel: null,
      dateTypeOptions: [
        {
          label: '日(date)',
          value: 'date',
        },
        {
          label: '周(week)',
          value: 'week',
        },
        {
          label: '月(month)',
          value: 'month',
        },
        {
          label: '年(year)',
          value: 'year',
        },
        {
          label: '日期时间(datetime)',
          value: 'datetime',
        },
      ],
      dateRangeTypeOptions: [
        {
          label: '日期范围(daterange)',
          value: 'daterange',
        },
        {
          label: '月范围(monthrange)',
          value: 'monthrange',
        },
        {
          label: '日期时间范围(datetimerange)',
          value: 'datetimerange',
        },
      ],
      colorFormatOptions: [
        {
          label: 'hex',
          value: 'hex',
        },
        {
          label: 'rgb',
          value: 'rgb',
        },
        {
          label: 'rgba',
          value: 'rgba',
        },
        {
          label: 'hsv',
          value: 'hsv',
        },
        {
          label: 'hsl',
          value: 'hsl',
        },
      ],
      justifyOptions: [
        {
          label: 'start',
          value: 'start',
        },
        {
          label: 'end',
          value: 'end',
        },
        {
          label: 'center',
          value: 'center',
        },
        {
          label: 'space-around',
          value: 'space-around',
        },
        {
          label: 'space-between',
          value: 'space-between',
        },
      ],
      layoutTreeProps: {
        /**
         * 标签
         * @param {unknown} data - 数据
         * @param {Object} node - 节点
         * @returns {unknown} 当前处理结果
         */
        label(data, node)
        {
          return data.componentName || `${data.label}: ${data.vModel}`
        },
      },
    }
    componentData.tagList = [
      {
        label: '输入型组件',
        options: inputComponents,
      },
      {
        label: '选择型组件',
        options: selectComponents,
      },
    ]
    return componentData
  },
  computed:
  {
    currentTab:
    {
      /**
       * 读取 currentTab 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.currentTab
      },
      /**
       * 更新 currentTab 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.currentTab = value
      },
    },
    currentNode:
    {
      /**
       * 读取 currentNode 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.currentNode
      },
      /**
       * 更新 currentNode 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.currentNode = value
      },
    },
    dialogVisible:
    {
      /**
       * 读取 dialogVisible 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.dialogVisible
      },
      /**
       * 更新 dialogVisible 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.dialogVisible = value
      },
    },
    iconsVisible:
    {
      /**
       * 读取 iconsVisible 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.iconsVisible
      },
      /**
       * 更新 iconsVisible 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.iconsVisible = value
      },
    },
    currentIconModel:
    {
      /**
       * 读取 currentIconModel 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.currentIconModel
      },
      /**
       * 更新 currentIconModel 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.currentIconModel = value
      },
    },
    dateTypeOptions:
    {
      /**
       * 读取 dateTypeOptions 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.dateTypeOptions
      },
      /**
       * 更新 dateTypeOptions 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.dateTypeOptions = value
      },
    },
    dateRangeTypeOptions:
    {
      /**
       * 读取 dateRangeTypeOptions 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.dateRangeTypeOptions
      },
      /**
       * 更新 dateRangeTypeOptions 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.dateRangeTypeOptions = value
      },
    },
    colorFormatOptions:
    {
      /**
       * 读取 colorFormatOptions 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.colorFormatOptions
      },
      /**
       * 更新 colorFormatOptions 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.colorFormatOptions = value
      },
    },
    justifyOptions:
    {
      /**
       * 读取 justifyOptions 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.justifyOptions
      },
      /**
       * 更新 justifyOptions 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.justifyOptions = value
      },
    },
    layoutTreeProps:
    {
      /**
       * 读取 layoutTreeProps 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.layoutTreeProps
      },
      /**
       * 更新 layoutTreeProps 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.layoutTreeProps = value
      },
    },
    /**
     * Document链接
     * @returns {unknown} 当前处理结果
     */
    documentLink()
    {
      return this.$props.activeData.document || 'https://element-plus.org/zh-CN/guide/installation'
    },
    /**
     * 日期选项
     * @returns {unknown} 当前处理结果
     */
    dateOptions()
    {
      if (
        this.$props.activeData.type !== undefined &&
        this.$props.activeData.tag === 'el-date-picker'
      )
      {
        if (this.$props.activeData['start-placeholder'] === undefined)
        {
          return this.dateTypeOptions
        }
        return this.dateRangeTypeOptions
      }
      return []
    },
    /**
     * 计算组件-表单的显示条件
     * @returns {unknown} 模板绑定结果
     */
    currentTabShowFieldVisible()
    {
      return this.currentTab === 'field' && this.showField
    },
    /**
     * 计算组件-选择的动态样式
     * @returns {Object} 模板绑定结果
     */
    elSelectStyle()
    {
      return {
        width: '100%',
      }
    },
    /**
     * 计算组件-选择的动态样式
     * @returns {Object} 模板绑定结果
     */
    elSelectStyle2()
    {
      return {
        width: '100%',
      }
    },
    /**
     * 计算组件-表单-项目的显示条件
     * @returns {unknown} 模板绑定结果
     */
    activeDataVisible()
    {
      return this.activeData.style && this.activeData.style.width !== undefined
    },
    /**
     * 计算组件-表单-项目的显示条件
     * @returns {unknown} 模板绑定结果
     */
    activeDataVisible2()
    {
      return this.activeData.type !== undefined && 'el-date-picker' === this.activeData.tag
    },
    /**
     * 计算组件-选择的动态样式
     * @returns {Object} 模板绑定结果
     */
    elSelectStyle3()
    {
      return {
        width: '100%',
      }
    },
    /**
     * 计算组件-选择的动态样式
     * @returns {Object} 模板绑定结果
     */
    elSelectStyle4()
    {
      return {
        width: '100%',
      }
    },
    /**
     * 计算组件-选择的动态样式
     * @returns {Object} 模板绑定结果
     */
    elSelectStyle5()
    {
      return {
        width: '66px',
      }
    },
    /**
     * 计算组件-表单-项目的显示条件
     * @returns {unknown} 模板绑定结果
     */
    activeDataVisible3()
    {
      return this.activeData.border !== undefined && this.activeData.optionType === 'default'
    },
    /**
     * 计算组件-选择的动态样式
     * @returns {Object} 模板绑定结果
     */
    elSelectStyle6()
    {
      return {
        width: '100%',
      }
    },
    /**
     * 计算组件-表单-项目的显示条件
     * @returns {unknown} 模板绑定结果
     */
    activeDataVisible4()
    {
      return (
        this.activeData.size !== undefined &&
        (this.activeData.optionType === 'button' ||
          this.activeData.border ||
          this.activeData.tag === 'el-color-picker')
      )
    },
  },
  methods:
  {
    /**
     * 添加正则
     */
    addReg()
    {
      this.$props.activeData.regList.push({
        pattern: '',
        message: '',
      })
    },
    /**
     * 添加选择项
     */
    addSelectItem()
    {
      this.$props.activeData.options.push({
        label: '',
        value: '',
      })
    },
    /**
     * 添加树项
     */
    addTreeItem()
    {
      ++this.idGlobal
      this.dialogVisible = true
      this.currentNode = this.$props.activeData.options
    },
    /**
     * 渲染内容
     * @param {unknown} h - H
     * @param {Object} options1 - Options1
     * @returns {unknown} 当前处理结果
     */
    renderContent(h, { node, data, store })
    {
      return h(
        'div',
        {
          class: 'custom-tree-node',
        },
        [
          h('span', node.label),
          h(
            'span',
            {
              class: 'node-operation',
            },
            [
              h(resolveComponent('el-link'), {
                type: 'primary',
                icon: 'Plus',
                underline: false,
                /**
                 * 处理点击
                 */
                onClick: () =>
                {
                  this.append(data)
                },
              }),
              h(resolveComponent('el-link'), {
                type: 'danger',
                icon: 'Delete',
                underline: false,
                style: 'margin-left: 5px;',
                /**
                 * 处理点击
                 */
                onClick: () =>
                {
                  this.remove(node, data)
                },
              }),
            ]
          ),
        ]
      )
    },
    /**
     * Append
     * @param {unknown} data - 数据
     */
    append(data)
    {
      if (!data.children)
      {
        data.children = []
      }
      this.dialogVisible = true
      this.currentNode = data.children
    },
    /**
     * 移除
     * @param {Object} node - 节点
     * @param {unknown} data - 数据
     */
    remove(node, data)
    {
      const { parent } = node
      const children = parent.data.children || parent.data
      const index = children.findIndex((d) => d.id === data.id)
      children.splice(index, 1)
    },
    /**
     * 添加节点
     * @param {unknown} data - 数据
     */
    addNode(data)
    {
      this.currentNode.push(data)
    },
    /**
     * 设置选项值
     * @param {unknown} item - 项
     * @param {unknown} val - 值
     */
    setOptionValue(item, val)
    {
      item.value = isNumberStr(val) ? +val : val
    },
    /**
     * 设置默认值
     * @param {unknown} val - 值
     * @returns {unknown} 当前处理结果
     */
    setDefaultValue(val)
    {
      if (Array.isArray(val))
      {
        return val.join(',')
      }
      if (['string', 'number'].indexOf(val) > -1)
      {
        return val
      }
      if (typeof val === 'boolean')
      {
        return `${val}`
      }
      return val
    },
    /**
     * 处理默认值输入
     * @param {unknown} str - 字符串
     */
    onDefaultValueInput(str)
    {
      if (Array.isArray(this.$props.activeData.defaultValue))
      {
        // 数组
        this.$props.activeData.defaultValue = str
          .split(',')
          .map((val) => (isNumberStr(val) ? +val : val))
      }
      else if (['true', 'false'].indexOf(str) > -1)
      {
        // 布尔
        this.$props.activeData.defaultValue = JSON.parse(str)
      }
      else
      {
        // 字符串和数字
        this.$props.activeData.defaultValue = isNumberStr(str) ? +str : str
      }
    },
    /**
     * 处理开关值输入
     * @param {unknown} val - 值
     * @param {String} name - 名称
     */
    onSwitchValueInput(val, name)
    {
      if (['true', 'false'].indexOf(val) > -1)
      {
        this.$props.activeData[name] = JSON.parse(val)
      }
      else
      {
        this.$props.activeData[name] = isNumberStr(val) ? +val : val
      }
    },
    /**
     * 设置时间值
     * @param {unknown} val - 值
     * @param {String} type - 类型
     */
    setTimeValue(val, type)
    {
      const valueFormat = type === 'week' ? this.dateTimeFormat.date : val
      this.$props.activeData.defaultValue = null
      this.$props.activeData['value-format'] = valueFormat
      this.$props.activeData.format = val
    },
    /**
     * Span变更
     * @param {unknown} val - 值
     */
    spanChange(val)
    {
      this.$props.formConf.span = val
    },
    /**
     * 多选状态变更
     * @param {unknown} val - 值
     */
    multipleChange(val)
    {
      this.$props.activeData.defaultValue = val ? [] : ''
    },
    /**
     * 日期类型变更
     * @param {unknown} val - 值
     */
    dateTypeChange(val)
    {
      this.setTimeValue(this.dateTimeFormat[val], val)
    },
    /**
     * 范围变更
     * @param {unknown} val - 值
     */
    rangeChange(val)
    {
      this.$props.activeData.defaultValue = val
        ? [this.$props.activeData.min, this.$props.activeData.max]
        : this.$props.activeData.min
    },
    /**
     * 评分文本变更
     * @param {unknown} val - 值
     */
    rateTextChange(val)
    {
      if (val) this.$props.activeData['show-score'] = false
    },
    /**
     * 评分Score变更
     * @param {unknown} val - 值
     */
    rateScoreChange(val)
    {
      if (val) this.$props.activeData['show-text'] = false
    },
    /**
     * 颜色格式化变更
     * @param {unknown} val - 值
     */
    colorFormatChange(val)
    {
      this.$props.activeData.defaultValue = null
      this.$props.activeData['show-alpha'] = val.indexOf('a') > -1
      this.$props.activeData.renderKey = +new Date() // 更新renderKey,重新渲染该组件
    },
    /**
     * 打开图标对话框
     * @param {unknown} model - 模型
     */
    openIconsDialog(model)
    {
      this.iconsVisible = true
      this.currentIconModel = model
    },
    /**
     * 设置图标
     * @param {unknown} val - 值
     */
    setIcon(val)
    {
      this.$props.activeData[this.currentIconModel] = val
    },
    /**
     * 标签变更
     * @param {unknown} tagIcon - 标签图标
     */
    tagChange(tagIcon)
    {
      let target = inputComponents.find((item) => item.tagIcon === tagIcon)
      if (!target) target = selectComponents.find((item) => item.tagIcon === tagIcon)
      this.$emit('tag-change', target)
    },
  },
}
</script>
