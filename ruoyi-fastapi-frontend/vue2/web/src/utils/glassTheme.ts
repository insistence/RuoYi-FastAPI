function rgb(hex: string) {
  const full = hex.length === 4 ? hex.replace(/[\da-f]/gi, (c) => c + c) : hex
  return [1, 3, 5].map((index) => parseInt(full.slice(index, index + 2), 16))
}

function hex(channels: number[]) {
  return '#' + channels.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')
}

function luminance(channels: number[]) {
  const linear = channels.map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722
}

/** Bridge CSS semantics to component libraries that compute palettes from concrete colors. */
export function applyGlassAccent(seed: string, dark: boolean) {
  const root = document.documentElement
  const style = getComputedStyle(root)
  const fallback = style.getPropertyValue('--ui-accent-default').trim()
  const isCustom =
    /^#[\da-f]{6}$/i.test(seed) &&
    seed.toLowerCase() !== style.getPropertyValue('--ui-accent-seed').trim()
  const source = isCustom ? seed : fallback
  const channels = rgb(source).map((channel) => {
    return isCustom && dark ? Math.round(channel + (255 - channel) * 0.36) : channel
  })
  root.style.setProperty('--ui-accent-source', hex(channels))
  root.style.setProperty('--ui-on-accent', luminance(channels) > 0.179 ? '#000' : '#fff')

  // Small links may sit over the colored part of the canvas, including with a custom accent.
  const backdrop = luminance(rgb(style.getPropertyValue('--ui-canvas-shade').trim())) + 0.05
  const foreground = rgb(style.getPropertyValue('--ui-text').trim())
  let ink = channels
  for (let step = 1; step <= 10; step++) {
    const light = luminance(ink) + 0.05
    if (Math.max(light, backdrop) / Math.min(light, backdrop) >= 4.6) break
    ink = channels.map((value, i) => Math.round(value + ((foreground[i] - value) * step) / 10))
  }
  root.style.setProperty('--ui-accent-ink', hex(ink))
}

export function readGlassAntTokens() {
  const style = getComputedStyle(document.documentElement)
  const value = (role: string) => style.getPropertyValue('--ui-' + role).trim()
  return {
    colorPrimary: value('accent'),
    colorLink: value('accent'),
    colorSuccess: value('success'),
    colorWarning: value('warning'),
    colorError: value('danger'),
    colorInfo: value('info'),
    colorBgLayout: value('canvas-base'),
    colorBgContainer: value('solid'),
    colorBgElevated: value('solid'),
    colorBgMask: value('mask'),
    colorBgContainerDisabled: value('disabled-bg'),
    colorText: value('text'),
    colorTextHeading: value('text'),
    colorTextSecondary: value('text-muted'),
    colorTextTertiary: value('text-muted'),
    colorTextPlaceholder: value('placeholder'),
    colorTextDisabled: value('disabled-text'),
    colorBorder: value('control-border'),
    colorBorderSecondary: value('divider'),
    colorFillAlter: value('table-head'),
    borderRadius: parseFloat(value('radius-control')),
    borderRadiusLG: parseFloat(value('radius-panel')),
  }
}
