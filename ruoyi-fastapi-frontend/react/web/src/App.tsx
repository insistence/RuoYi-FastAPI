import { App as AntApp, ConfigProvider, theme } from 'antd'
import { componentLocales } from './utils/locale'
import { useI18n } from '@/i18n/adapter'
import { RouterProvider } from 'react-router-dom'
import { useEffect, useLayoutEffect, useState } from 'react'
import LoadingProgress from './components/LoadingProgress'
import { finishSystemLoading } from './components/SystemLoading'
import router from './router'
import { bindFeedback } from './plugins/modal'
import useSettingsStore from './store/modules/settings'
import { applyGlassAccent, readGlassAntTokens } from './utils/glassTheme'

// The semantic accent is already adjusted for dark surfaces.
const glassDarkAlgorithm: typeof theme.darkAlgorithm = (seed) => ({
  ...theme.darkAlgorithm(seed),
  colorPrimary: seed.colorPrimary,
})

const componentMetrics = {
  small: { controlHeight: 24, fontSize: 12, tagHeight: 20, tagFontSize: 11 },
  middle: { controlHeight: 32, fontSize: 14, tagHeight: 24, tagFontSize: 12 },
  large: { controlHeight: 40, fontSize: 16, tagHeight: 28, tagFontSize: 14 },
}

const inputTheme = {
  inputFontSizeSM: 12,
  hoverBg: 'var(--ant-color-bg-container)',
  activeBg: 'var(--ant-color-bg-container)',
}

function Content() {
  const feedback = AntApp.useApp()
  useEffect(() => {
    bindFeedback(feedback)
  }, [feedback])
  useEffect(() => {
    // Let the router's error screen remain visible if an initial loader/chunk fails.
    const finishOnError = (state: typeof router.state) => {
      if (state.errors) finishSystemLoading()
    }
    finishOnError(router.state)
    return router.subscribe(finishOnError)
  }, [])
  return (
    <>
      <LoadingProgress router={router} />
      <RouterProvider router={router} />
    </>
  )
}

export default function App() {
  const { locale } = useI18n()
  const { dark, colorPrimary, size } = useSettingsStore()
  const { controlHeight, fontSize, tagHeight, tagFontSize } = componentMetrics[size]
  const [tokens, setTokens] = useState(readGlassAntTokens)
  useLayoutEffect(() => {
    document.documentElement.dataset.uiSize = size
  }, [size])
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    applyGlassAccent(colorPrimary, dark)
    setTokens(readGlassAntTokens())
  }, [dark, colorPrimary])
  return (
    <ConfigProvider
      locale={componentLocales[locale]}
      componentSize={size === 'middle' ? 'medium' : size}
      theme={{
        cssVar: {},
        algorithm: dark ? glassDarkAlgorithm : theme.defaultAlgorithm,
        token: {
          ...tokens,
          motionDurationMid: '0.28s',
          motionDurationSlow: '0.3s',
          fontFamily: 'Inter, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        components: {
          Button: {
            contentFontSizeSM: 12,
            primaryColor: 'var(--ui-on-accent)',
            dangerColor: 'var(--ui-on-status)',
            defaultBg: 'var(--ui-control-bg)',
            primaryShadow: 'none',
            defaultShadow: 'none',
            paddingInline: 15,
            iconGap: 6,
          },
          Table: {
            cellFontSizeSM: 12,
            cellFontSizeMD: 14,
            cellFontSize: 16,
            cellPaddingBlockSM: 4,
            cellPaddingBlockMD: 8,
            cellPaddingBlock: 12,
            cellPaddingInlineSM: 8,
            cellPaddingInlineMD: 12,
            cellPaddingInline: 16,
            headerBg: 'var(--ui-table-head)',
            rowHoverBg: 'var(--ui-control-hover)',
            rowSelectedBg: 'var(--ui-accent-soft)',
          },
          Tree: {
            titleHeight: controlHeight,
            fontSize,
            nodeHoverBg: 'var(--ui-control-hover)',
            nodeSelectedBg: 'var(--ui-accent-soft)',
          },
          Pagination: { itemSize: controlHeight },
          Form: { labelFontSize: fontSize },
          Input: inputTheme,
          InputNumber: inputTheme,
          DatePicker: inputTheme,
          Checkbox: { controlInteractiveSize: fontSize + 2, fontSize },
          Radio: { radioSize: fontSize + 2, dotSize: fontSize - 8, fontSize },
          Switch: { fontSize },
          Tag: { fontSizeSM: tagFontSize, lineHeightSM: (tagHeight - 2) / tagFontSize },
          Select: {
            optionFontSize: fontSize,
            optionHeight: controlHeight,
            selectorBg: 'var(--ui-control-bg)',
            optionSelectedBg: 'var(--ui-accent-soft)',
            optionActiveBg: 'var(--ui-control-hover)',
          },
          Menu: { itemSelectedBg: 'var(--ui-accent-soft)' },
        },
      }}
    >
      <AntApp>
        <Content />
      </AntApp>
    </ConfigProvider>
  )
}
