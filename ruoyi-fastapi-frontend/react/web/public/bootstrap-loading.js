try {
  const root = document.documentElement
  function readPreference(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || 'null')
    } catch {
      return null
    }
  }
  const appearance = readPreference('react-appearance-settings')
  const layout = readPreference('react-layout-settings')?.state
  const dark = typeof appearance?.dark === 'boolean' ? appearance.dark : layout?.dark === true
  root.classList.toggle('dark', dark)
  const accent = layout?.colorPrimary
  const defaultAccent = getComputedStyle(root).getPropertyValue('--ui-accent-seed').trim()
  if (/^#[0-9a-f]{6}$/i.test(accent) && accent.toLowerCase() !== defaultAccent) {
    root.style.setProperty(
      '--bootstrap-accent',
      dark ? 'color-mix(in srgb, ' + accent + ' 64%, white)' : accent
    )
  }
} catch {}

try {
  const label = document.getElementById('bootstrap-loading-text')
  const text = sessionStorage.getItem(label.dataset.storageKey)
  if (text) label.textContent = text
} catch {}
