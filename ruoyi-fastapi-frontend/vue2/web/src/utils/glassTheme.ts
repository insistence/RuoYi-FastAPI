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

function mix(from: number[], to: number[], amount: number) {
  return from.map((value, index) => Math.round(value + (to[index] - value) * amount))
}

// CSS hue-rotate rotates the red and blue differences from sRGB luma. Matching
// those coordinates retains the neutral highlights and shadows in the glass artwork.
function artworkFilter(color: number[], original: number[]) {
  function chroma([r, g, b]: number[]) {
    const luma = 0.213 * r + 0.715 * g + 0.072 * b
    return { angle: Math.atan2(b - luma, r - luma), strength: Math.hypot(b - luma, r - luma) }
  }
  const from = chroma(original)
  const to = chroma(color)
  const rotation = ((from.angle - to.angle) * 180) / Math.PI
  const saturation = Math.min(1.25, to.strength / from.strength)
  return `hue-rotate(${rotation.toFixed(2)}deg) saturate(${saturation.toFixed(3)})`
}

function readableColor(color: number[], background: number[], text: number[]) {
  const backdrop = luminance(background) + 0.05
  for (let step = 0; step < 20; step++) {
    const candidate = mix(color, text, step / 20)
    const light = luminance(candidate) + 0.05
    if (Math.max(light, backdrop) / Math.min(light, backdrop) >= 4.6) return candidate
  }
  return text
}

/** Bridge CSS semantics to component libraries that compute palettes from concrete colors. */
export function applyGlassAccent(seed: string, dark: boolean) {
  const root = document.documentElement
  const style = getComputedStyle(root)
  const role = (name: string) => rgb(style.getPropertyValue('--ui-' + name).trim())
  const isCustom =
    /^#[\da-f]{6}$/i.test(seed) &&
    seed.toLowerCase() !== style.getPropertyValue('--ui-accent-seed').trim().toLowerCase()
  const text = role('text')
  const white = [255, 255, 255]
  let accent = role('accent-default')
  if (isCustom) {
    const selected = rgb(seed)
    root.style.setProperty('--ui-account-art-filter', artworkFilter(selected, role('accent-seed')))
    // The workspace wave has cyan glass, while the account illustration starts blue.
    root.style.setProperty('--ui-glass-wave-tint', artworkFilter(selected, [64, 208, 208]))
    accent = readableColor(dark ? mix(selected, white, 0.36) : selected, role('solid'), text)
    // Supply concrete colors for the Ant theme as well as the glass canvas.
    root.style.setProperty('--ui-accent-mist', hex(mix(accent, white, 0.95)))
    root.style.setProperty('--ui-accent-wash', hex(mix(accent, white, 0.81)))
  } else {
    root.style.removeProperty('--ui-accent-mist')
    root.style.removeProperty('--ui-accent-wash')
    root.style.removeProperty('--ui-account-art-filter')
    root.style.removeProperty('--ui-glass-wave-tint')
  }
  root.toggleAttribute('data-custom-accent', isCustom)
  root.style.setProperty('--ui-accent-source', hex(accent))
  root.style.setProperty('--ui-on-accent', luminance(accent) > 0.179 ? '#000' : '#fff')
  root.style.setProperty('--ui-accent-ink', hex(readableColor(accent, role('canvas-shade'), text)))
}

export function readGlassAntTokens() {
  const style = getComputedStyle(document.documentElement)
  const value = (role: string) => style.getPropertyValue('--ui-' + role).trim()
  return {
    colorPrimary: value('accent'),
    colorLink: value('accent-ink'),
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
