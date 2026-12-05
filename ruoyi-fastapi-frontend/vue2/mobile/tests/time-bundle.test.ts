import { createRequire } from 'node:module'
import { expect, test } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import webpack from 'webpack'

const require = createRequire(import.meta.url)
const appRoot = path.resolve(import.meta.dirname, '..')

// Node can resolve a leaked require; a browser cannot. Execute the real bundled
// time module without Node globals and without native Intl to cover both paths.
for (const mode of ['development', 'production'] as const) {
  test(`H5 ${mode} time bundle runs without require or native Intl`, async () => {
    // Webpack treats an exclamation mark in the system temp path as a loader separator.
    const cacheDir = path.join(appRoot, '.cache')
    fs.mkdirSync(cacheDir, { recursive: true })
    const outputPath = fs.mkdtempSync(path.join(cacheDir, 'time-bundle-'))
    const filename = path.join(outputPath, 'time-bundle.js')
    const previousPlatform = process.env.UNI_PLATFORM
    const previousMode = process.env.NODE_ENV
    process.env.UNI_PLATFORM = 'h5'
    process.env.NODE_ENV = mode
    try {
      const compiler = webpack({
        mode,
        context: appRoot,
        target: 'web',
        entry: path.join(appRoot, 'src/utils/time.ts'),
        devtool: false,
        output: {
          path: outputPath,
          filename: 'time-bundle.js',
          library: { name: 'TimeBundle', type: 'var' },
        },
        optimization: { minimize: false },
        resolve: { extensions: ['.ts', '.js', '.mjs', '.json'] },
        module: {
          rules: [
            {
              test: /\.ts$/,
              include: path.join(appRoot, 'src'),
              use: { loader: require.resolve('ts-loader'), options: { transpileOnly: true } },
            },
            {
              test: /\.m?js$/,
              include: /[/\\]node_modules[/\\]@formatjs[/\\]/,
              use: {
                loader: require.resolve('babel-loader'),
                options: { cwd: appRoot, configFile: path.join(appRoot, 'babel.config.js') },
              },
            },
          ],
        },
      })
      await new Promise<void>((resolve, reject) => {
        compiler.run((error, stats) => {
          compiler.close((closeError) => {
            if (error || closeError) return reject(error || closeError)
            if (!stats) return reject(new Error('Webpack did not return build statistics'))
            if (stats.hasErrors())
              return reject(new Error(stats.toString({ all: false, errors: true })))
            resolve()
          })
        })
      })
      const sandbox = { Intl: undefined, console, setTimeout, clearTimeout }
      vm.runInNewContext(fs.readFileSync(filename, 'utf8'), sandbox, { timeout: 20000 })
      expect(sandbox).not.toHaveProperty('require')
      const time = (sandbox as typeof sandbox & { TimeBundle: typeof import('../src/utils/time') })
        .TimeBundle
      expect(
        time.formatBusinessTime('2026-01-01T00:00:00Z', 'YYYY-MM-DD HH:mm:ss', 'America/New_York')
      ).toBe('2025-12-31 19:00:00')
      expect(time.getWallTimeCandidates('2026-11-01 01:30:00', 'America/New_York').length).toBe(2)
    } finally {
      if (previousPlatform === undefined) delete process.env.UNI_PLATFORM
      else process.env.UNI_PLATFORM = previousPlatform
      if (previousMode === undefined) delete process.env.NODE_ENV
      else process.env.NODE_ENV = previousMode
      if (fs.existsSync(filename)) fs.unlinkSync(filename)
      fs.rmdirSync(outputPath)
    }
  })
}
