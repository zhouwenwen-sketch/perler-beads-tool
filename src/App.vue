<script setup lang="ts">
import { ref } from 'vue'
import ImageUploader from './components/ImageUploader.vue'
import PatternCanvas from './components/PatternCanvas.vue'
import ExportPanel from './components/ExportPanel.vue'
import MaterialList from './components/MaterialList.vue'
import type { ColorInfo } from './types/pattern'

const pixelMode = ref(false)
const pixelWidth = ref(48)
const pixelHeight = ref(48)

const gridData = ref<ColorInfo[][]>([])
const patternCanvasRef = ref<InstanceType<typeof PatternCanvas> | null>(null)
/** 递增以触发导出区预览刷新 */
const canvasRefreshToken = ref(0)

function handleProcessed(data: ColorInfo[][]) {
  gridData.value = data
  canvasRefreshToken.value += 1
}

function getPatternCanvasElement(): HTMLCanvasElement | null {
  return patternCanvasRef.value?.getCanvasElement() ?? null
}
</script>

<template>
  <div class="layout">
    <header class="topbar">
      <h1>拼豆图纸生成器</h1>
    </header>

    <main class="main">
      <aside class="card side">
        <h2 class="card-title">上传图片</h2>
        <p class="card-desc">支持点击或拖拽，自动匹配 Artkal 48 色并生成网格。</p>
        <ImageUploader
          v-model:pixel-mode="pixelMode"
          v-model:pixel-width="pixelWidth"
          v-model:pixel-height="pixelHeight"
          @processed="handleProcessed"
        />
      </aside>

      <section class="card content">
        <h2 class="card-title">图纸与导出</h2>
        <PatternCanvas ref="patternCanvasRef" :grid="gridData" />
        <MaterialList :grid="gridData" />
        <ExportPanel :get-canvas="getPatternCanvasElement" :refresh-token="canvasRefreshToken" />
      </section>
    </main>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  background: linear-gradient(160deg, #f8fafc 0%, #eef2ff 100%);
  color: #0f172a;
}

.topbar {
  padding: 1.25rem 1.5rem;
  background: rgba(255, 255, 255, 0.85);
  border-bottom: 1px solid #e2e8f0;
  backdrop-filter: blur(8px);
}

.topbar h1 {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.main {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
  padding: 1.25rem 1.5rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
  align-items: flex-start;
}

.card {
  background: #fff;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 24px rgb(15 23 42 / 6%);
  padding: 1.25rem 1.5rem;
}

.side {
  flex: 1 1 280px;
  min-width: 260px;
  max-width: 420px;
}

.content {
  flex: 2 1 400px;
  min-width: 280px;
}

.card-title {
  margin: 0 0 0.35rem;
  font-size: 1.05rem;
  font-weight: 600;
}

.card-desc {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  color: #64748b;
  line-height: 1.5;
}

@media (max-width: 720px) {
  .main {
    flex-direction: column;
  }

  .side {
    max-width: none;
  }
}
</style>
