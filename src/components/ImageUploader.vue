<script setup lang="ts">
import { ref, watch } from 'vue'
import type { BeadColor } from '../data/colorPalette'
import { findClosestColor } from '../utils/colorMatcher'
import type { ColorInfo } from '../types/pattern'

const emit = defineEmits<{
  processed: [results: ColorInfo[][]]
}>()

/** 像素化模式开关（可与父组件 v-model:pixel-mode 同步） */
const pixelMode = defineModel<boolean>('pixelMode', { default: false })
/** 像素化目标宽度 10–100（v-model:pixel-width） */
const pixelWidth = defineModel<number>('pixelWidth', { default: 48 })
/** 像素化目标高度 10–100（v-model:pixel-height） */
const pixelHeight = defineModel<number>('pixelHeight', { default: 48 })

const fileInputRef = ref<HTMLInputElement | null>(null)
const hiddenCanvasRef = ref<HTMLCanvasElement | null>(null)
const thumbnailSrc = ref('')
const lastDataUrl = ref('')
const isDragging = ref(false)
const isProcessing = ref(false)
const errorMessage = ref('')

const MAX_EDGE = 80
const MAX_SOURCE_EDGE = 4096

function pickFile() {
  fileInputRef.value?.click()
}

function setDragging(value: boolean) {
  isDragging.value = value
}

function clampDim(value: number): number {
  const n = Math.round(Number.isFinite(value) ? value : 48)
  return Math.min(100, Math.max(10, n))
}

watch(pixelWidth, (v) => {
  const c = clampDim(v)
  if (c !== v) {
    pixelWidth.value = c
  }
})

watch(pixelHeight, (v) => {
  const c = clampDim(v)
  if (c !== v) {
    pixelHeight.value = c
  }
})

function beadToColorInfo(bead: BeadColor): ColorInfo {
  return {
    id: bead.id,
    name: bead.name,
    hex: bead.hex,
    rgb: { r: bead.rgb.r, g: bead.rgb.g, b: bead.rgb.b },
  }
}

function computeScaledSize(width: number, height: number): { w: number; h: number } {
  if (width <= 0 || height <= 0) {
    return { w: 1, h: 1 }
  }
  const scale = Math.min(MAX_EDGE / width, MAX_EDGE / height, 1)
  return {
    w: Math.max(1, Math.round(width * scale)),
    h: Math.max(1, Math.round(height * scale)),
  }
}

/** 将大图缩放到画布可承受的最大边长，返回绘制尺寸 */
function capSourceDrawSize(nw: number, nh: number): { w: number; h: number } {
  if (nw <= 0 || nh <= 0) {
    return { w: 1, h: 1 }
  }
  const scale = Math.min(MAX_SOURCE_EDGE / nw, MAX_SOURCE_EDGE / nh, 1)
  return {
    w: Math.max(1, Math.round(nw * scale)),
    h: Math.max(1, Math.round(nh * scale)),
  }
}

function blendPremultiplied(
  data: Uint8ClampedArray,
  w: number,
  x: number,
  y: number,
): { rr: number; gg: number; bb: number } {
  const i = (y * w + x) * 4
  const r = data[i] ?? 0
  const g = data[i + 1] ?? 0
  const b = data[i + 2] ?? 0
  const a = ((data[i + 3] ?? 255) as number) / 255
  return {
    rr: r * a + 255 * (1 - a),
    gg: g * a + 255 * (1 - a),
    bb: b * a + 255 * (1 - a),
  }
}

function averageBlockRgb(
  data: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): { r: number; g: number; b: number } {
  let sumR = 0
  let sumG = 0
  let sumB = 0
  let count = 0
  const xStart = Math.max(0, Math.min(srcW, x0))
  const xEnd = Math.max(0, Math.min(srcW, x1))
  const yStart = Math.max(0, Math.min(srcH, y0))
  const yEnd = Math.max(0, Math.min(srcH, y1))
  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const { rr, gg, bb } = blendPremultiplied(data, srcW, x, y)
      sumR += rr
      sumG += gg
      sumB += bb
      count++
    }
  }
  if (count === 0) {
    return { r: 255, g: 255, b: 255 }
  }
  return {
    r: Math.round(sumR / count),
    g: Math.round(sumG / count),
    b: Math.round(sumB / count),
  }
}

