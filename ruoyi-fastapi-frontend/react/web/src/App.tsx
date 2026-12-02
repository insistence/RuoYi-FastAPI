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
  const [tokens, setTokens] = useState(readGlassAntTokens)
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    applyGlassAccent(colorPrimary, dark)
    setTokens(readGlassAntTokens())
  }, [dark, colorPrimary])
  return (
    <ConfigProvider
      locale={componentLocales[locale]}
      componentSize={size}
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
            primaryColor: 'var(--ui-on-accent)',
            dangerColor: 'var(--ui-on-status)',
            defaultBg: 'var(--ui-control-bg)',
            primaryShadow: 'none',
            defaultShadow: 'none',
            paddingInline: 15,
            iconGap: 6,
          },
          Table: {
            headerBg: 'var(--ui-table-head)',
            rowHoverBg: 'var(--ui-control-hover)',
            rowSelectedBg: 'var(--ui-accent-soft)',
          },
          Tree: { nodeHoverBg: 'var(--ui-control-hover)', nodeSelectedBg: 'var(--ui-accent-soft)' },
          Select: {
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
