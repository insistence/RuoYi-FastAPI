export function readChartTheme() {
  // ECharts paints to canvas, so resolve the same CSS tokens used by the HTML legend.
  const style = getComputedStyle(document.documentElement)
  const color = (name: string) => style.getPropertyValue(name).trim()
  return {
    palette: Array.from({ length: 6 }, (_, i) => color('--ui-chart-' + (i + 1))),
    ink: color('--ui-text'),
    axis: color('--ui-text-muted'),
    grid: color('--ui-divider'),
    surface: color('--ui-surface-raised'),
  }
}

export function observeChartTheme(update: (theme: ReturnType<typeof readChartTheme>) => void) {
  const refresh = () => update(readChartTheme())
  const observer = new MutationObserver(refresh)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style'],
  })
  const transparency = window.matchMedia('(prefers-reduced-transparency: reduce)')
  transparency.addEventListener('change', refresh)
  refresh()
  return () => {
    observer.disconnect()
    transparency.removeEventListener('change', refresh)
  }
}