function processDataUrl(dataUrl: string) {
  errorMessage.value = ''
  isProcessing.value = true

  const img = new Image()
  img.onload = () => {
    try {
      const canvas = hiddenCanvasRef.value
      if (!canvas) {
        throw new Error('Canvas 未就绪')
      }

      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) {
        throw new Error('无法获取 2D 上下文')
      }

      let results: ColorInfo[][]

      if (pixelMode.value) {
        const tw = clampDim(pixelWidth.value)
        const th = clampDim(pixelHeight.value)
        pixelWidth.value = tw
        pixelHeight.value = th

        const { w: srcW, h: srcH } = capSourceDrawSize(img.naturalWidth, img.naturalHeight)
        canvas.width = srcW
        canvas.height = srcH
        ctx.clearRect(0, 0, srcW, srcH)
        ctx.drawImage(img, 0, 0, srcW, srcH)

        const imageData = ctx.getImageData(0, 0, srcW, srcH)
        const { data } = imageData

        results = []
        for (let row = 0; row < th; row++) {
          const line: ColorInfo[] = []
          const y0 = Math.floor((row * srcH) / th)
          const y1 = Math.ceil(((row + 1) * srcH) / th)
          for (let col = 0; col < tw; col++) {
            const x0 = Math.floor((col * srcW) / tw)
            const x1 = Math.ceil(((col + 1) * srcW) / tw)
            const { r, g, b } = averageBlockRgb(data, srcW, srcH, x0, y0, x1, y1)
            line.push(beadToColorInfo(findClosestColor(r, g, b)))
          }
          results.push(line)
        }
      } else {
        const { w, h } = computeScaledSize(img.naturalWidth, img.naturalHeight)
        canvas.width = w
        canvas.height = h
        ctx.clearRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)

        const imageData = ctx.getImageData(0, 0, w, h)
        const { data } = imageData

        results = []
        for (let row = 0; row < h; row++) {
          const line: ColorInfo[] = []
          for (let col = 0; col < w; col++) {
            const i = (row * w + col) * 4
            const r = data[i] ?? 0
            const g = data[i + 1] ?? 0
            const b = data[i + 2] ?? 0
            const a = ((data[i + 3] ?? 255) as number) / 255
            const rr = Math.round(r * a + 255 * (1 - a))
            const gg = Math.round(g * a + 255 * (1 - a))
            const bb = Math.round(b * a + 255 * (1 - a))
            line.push(beadToColorInfo(findClosestColor(rr, gg, bb)))
          }
          results.push(line)
        }
      }

      thumbnailSrc.value = dataUrl
      lastDataUrl.value = dataUrl
      emit('processed', results)
    } catch (e) {
      errorMessage.value = e instanceof Error ? e.message : '处理图片失败'
    } finally {
      isProcessing.value = false
    }
  }

  img.onerror = () => {
    isProcessing.value = false
    errorMessage.value = '图片无法加载'
  }

  img.src = dataUrl
}

watch(
  () => [pixelMode.value, pixelWidth.value, pixelHeight.value] as const,
  () => {
    if (!lastDataUrl.value || isProcessing.value) {
      return
    }
    processDataUrl(lastDataUrl.value)
  },
)

function handleFile(file: File | undefined) {
  if (!file || !file.type.startsWith('image/')) {
    errorMessage.value = '请选择图片文件'
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    const result = reader.result
    if (typeof result !== 'string') {
      errorMessage.value = '读取失败'
      return
    }
    processDataUrl(result)
  }
  reader.onerror = () => {
    errorMessage.value = '读取文件失败'
  }
  reader.readAsDataURL(file)
}

function onFileInputChange(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  handleFile(file)
  input.value = ''
}

