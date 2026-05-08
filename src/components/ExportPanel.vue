<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import { saveAs } from 'file-saver'

const props = defineProps<{
  /** 获取图纸 Canvas（由 PatternCanvas 暴露） */
  getCanvas: () => HTMLCanvasElement | null
  /** 父级在网格更新时递增，用于刷新预览 */
  refreshToken: number
}>()

const previewSrc = ref('')
const exporting = ref<'png' | 'pdf' | null>(null)
const message = ref('')

function fileDateStamp(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function refreshPreview() {
  const el = props.getCanvas()
  if (!el || el.width === 0 || el.height === 0) {
    previewSrc.value = ''
    return
  }
  try {
    previewSrc.value = el.toDataURL('image/png')
  } catch {
    previewSrc.value = ''
  }
}

async function exportPng() {
  message.value = ''
  const canvas = props.getCanvas()
  if (!canvas) {
    message.value = '暂无可导出的图纸'
    return
  }
  exporting.value = 'png'
  try {
    await new Promise<void>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('无法生成图片'))
            return
          }
          saveAs(blob, `拼豆图纸_${fileDateStamp()}.png`)
          resolve()
        },
        'image/png',
        1,
      )
    })
  } catch (e) {
    message.value = e instanceof Error ? e.message : '导出 PNG 失败'
  } finally {
    exporting.value = null
  }
}

async function exportPdf() {
  message.value = ''
  const canvas = props.getCanvas()
  if (!canvas) {
    message.value = '暂无可导出的图纸'
    return
  }
  exporting.value = 'pdf'
  try {
    const snapshot = await html2canvas(canvas, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
    })

    const imgData = snapshot.toDataURL('image/png', 1.0)
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pageW = pdf.internal.pageSize.getWidth()
    const pageH = pdf.internal.pageSize.getHeight()
    const margin = 12

    const pxToMm = (px: number) => (px * 25.4) / 96
    const imgWmm = pxToMm(snapshot.width)
    const imgHmm = pxToMm(snapshot.height)

    const maxW = pageW - margin * 2
    const maxH = pageH - margin * 2
    const scale = Math.min(maxW / imgWmm, maxH / imgHmm, 1)
    const drawW = imgWmm * scale
    const drawH = imgHmm * scale
    const x = (pageW - drawW) / 2
    const y = (pageH - drawH) / 2

    pdf.addImage(imgData, 'PNG', x, y, drawW, drawH)
    pdf.save(`拼豆图纸_${fileDateStamp()}.pdf`)
  } catch (e) {
    message.value = e instanceof Error ? e.message : '导出 PDF 失败'
  } finally {
    exporting.value = null
  }
}

onMounted(() => {
  nextTick(refreshPreview)
})

watch(
  () => props.refreshToken,
  () => nextTick(refreshPreview),
)
</script>

<template>
  <div class="panel">
    <h3 class="title">导出图纸</h3>
    <p class="hint">导出前可预览当前画布（与下载内容一致）。</p>

    <div class="preview-box">
      <img v-if="previewSrc" class="preview" :src="previewSrc" alt="图纸预览" />
      <p v-else class="empty">暂无预览，请先生成图纸</p>
    </div>

    <div class="actions">
      <button type="button" class="btn primary" :disabled="!!exporting" @click="exportPng">
        {{ exporting === 'png' ? '导出中…' : '导出 PNG' }}
      </button>
      <button type="button" class="btn" :disabled="!!exporting" @click="exportPdf">
        {{ exporting === 'pdf' ? '导出中…' : '导出 PDF' }}
      </button>
    </div>

    <p v-if="message" class="msg" role="status">{{ message }}</p>
  </div>
</template>

<style scoped>
.panel {
  margin-top: 1rem;
  padding: 1rem 1.25rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #fff;
}

.title {
  margin: 0 0 0.35rem;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.hint {
  margin: 0 0 0.75rem;
  font-size: 0.8125rem;
  color: #64748b;
}

.preview-box {
  min-height: 120px;
  border-radius: 8px;
  border: 1px dashed #cbd5e1;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem;
  margin-bottom: 1rem;
}

.preview {
  max-width: 100%;
  max-height: 180px;
  object-fit: contain;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.empty {
  margin: 0;
  font-size: 0.875rem;
  color: #94a3b8;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.btn {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #334155;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.btn:hover:not(:disabled) {
  background: #f1f5f9;
  border-color: #94a3b8;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn.primary {
  border-color: #6366f1;
  background: #6366f1;
  color: #fff;
}

.btn.primary:hover:not(:disabled) {
  background: #4f46e5;
  border-color: #4f46e5;
}

.msg {
  margin: 0.75rem 0 0;
  font-size: 0.8125rem;
  color: #b45309;
}
</style>
