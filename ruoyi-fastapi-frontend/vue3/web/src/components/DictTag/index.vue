<template>
  <div>
    <template v-for="item in options">
      <template v-if="isValueMatch(item.value)">
        <span
          v-if="
            (item.elTagType == 'default' || item.elTagType == '') &&
            (item.elTagClass == '' || item.elTagClass == null)
          "
          :key="String(item.value)"
          :class="item.elTagClass"
          >{{ item.label + ' ' }}</span
        >
        <el-tag
          v-else
          :disable-transitions="true"
          :key="item.value + ''"
          :type="tagType(item.elTagType)"
          :class="item.elTagClass"
          >{{ item.label + ' ' }}</el-tag
        >
      </template>
    </template>
    <template v-if="unmatch && showValue">
      {{ handleArray(unmatchArray) }}
    </template>
  </div>
</template>

<script lang="ts" setup>
import type { PropType } from 'vue'
import type { TagProps } from 'element-plus'

type DictValue = string | number | boolean
type TagOption = {
  value: DictValue
  label: string
  elTagType?: string | null
  elTagClass?: string | null
}

// 记录未匹配的项
const unmatchArray = ref<DictValue[]>([])

const props = defineProps({
  // 数据
  options: {
    type: Array as PropType<TagOption[]>,
    default: null,
  },
  // 当前的值
  value: [Number, String, Boolean, Array] as PropType<DictValue | DictValue[]>,
  // 当未找到匹配的数据时，显示value
  showValue: {
    type: Boolean,
    default: true,
  },
  separator: {
    type: String,
    default: ',',
  },
})

const values = computed(() => {
  if (props.value === null || typeof props.value === 'undefined' || props.value === '') return []
  if (typeof props.value === 'number' || typeof props.value === 'boolean') return [props.value]
  return Array.isArray(props.value)
    ? props.value.map((item) => '' + item)
    : String(props.value).split(props.separator)
})

const unmatch = computed(() => {
  unmatchArray.value = []
  // 没有value不显示
  if (
    props.value === null ||
    typeof props.value === 'undefined' ||
    props.value === '' ||
    !Array.isArray(props.options) ||
    props.options.length === 0
  )
    return false
  // 传入值为数组
  let unmatch = false // 添加一个标志来判断是否有未匹配项
  const options = props.options
  values.value.forEach((item) => {
    if (!options.some((v) => v.value == item)) {
      unmatchArray.value.push(item)
      unmatch = true // 如果有未匹配项，将标志设置为true
    }
  })
  return unmatch // 返回标志的值
})

function handleArray(array: DictValue[]) {
  return array.join(' ')
}

function tagType(value: string | null | undefined): TagProps['type'] | undefined {
  switch (value) {
    case 'primary':
    case 'success':
    case 'info':
    case 'warning':
    case 'danger':
      return value
    default:
      return undefined
  }
}

function isValueMatch(itemValue: DictValue) {
  return values.value.some((val) => val == itemValue)
}
</script>

<style scoped>
.el-tag + .el-tag {
  margin-left: 10px;
}
</style>