function onDrop(ev: DragEvent) {
  setDragging(false)
  const file = ev.dataTransfer?.files?.[0]
  handleFile(file)
}
</script>

<template>
  <div class="uploader">
    <div class="options">
      <label class="toggle-row">
        <input v-model="pixelMode" type="checkbox" class="checkbox" />
        <span class="toggle-label">像素化模式</span>
      </label>

      <div v-if="pixelMode" class="dims">
        <span class="dim-hint">目标尺寸（10–100）</span>
        <div class="dim-inputs">
          <label>
            宽
            <input
              v-model.number="pixelWidth"
              type="number"
              min="10"
              max="100"
              step="1"
            />
          </label>
          <span class="mul">×</span>
          <label>
            高
            <input
              v-model.number="pixelHeight"
              type="number"
              min="10"
              max="100"
              step="1"
            />
          </label>
        </div>
      </div>
    </div>

    <input
      ref="fileInputRef"
      class="visually-hidden"
      type="file"
      accept="image/*"
      @change="onFileInputChange"
    />
    <canvas ref="hiddenCanvasRef" class="visually-hidden" aria-hidden="true" />

    <div
      class="dropzone"
      :class="{ dragging: isDragging, hasThumb: Boolean(thumbnailSrc) }"
      role="button"
      tabindex="0"
      @click="pickFile"
      @keydown.enter.prevent="pickFile"
      @keydown.space.prevent="pickFile"
      @dragenter.prevent="setDragging(true)"
      @dragover.prevent="setDragging(true)"
      @dragleave.prevent="setDragging(false)"
      @drop.prevent="onDrop"
    >
      <template v-if="!thumbnailSrc">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"
          />
        </svg>
        <p class="title">点击或拖拽上传图片</p>
        <p v-if="pixelMode" class="hint">
          像素化：按 {{ pixelWidth }}×{{ pixelHeight }} 分块取平均色后匹配色号
        </p>
        <p v-else class="hint">自动缩放至 80×80 以内逐像素匹配 Artkal 色号</p>
      </template>
      <template v-else>
        <img class="thumb" :src="thumbnailSrc" alt="已上传缩略图" />
        <p class="reupload">点击或拖拽可重新选择</p>
      </template>
    </div>

    <p v-if="isProcessing" class="status">正在处理像素…</p>
    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
  </div>
</template>

<style scoped>
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.uploader {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding: 0.75rem 0.85rem;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
}

.toggle-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
  font-size: 0.9rem;
  font-weight: 500;
  color: #334155;
}

.checkbox {
  width: 1rem;
  height: 1rem;
  accent-color: #6366f1;
}

.dims {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding-left: 1.5rem;
}

.dim-hint {
  font-size: 0.78rem;
  color: #64748b;
}

.dim-inputs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}

.dim-inputs label {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.85rem;
  color: #475569;
}

.dim-inputs input {
  width: 3.5rem;
  padding: 0.3rem 0.4rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.85rem;
}

.mul {
  color: #94a3b8;
  font-weight: 600;
}

.dropzone {
  min-height: 200px;
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1.25rem;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s;
  text-align: center;
}

.dropzone:hover,
.dropzone:focus-visible {
  outline: none;
  border-color: #6366f1;
  background: #eef2ff;
}

.dropzone.dragging {
  border-color: #6366f1;
  background: #e0e7ff;
}

.dropzone.hasThumb {
  min-height: auto;
}

.icon {
  width: 48px;
  height: 48px;
  color: #94a3b8;
}

.title {
  margin: 0;
  font-weight: 600;
  color: #334155;
}

.hint {
  margin: 0;
  font-size: 0.875rem;
  color: #64748b;
}

.thumb {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  object-fit: contain;
}

.reupload {
  margin: 0.5rem 0 0;
  font-size: 0.8125rem;
  color: #64748b;
}

.status {
  margin: 0;
  font-size: 0.875rem;
  color: #6366f1;
}

.error {
  margin: 0;
  font-size: 0.875rem;
  color: #dc2626;
}
</style>
