import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// 根据脚本位置定位仓库，支持任意检出目录和调用目录。
const root = fileURLToPath(new URL('../../', import.meta.url))
const frameworks = process.argv.slice(2)
if (frameworks.some((framework) => !['vue2', 'vue3', 'react'].includes(framework))) {
  console.error('Usage: node run-host-timezones.mjs [vue2] [vue3] [react]')
  process.exit(1)
}
for (const zone of ['UTC', 'Asia/Shanghai', 'America/New_York']) {
  for (const framework of frameworks.length ? frameworks : ['vue2', 'vue3', 'react']) {
    for (const target of ['web', 'mobile']) {
      console.log(`${zone} · ${framework}/${target}`)
      const result = spawnSync(process.execPath, ['--run', 'test:contract'], {
        cwd: join(root, 'ruoyi-fastapi-frontend', framework, target),
        env: { ...process.env, TZ: zone },
        stdio: 'inherit',
      })
      if (result.error) console.error(result.error.message)
      if (result.status !== 0) process.exit(result.status || 1)
    }
  }
}
