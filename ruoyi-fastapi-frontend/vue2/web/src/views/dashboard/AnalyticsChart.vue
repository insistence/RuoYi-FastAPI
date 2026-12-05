<template>
  <div
    ref="container"
    role="img"
    :aria-label="label"
    :style="{ height: height + 'px' }"
  />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { init, use, type EChartsType } from 'echarts/core'
import { LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'

use([LineChart, PieChart, GridComponent, TooltipComponent, CanvasRenderer])

const props = defineProps<{ option: EChartsOption; label: string; height: number }>()
const container = ref<HTMLDivElement>()
let chart: EChartsType | undefined
let observer: ResizeObserver | undefined

function resize() {
  const element = container.value
  if (!element || !element.clientWidth || !element.clientHeight) return
  if (chart) chart.resize()
  else {
    chart = init(element)
    chart.setOption(props.option)
  }
}

watch(
  () => props.option,
  (option) => chart?.setOption(option, true),
  { flush: 'post' }
)
onMounted(() => {
  resize()
  observer = new ResizeObserver(resize)
  observer.observe(container.value!)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  chart?.dispose()
})
</script>
