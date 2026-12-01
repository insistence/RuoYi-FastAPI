<template>
  <div
    :class="className"
    :style="{ height: height, width: width }"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import * as echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
import resize from './mixins/resize'

const animationDuration = 3000

export default defineComponent({
  mixins: [resize],
  props: {
    className: {
      type: String,
      default: 'chart',
    },
    width: {
      type: String,
      default: '100%',
    },
    height: {
      type: String,
      default: '300px',
    },
  },
  watch: {
    '$locale.locale'() {
      if (this.chart) this.setOptions()
    },
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart()
    })
  },
  beforeDestroy() {
    if (!this.chart) {
      return
    }
    this.chart.dispose()
    this.chart = null
  },
  methods: {
    initChart() {
      this.chart = echarts.init(this.$el as HTMLElement, 'macarons')
      this.setOptions()
    },
    setOptions() {
      this.chart?.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            // 坐标轴指示器，坐标轴触发有效
            type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
          },
        },
        radar: {
          radius: '66%',
          center: ['50%', '42%'],
          splitNumber: 8,
          splitArea: {
            areaStyle: {
              color: 'rgba(127,95,132,.3)',
              opacity: 1,
              shadowBlur: 45,
              shadowColor: 'rgba(0,0,0,.5)',
              shadowOffsetX: 0,
              shadowOffsetY: 15,
            },
          },
          indicator: [
            { name: this.$t('layout:dashboard.sales'), max: 10000 },
            { name: this.$t('layout:dashboard.administration'), max: 20000 },
            { name: this.$t('layout:dashboard.informationTechnology'), max: 20000 },
            { name: this.$t('layout:dashboard.customerSupport'), max: 20000 },
            { name: this.$t('layout:dashboard.development'), max: 20000 },
            { name: this.$t('layout:dashboard.marketing'), max: 20000 },
          ],
        },
        legend: {
          left: 'center',
          bottom: '10',
          data: [
            this.$t('layout:dashboard.allocatedBudget'),
            this.$t('layout:dashboard.expectedSpending'),
            this.$t('layout:dashboard.actualSpending'),
          ],
        },
        series: [
          {
            type: 'radar',
            symbolSize: 0,
            areaStyle: {
              normal: {
                shadowBlur: 13,
                shadowColor: 'rgba(0,0,0,.2)',
                shadowOffsetX: 0,
                shadowOffsetY: 10,
                opacity: 1,
              },
            },
            data: [
              {
                value: [5000, 7000, 12000, 11000, 15000, 14000],
                name: this.$t('layout:dashboard.allocatedBudget'),
              },
              {
                value: [4000, 9000, 15000, 15000, 13000, 11000],
                name: this.$t('layout:dashboard.expectedSpending'),
              },
              {
                value: [5500, 11000, 12000, 15000, 12000, 12000],
                name: this.$t('layout:dashboard.actualSpending'),
              },
            ],
            animationDuration: animationDuration,
          },
        ],
      })
    },
  },
})
</script>
