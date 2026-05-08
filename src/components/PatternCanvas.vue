<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import type { ColorInfo } from '../types/pattern'

const props = withDefaults(
  defineProps<{
    grid: ColorInfo[][]
    cellSize?: number
  }>(),
  { cellSize: 30 },
)

const canvasRef = ref<HTMLCanvasElement | null>(null)

const MARGIN_LEFT = 28
const MARGIN_TOP = 28
const PAD = 8

const GRID_LINE = '#CCCCCC'
const LABEL_COLOR = '#94a3b8'

function cellLuminance(rgb: ColorInfo['rgb']): number {
  return (rgb.r + rgb.g + rgb.b) / 3
}

/** 格内色号：如 S01（与示例 A001 同为短码风格） */
function formatCellLabel(id: string): string {
  return id.replace(/^Artkal-/, '')
}

function draw() {
  const canvas = canvasRef.value
  if (!canvas) {
    return
  }

  const rows = props.grid.length
  const cols = rows > 0 ? props.grid[0]?.length ?? 0 : 0
  const cell = props.cellSize

  if (rows === 0 || cols === 0) {
    canvas.width = 320
    canvas.height = 200
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return
    }
    ctx.fillStyle = '#f1f5f9'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#64748b'
    ctx.font = '14px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('上传图片后在此显示图纸', canvas.width / 2, canvas.height / 2)
    return
  }

  const w = MARGIN_LEFT + cols * cell + PAD
  const h = MARGIN_TOP + rows * cell + PAD
  canvas.width = w
  canvas.height = h

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return
  }

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellData = props.grid[r]?.[c]
      if (!cellData) {
        continue
      }
      const x = MARGIN_LEFT + c * cell
      const y = MARGIN_TOP + r * cell
      ctx.fillStyle = cellData.hex
      ctx.fillRect(x, y, cell, cell)
    }
  }

  ctx.strokeStyle = GRID_LINE
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 0; i <= cols; i++) {
    const x = MARGIN_LEFT + i * cell + 0.5
    ctx.moveTo(x, MARGIN_TOP)
    ctx.lineTo(x, MARGIN_TOP + rows * cell)
  }
  for (let j = 0; j <= rows; j++) {
    const y = MARGIN_TOP + j * cell + 0.5
    ctx.moveTo(MARGIN_LEFT, y)
    ctx.lineTo(MARGIN_LEFT + cols * cell, y)
  }
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '10px system-ui, sans-serif'
  ctx.fillStyle = LABEL_COLOR

  for (let c = 0; c < cols; c++) {
    const x = MARGIN_LEFT + c * cell + cell / 2
    const y = MARGIN_TOP / 2
    ctx.fillText(String(c + 1), x, y)
  }

  for (let r = 0; r < rows; r++) {
    const x = MARGIN_LEFT / 2
    const y = MARGIN_TOP + r * cell + cell / 2
    ctx.fillText(String(r + 1), x, y)
  }

  ctx.font = '8px ui-monospace, Consolas, monospace'
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellData = props.grid[r]?.[c]
      if (!cellData) {
        continue
      }
      const lum = cellLuminance(cellData.rgb)
      const fill = lum > 128 ? '#000000' : '#ffffff'
      const stroke = lum > 128 ? '#ffffff' : '#000000'
      const text = formatCellLabel(cellData.id)
      const x = MARGIN_LEFT + c * cell + cell / 2
      const y = MARGIN_TOP + r * cell + cell / 2

      ctx.lineWidth = 1
      ctx.strokeStyle = stroke
      ctx.strokeText(text, x, y)
      ctx.fillStyle = fill
      ctx.fillText(text, x, y)
    }
  }
}

function redraw() {
  nextTick(() => draw())
}

onMounted(redraw)

watch(
  () => [props.grid, props.cellSize] as const,
  () => redraw(),
  { deep: true },
)

defineExpose({
  canvasRef,
  getCanvasElement: (): HTMLCanvasElement | null => canvasRef.value,
})
</script>

<template>
  <div class="wrap">
    <canvas ref="canvasRef" class="canvas" />
  </div>
</template>

<style scoped>
.wrap {
  overflow: auto;
  max-width: 100%;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #fff;
}

.canvas {
  display: block;
  vertical-align: top;
}
</style>
