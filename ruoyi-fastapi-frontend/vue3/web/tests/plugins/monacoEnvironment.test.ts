import { expect, test } from 'vitest'

import createMonacoEnvironment from '../../vite/plugins/monaco-environment.ts'

test('configures Monaco workers for each supported language', () => {
  const plugin = createMonacoEnvironment()
  const transform = (html: string) =>
    Reflect.apply(plugin.transformIndexHtml.handler, undefined, [html])

  const monacoHtml = `<!DOCTYPE html>
<html>
<head>
  <script>self["MonacoEnvironment"] = (function (paths) {
    return {
      globalAPI: false,
      getWorkerUrl: function (moduleId, label) {
        return paths[label]
      }
    }
  })({
    "editorWorkerService": "/monacoeditorwork/editor.worker..bundle.js"
  });</script>
  <meta charset="utf-8">
</head>
</html>`

  const transformedHtml = transform(monacoHtml)

  expect(transformedHtml).toMatch(/<script type="module" src="\/monaco-environment\.js"><\/script>/)
  expect(transformedHtml).not.toMatch(/self\["MonacoEnvironment"\]/)
  expect(transformedHtml).toMatch(/<meta charset="utf-8">/)

  const unchangedHtml = '<!DOCTYPE html><html><head><meta charset="utf-8"></head></html>'
  expect(transform(unchangedHtml)).toBe(unchangedHtml)
})
