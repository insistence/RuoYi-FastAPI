import vue from '@vitejs/plugin-vue'
import type { PluginOption } from 'vite'
import monacoEditorEsmPlugin from 'vite-plugin-monaco-editor-esm'

import createAutoImport from './auto-import.ts'
import createSvgIcon from './svg-icon.ts'
import createCompression from './compression.ts'
import createSetupExtend from './setup-extend.ts'
import createMonacoEnvironment from './monaco-environment.ts'

const monacoWorkers = [
  {
    label: 'editorWorkerService',
    entry: 'monaco-editor/esm/vs/editor/editor.worker.js',
  },
  {
    label: 'css',
    entry: 'monaco-editor/esm/vs/language/css/css.worker.js',
  },
  {
    label: 'html',
    entry: 'monaco-editor/esm/vs/language/html/html.worker.js',
  },
  {
    label: 'json',
    entry: 'monaco-editor/esm/vs/language/json/json.worker.js',
  },
  {
    label: 'typescript',
    entry: 'monaco-editor/esm/vs/language/typescript/ts.worker.js',
  },
]

export default function createVitePlugins(
  viteEnv: Record<string, string>,
  isBuild = false
): PluginOption[] {
  const vitePlugins: PluginOption[] = [vue()]
  vitePlugins.push(createAutoImport())
  vitePlugins.push(createSetupExtend())
  vitePlugins.push(
    monacoEditorEsmPlugin({
      languageWorkers: [],
      customWorkers: monacoWorkers,
    })
  )
  vitePlugins.push(createMonacoEnvironment())
  vitePlugins.push(createSvgIcon(isBuild))
  if (isBuild) vitePlugins.push(...createCompression(viteEnv.VITE_BUILD_COMPRESS))
  return vitePlugins
}
