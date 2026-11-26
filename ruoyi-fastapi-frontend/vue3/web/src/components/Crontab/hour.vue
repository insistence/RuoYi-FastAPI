<template>
  <el-form>
    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="1"
      >
        {{ $t('components:hourAllowedWildcards') }}</el-radio
      >
    </el-form-item>

    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="2"
      >
        <LocalizedMessage
          :message="$t('components:cron.range.hours', { start: '{start}', end: '{end}' })"
          ><template #start
            ><el-input-number
              :model-value="cycle01"
              @update:model-value="cycle01 = numericValue($event, cycle01)"
              :min="0"
              :max="22" /></template
          ><template #end
            ><el-input-number
              :model-value="cycle02"
              @update:model-value="cycle02 = numericValue($event, cycle02)"
              :min="cycle01 + 1"
              :max="23" /></template
        ></LocalizedMessage>
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="3"
      >
        <LocalizedMessage
          :message="$t('components:cron.every.hours', { start: '{start}', step: '{step}' })"
          ><template #start
            ><el-input-number
              :model-value="average01"
              @update:model-value="average01 = numericValue($event, average01)"
              :min="0"
              :max="22" /></template
          ><template #step
            ><el-input-number
              :model-value="average02"
              @update:model-value="average02 = numericValue($event, average02)"
              :min="1"
              :max="23 - average01" /></template
        ></LocalizedMessage>
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="4"
      >
        {{ $t('components:specify')
        }}<el-select
          clearable
          v-model="checkboxList"
          :placeholder="$t('components:multipleSelectionsAllowed')"
          multiple
          :multiple-limit="10"
        >
          <el-option
            v-for="item in 24"
            :key="item"
            :label="item - 1"
            :value="item - 1"
          />
        </el-select>
      </el-radio>
    </el-form-item>
  </el-form>
</template>

<script lang="ts" setup>
import LocalizedMessage from '@/components/LocalizedMessage/index.vue'
import { numericValue, type CronFieldEmits, type CronFieldProps } from './expression'

const emit = defineEmits<CronFieldEmits>()
const props = defineProps<CronFieldProps>()
const radioValue = ref(1)
const cycle01 = ref(0)
const cycle02 = ref(1)
const average01 = ref(0)
const average02 = ref(1)
const checkboxList = ref<number[]>([])
const checkCopy = ref([0])
const cycleTotal = computed(() => {
  cycle01.value = props.check(cycle01.value, 0, 22)
  cycle02.value = props.check(cycle02.value, cycle01.value + 1, 23)
  return cycle01.value + '-' + cycle02.value
})
const averageTotal = computed(() => {
  average01.value = props.check(average01.value, 0, 22)
  average02.value = props.check(average02.value, 1, 23 - average01.value)
  return average01.value + '/' + average02.value
})
const checkboxString = computed(() => {
  return checkboxList.value.join(',')
})
watch(
  () => props.cron.hour,
  (value) => changeRadioValue(value)
)
watch([radioValue, cycleTotal, averageTotal, checkboxString], () => onRadioChange())
function changeRadioValue(value: string) {
  if (props.cron.min === '*') {
    emit('update', 'min', '0', 'hour')
  }
  if (props.cron.second === '*') {
    emit('update', 'second', '0', 'hour')
  }
  if (value === '*') {
    radioValue.value = 1
  } else if (value.indexOf('-') > -1) {
    const indexArr = value.split('-')
    cycle01.value = Number(indexArr[0])
    cycle02.value = Number(indexArr[1])
    radioValue.value = 2
  } else if (value.indexOf('/') > -1) {
    const indexArr = value.split('/')
    average01.value = Number(indexArr[0])
    average02.value = Number(indexArr[1])
    radioValue.value = 3
  } else {
    checkboxList.value = [...new Set(value.split(',').map((item) => Number(item)))]
    radioValue.value = 4
  }
}
function onRadioChange() {
  switch (radioValue.value) {
    case 1:
      emit('update', 'hour', '*', 'hour')
      break
    case 2:
      emit('update', 'hour', cycleTotal.value, 'hour')
      break
    case 3:
      emit('update', 'hour', averageTotal.value, 'hour')
      break
    case 4:
      if (checkboxList.value.length === 0) {
        checkboxList.value.push(checkCopy.value[0])
      } else {
        checkCopy.value = checkboxList.value
      }
      emit('update', 'hour', checkboxString.value, 'hour')
      break
  }
}
</script>

<style lang="scss" scoped>
.el-input-number--small,
.el-select,
.el-select--small {
  margin: 0 0.2rem;
}
.el-select,
.el-select--small {
  width: 18.8rem;
}
</style>
