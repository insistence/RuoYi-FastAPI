<template>
  <div
    :class="className"
    :style="{ height: height, width: width }"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import * as echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
interface ChartData {
  expectedData?: number[]
  actualData?: number[]
}
import resize from './mixins/resize'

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
      default: '350px',
    },
    autoResize: {
      type: Boolean,
      default: true,
    },
    chartData: {
      type: Object as PropType<ChartData>,
      required: true,
    },
  },
  watch: {
    '$locale.locale'() {
      if (this.chart) this.setOptions(this.chartData)
    },
    chartData: {
      deep: true,
      handler(val) {
        this.setOptions(val)
      },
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
      this.setOptions(this.chartData)
    },
    setOptions({ expectedData, actualData }: ChartData = {}) {
      this.chart?.setOption({
        xAxis: {
          data: [
            this.$t('layout:dashboard.monday'),
            this.$t('layout:dashboard.tuesday'),
            this.$t('layout:dashboard.wednesday'),
            this.$t('layout:dashboard.thursday'),
            this.$t('layout:dashboard.friday'),
            this.$t('layout:dashboard.saturday'),
            this.$t('layout:dashboard.sunday'),
          ],
          boundaryGap: false,
          axisTick: {
            show: false,
          },
        },
        grid: {
          left: 10,
          right: 10,
          bottom: 20,
          top: 30,
          containLabel: true,
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
          },
          padding: [5, 10],
        },
        yAxis: {
          axisTick: {
            show: false,
          },
        },
        legend: {
          data: [this.$t('layout:dashboard.expected'), this.$t('layout:dashboard.actual')],
        },
        series: [
          {
            name: this.$t('layout:dashboard.expected'),
            itemStyle: {
              normal: {
                color: '#FF005A',
                lineStyle: {
                  color: '#FF005A',
                  width: 2,
                },
              },
            },
            smooth: true,
            type: 'line',
            data: expectedData,
            animationDuration: 2800,
            animationEasing: 'cubicInOut',
          },
          {
            name: this.$t('layout:dashboard.actual'),
            smooth: true,
            type: 'line',
            itemStyle: {
              normal: {
                color: '#3888fa',
                lineStyle: {
                  color: '#3888fa',
                  width: 2,
                },
                areaStyle: {
                  color: '#f3f8ff',
                },
              },
            },
            data: actualData,
            animationDuration: 2800,
            animationEasing: 'quadraticOut',
          },
        ],
      })
    },
  },
})
</script>
