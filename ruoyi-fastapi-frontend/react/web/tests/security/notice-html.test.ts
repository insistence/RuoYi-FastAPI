// @vitest-environment jsdom
import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from 'vitest'
import createDOMPurify from 'dompurify'

for (const framework of ['vue2', 'vue3', 'react']) {
  test(`${framework} notice HTML removes active content and keeps rich text`, () => {
    const raw = readFileSync(
      resolve(import.meta.dirname, `../../../../${framework}/web/src/utils/noticeHtml.ts`),
      'utf8'
    )
    const source = stripTypeScriptTypes(raw)
      .replace("import createDOMPurify from 'dompurify'", '')
      .replace('export function', 'function')
    const sanitize: (html: string) => string = new Function(
      'createDOMPurify',
      'window',
      'HTMLElement',
      `${source}; return sanitizeNoticeHtml`
    )(createDOMPurify, window, window.HTMLElement)
    const clean = sanitize(
      '<h2>标题</h2><p><strong>重点</strong></p><img src="/safe.png" onerror="alert(1)"><script>alert(1)</script><svg onload="alert(1)"></svg><a href="jav&#x61;script:alert(1)">x</a><img src="data:text/html,x">'
    )
    expect(clean).toMatch(/<strong>重点<\/strong>/)
    expect(clean).toMatch(/src="\/safe.png"/)
    expect(clean).not.toMatch(/onerror|onload|<script|<svg|javascript:|data:text/)
    expect(sanitize(clean)).toBe(clean)
    const styled = sanitize(
      '<p class="ql-align-center"><span style="color: red; background-color: yellow; position: fixed; background-image: url(https://example.com)">正文</span></p>'
    )
    expect(styled).toMatch(/ql-align-center/)
    expect(styled).toMatch(/color: red/)
    expect(styled).toMatch(/background-color: yellow/)
    expect(styled).not.toMatch(/position|background-image/)
    const video = sanitize(
      '<iframe class="ql-video" src="https://video.example/embed/1" sandbox="allow-same-origin" srcdoc="<script>alert(1)</script>"></iframe>'
    )
    expect(video).toMatch(/src="https:\/\/video.example\/embed\/1"/)
    expect(video).toMatch(/sandbox="allow-scripts allow-presentation"/)
    expect(video).not.toMatch(/srcdoc|allow-same-origin/)
  })
}
