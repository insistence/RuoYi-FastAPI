import { expect, test } from 'vitest'
import { initialCrop, moveCrop, resizeCrop, sourceCrop } from '../src/utils/avatarCrop.ts'
test('crop remains within the actual image and maps to original pixels', () => {
  const crop = initialCrop(300, 150)
  expect(crop.width).toBe(crop.height)
  const moved = moveCrop(crop, 10000, -10000, 300, 150)
  expect(moved.x + moved.width).toBe(300)
  expect(moved.y).toBe(0)
  const resized = resizeCrop(moved, 10000, -10000, 300, 150)
  expect(resized.width).toBe(300 - moved.x)
  expect(resized.height).toBe(24)
  expect(
    sourceCrop(
      { x: 20, y: 10, width: 50, height: 40 },
      { width: 300, height: 150 },
      { width: 1200, height: 600 }
    )
  ).toStrictEqual({ x: 80, y: 40, width: 200, height: 160 })
})

test('each crop edge resizes independently and stays inside the image', () => {
  const crop = { x: 40, y: 30, width: 120, height: 80 }
  expect(resizeCrop(crop, -20, 99, 300, 200, 'left')).toStrictEqual({
    x: 20,
    y: 30,
    width: 140,
    height: 80,
  })
  expect(resizeCrop(crop, 99, -10, 300, 200, 'top')).toStrictEqual({
    x: 40,
    y: 20,
    width: 120,
    height: 90,
  })
  expect(resizeCrop(crop, 20, 99, 300, 200, 'right')).toStrictEqual({
    x: 40,
    y: 30,
    width: 140,
    height: 80,
  })
  expect(resizeCrop(crop, 99, 10, 300, 200, 'bottom')).toStrictEqual({
    x: 40,
    y: 30,
    width: 120,
    height: 90,
  })
  for (const edge of ['left', 'top', 'right', 'bottom', 'bottom-right']) {
    for (const delta of [-10000, 10000]) {
      const next = resizeCrop(crop, delta, delta, 300, 200, edge)
      expect(
        next.x >= 0 && next.y >= 0 && next.x + next.width <= 300 && next.y + next.height <= 200
      ).toBeTruthy()
      expect(next.width >= 24 && next.height >= 24).toBeTruthy()
    }
  }
})
