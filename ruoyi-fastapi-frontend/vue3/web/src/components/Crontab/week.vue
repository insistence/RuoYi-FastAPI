<template>
  <el-form>
    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="1"
      >
        {{ $t('components:weekAllowedWildcardsL') }}</el-radio
      >
    </el-form-item>

    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="2"
      >
        {{ $t('components:notSpecified') }}</el-radio
      >
    </el-form-item>

    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="3"
      >
        {{ $t('components:rangeFrom')
        }}<el-select
          clearable
          :model-value="cycle01"
          @update:model-value="cycle01 = numericValue($event, cycle01)"
        >
          <el-option
            v-for="(item, index) of weekList"
            :key="index"
            :label="item.value"
            :value="item.key"
            :disabled="item.key === 7"
            >{{ item.value }}</el-option
          >
        </el-select>
        -
        <el-select
          clearable
          :model-value="cycle02"
          @update:model-value="cycle02 = numericValue($event, cycle02)"
        >
          <el-option
            v-for="(item, index) of weekList"
            :key="index"
            :label="item.value"
            :value="item.key"
            :disabled="item.key <= cycle01"
            >{{ item.value }}</el-option
          >
        </el-select>
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="4"
      >
        {{ $t('components:number')
        }}<el-input-number
          :model-value="average01"
          @update:model-value="average01 = numericValue($event, average01)"
          :min="1"
          :max="4"
        />
        {{ $t('components:on')
        }}<el-select
          clearable
          :model-value="average02"
          @update:model-value="average02 = numericValue($event, average02)"
        >
          <el-option
            v-for="item in weekList"
            :key="item.key"
            :label="item.value"
            :value="item.key"
          />
        </el-select>
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="5"
      >
        {{ $t('components:lastInTheMonth')
        }}<el-select
          clearable
          :model-value="weekday"
          @update:model-value="weekday = numericValue($event, weekday)"
        >
          <el-option
            v-for="item in weekList"
            :key="item.key"
            :label="item.value"
            :value="item.key"
          />
        </el-select>
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio
        :model-value="radioValue"
        @update:model-value="radioValue = numericValue($event, radioValue)"
        :value="6"
      >
        {{ $t('components:specify')
        }}<el-select
          class="multiselect"
          clearable
          v-model="checkboxList"
          :placeholder="$t('components:multipleSelectionsAllowed')"
          multiple
          :multiple-limit="6"
        >
          <el-option
            v-for="item in weekList"
            :key="item.key"
            :label="item.value"
            :value="item.key"
          />
        </el-select>
      </el-radio>
    </el-form-item>
  </el-form>
</template>

<script lang="ts" setup>
import { t } from '@/i18n/adapter'
import { numericValue, type CronFieldEmits, type CronFieldProps } from './expression'

const emit = defineEmits<CronFieldEmits>()
const props = defineProps<CronFieldProps>()
const radioValue = ref(2)
const cycle01 = ref(2)
const cycle02 = ref(3)
const average01 = ref(1)
const average02 = ref(2)
const weekday = ref(2)
const checkboxList = ref<number[]>([])
const checkCopy = ref([2])
const weekList = computed(() => [
  {
    key: 1,
    get value() {
      return t('components:sunday')
    },
  },
  {
    key: 2,
    get value() {
      return t('components:monday')
    },
  },
  {
    key: 3,
    get value() {
      return t('components:tuesday')
    },
  },
  {
    key: 4,
    get value() {
      return t('components:wednesday')
    },
  },
  {
    key: 5,
    get value() {
      return t('components:thursday')
    },
  },
  {
    key: 6,
    get value() {
      return t('components:friday')
    },
  },
  {
    key: 7,
    get value() {
      return t('components:saturday')
    },
  },
])
const cycleTotal = computed(() => {
  cycle01.value = props.check(cycle01.value, 1, 6)
  cycle02.value = props.check(cycle02.value, cycle01.value + 1, 7)
  return cycle01.value + '-' + cycle02.value
})
const averageTotal = computed(() => {
  average01.value = props.check(average01.value, 1, 4)
  average02.value = props.check(average02.value, 1, 7)
  return average02.value + '#' + average01.value
})
const weekdayTotal = computed(() => {
  weekday.value = props.check(weekday.value, 1, 7)
  return weekday.value + 'L'
})
const checkboxString = computed(() => {
  return checkboxList.value.join(',')
})
watch(
  () => props.cron.week,
  (value) => changeRadioValue(value)
)
watch([radioValue, cycleTotal, averageTotal, weekdayTotal, checkboxString], () => onRadioChange())
function changeRadioValue(value: string) {
  if (value === '*') {
    radioValue.value = 1
  } else if (value === '?') {
    radioValue.value = 2
  } else if (value.indexOf('-') > -1) {
    const indexArr = value.split('-')
    cycle01.value = Number(indexArr[0])
    cycle02.value = Number(indexArr[1])
    radioValue.value = 3
  } else if (value.indexOf('#') > -1) {
    const indexArr = value.split('#')
    average01.value = Number(indexArr[1])
    average02.value = Number(indexArr[0])
    radioValue.value = 4
  } else if (value.indexOf('L') > -1) {
    const indexArr = value.split('L')
    weekday.value = Number(indexArr[0])
    radioValue.value = 5
  } else {
    checkboxList.value = [...new Set(value.split(',').map((item) => Number(item)))]
    radioValue.value = 6
  }
}
function onRadioChange() {
  if (radioValue.value === 2 && props.cron.day === '?') {
    emit('update', 'day', '*', 'week')
  }
  if (radioValue.value !== 2 && props.cron.day !== '?') {
    emit('update', 'day', '?', 'week')
  }
  switch (radioValue.value) {
    case 1:
      emit('update', 'week', '*', 'week')
      break
    case 2:
      emit('update', 'week', '?', 'week')
      break
    case 3:
      emit('update', 'week', cycleTotal.value, 'week')
      break
    case 4:
      emit('update', 'week', averageTotal.value, 'week')
      break
    case 5:
      emit('update', 'week', weekdayTotal.value, 'week')
      break
    case 6:
      if (checkboxList.value.length === 0) {
        checkboxList.value.push(checkCopy.value[0])
      } else {
        checkCopy.value = checkboxList.value
      }
      emit('update', 'week', checkboxString.value, 'week')
      break
  }
}
</script>

<style lang="scss" scoped>
.el-input-number--small,
.el-select,
.el-select--small {
  margin: 0 0.5rem;
}
.el-select,
.el-select--small {
  width: 8rem;
}
.el-select.multiselect,
.el-select--small.multiselect {
  width: 17.8rem;
}
</style>
