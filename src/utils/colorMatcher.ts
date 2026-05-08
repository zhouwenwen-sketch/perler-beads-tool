import {
  getPalette,
  PALETTE_BLACK_ID,
  PALETTE_WHITE_ID,
  type BeadColor,
} from '../data/colorPalette'

const W_R = 0.299
const W_G = 0.587
const W_B = 0.114

function weightedDistance(
  r: number,
  g: number,
  b: number,
  pr: number,
  pg: number,
  pb: number,
): number {
  const dr = r - pr
  const dg = g - pg
  const db = b - pb
  return Math.sqrt(W_R * dr * dr + W_G * dg * dg + W_B * db * db)
}

/** 在色盘中按 id 查找（启动时解析一次） */
function resolvePaletteEntry(
  palette: readonly BeadColor[],
  id: string,
): BeadColor {
  const found = palette.find((c) => c.id === id)
  if (!found) {
    throw new Error(`colorPalette: missing required id "${id}"`)
  }
  return found
}

/**
 * 将 RGB 匹配到最近的 Artkal 色。
 * - 亮度 (r+g+b)/3 > 240 → 纯白
 * - 亮度 (r+g+b)/3 < 15 → 纯黑
 * - 否则在色盘上使用加权欧几里得距离（权重 R×0.299、G×0.587、B×0.114）
 */
export function findClosestColor(r: number, g: number, b: number): BeadColor {
  const palette = getPalette()
  const white = resolvePaletteEntry(palette, PALETTE_WHITE_ID)
  const black = resolvePaletteEntry(palette, PALETTE_BLACK_ID)

  const brightness = (r + g + b) / 3
  if (brightness > 240) {
    return white
  }
  if (brightness < 15) {
    return black
  }

  let best: BeadColor = palette[0]
  let bestDist = Number.POSITIVE_INFINITY

  for (const color of palette) {
    const d = weightedDistance(r, g, b, color.rgb.r, color.rgb.g, color.rgb.b)
    if (d < bestDist) {
      bestDist = d
      best = color
    }
  }

  return best
}
