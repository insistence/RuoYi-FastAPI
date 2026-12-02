try {
  const root = document.documentElement
  const dark = localStorage.getItem('vueuse-color-scheme') === 'dark'
  root.classList.toggle('dark', dark)
  const accent = JSON.parse(localStorage.getItem('layout-setting') || 'null')?.theme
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
