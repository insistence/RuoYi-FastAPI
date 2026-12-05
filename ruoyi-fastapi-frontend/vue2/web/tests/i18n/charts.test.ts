import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { expect, test } from 'vitest'

const require = createRequire(import.meta.url)
const Vue = require('vue')
const { i18n } = require('./test-runtime.ts')

function loadChart(name: string) {
  const { createLoader } = require('../support/load-module.cts')
  const load = createLoader({ './mixins/resize': {}, echarts: {}, 'echarts/theme/macarons': {} })
  return load(fileURLToPath(new URL(`../../src/views/dashboard/${name}.vue`, import.meta.url)))
    .default
}

test('mounted charts refresh translated labels and preserve numeric series', async () => {
  for (const name of ['LineChart', 'RaddarChart', 'PieChart', 'BarChart']) {
    await i18n.setPreference('zh-CN')
    type ChartAxis = { data: string[] }
    type ChartOptions = {
      xAxis: ChartAxis | ChartAxis[]
      radar: { indicator: { name: string }[] }
      series: { name: string; data: (number | { value: number[] })[] }[]
    }
    const options: ChartOptions[] = []
    const definition = loadChart(name)
    const vm = new Vue({
      ...definition,
      propsData: { chartData: { expectedData: [1, 2], actualData: [3, 4] } },
    })
    vm.chart = { setOption: (option: ChartOptions) => options.push(option), dispose() {} }
    if (name === 'LineChart') vm.setOptions(vm.chartData)
    else vm.setOptions()
    const initial = options[options.length - 1]
    await i18n.setPreference('en-US')
    await Vue.nextTick()
    expect(options.length, name).toBe(2)
    const translated = options[options.length - 1]
    const values = (option: ChartOptions) =>
      option.series.map((series) =>
        series.data.map((entry) => (typeof entry === 'number' ? entry : entry.value))
      )
    expect(values(translated), name).toStrictEqual(values(initial))
    if (name === 'RaddarChart') {
      expect(initial.radar.indicator[0].name).toBe('销售')
      expect(translated.radar.indicator[0].name).toBe('Sales')
    } else if (name === 'PieChart') {
      expect(initial.series[0].name).toBe('每周文章')
      expect(translated.series[0].name).toBe('Weekly articles')
    } else {
      const axis = Array.isArray(translated.xAxis) ? translated.xAxis[0] : translated.xAxis
      expect(axis.data[0]).toBe('Mon')
      expect(initial.series[0].name).not.toBe(translated.series[0].name)
    }
    vm.$destroy()
  }
  await i18n.setPreference('zh-CN')
})
