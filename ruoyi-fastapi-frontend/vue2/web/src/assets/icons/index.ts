import Vue from 'vue'
import SvgIcon from '@/components/SvgIcon/index.vue' // svg component

// register globally
Vue.component('svg-icon', SvgIcon)

const icons = require.context('./svg', false, /\.svg$/)
const iconFiles = icons.keys()
iconFiles.forEach(icons)

export const iconNames = iconFiles.map((file) => file.slice(2, -4))
