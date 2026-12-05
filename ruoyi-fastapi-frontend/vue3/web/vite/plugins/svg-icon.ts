import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import path from 'node:path'

export default function createSvgIcon(isBuild: boolean) {
  return createSvgIconsPlugin({
    iconDirs: [path.resolve(import.meta.dirname, '../../src/assets/icons/svg')],
    symbolId: 'icon-[name]',
    svgoOptions: isBuild,
  })
}
