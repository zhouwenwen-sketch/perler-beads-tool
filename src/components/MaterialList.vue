<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ColorInfo } from '../types/pattern'

const props = defineProps<{
  grid: ColorInfo[][]
}>()

interface MaterialRow {
  id: string
  name: string
  hex: string
  count: number
}

const rows = computed<MaterialRow[]>(() => {
  const map = new Map<string, { name: string; hex: string; count: number }>()
  for (const line of props.grid) {
    for (const cell of line) {
      const cur = map.get(cell.id)
      if (cur) {
        cur.count += 1
      } else {
        map.set(cell.id, { name: cell.name, hex: cell.hex, count: 1 })
      }
    }
  }
  const list: MaterialRow[] = [...map.entries()].map(([id, v]) => ({
    id,
    name: v.name,
    hex: v.hex,
    count: v.count,
  }))
  list.sort((a, b) => b.count - a.count)
  return list
})

const totalBeads = computed(() =>
  rows.value.reduce((sum, r) => sum + r.count, 0),
)

const copyHint = ref('')
let copyTimer: ReturnType<typeof setTimeout> | null = null

function formatPlainText(): string {
  const lines = rows.value.map((r) => `${r.id} ${r.name} ×${r.count}`)
  lines.push(`总计 ${totalBeads.value} 颗`)
  return lines.join('\n')
}

async function copyList() {
  if (rows.value.length === 0) {
    copyHint.value = '暂无清单可复制'
    scheduleClearHint()
    return
  }
  const text = formatPlainText()
  try {
    await navigator.clipboard.writeText(text)
    copyHint.value = '已复制'
  } catch {
    copyHint.value = '复制失败，请检查浏览器权限'
  }
  scheduleClearHint()
}

function scheduleClearHint() {
  if (copyTimer) {
    clearTimeout(copyTimer)
  }
  copyTimer = setTimeout(() => {
    copyHint.value = ''
    copyTimer = null
  }, 2200)
}
</script>

<template>
  <div class="material">
    <div class="head">
      <h3 class="title">材料消耗清单</h3>
      <button type="button" class="copy-btn" :disabled="rows.length === 0" @click="copyList">
        📋 复制清单
      </button>
    </div>
    <p v-if="copyHint" class="toast" role="status">{{ copyHint }}</p>

    <div v-if="rows.length === 0" class="empty">上传并生成图纸后，将在此统计各色号用量。</div>

    <div v-else class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th scope="col">色号</th>
            <th scope="col">颜色名</th>
            <th scope="col">预览</th>
            <th scope="col" class="num">需要数量（颗）</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id">
            <td class="mono">{{ r.id }}</td>
            <td>{{ r.name }}</td>
            <td>
              <span class="dot" :style="{ backgroundColor: r.hex }" :title="r.hex" />
            </td>
            <td class="num">{{ r.count }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3"><strong>总计</strong></td>
            <td class="num"><strong>{{ totalBeads }} 颗</strong></td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
</template>

<style scoped>
.material {
  margin-top: 1rem;
  padding: 1rem 1.25rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #fff;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #0f172a;
}

.copy-btn {
  padding: 0.45rem 0.85rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 8px;
  border: 1px solid #6366f1;
  background: #eef2ff;
  color: #4338ca;
  cursor: pointer;
  transition: background 0.15s;
}

.copy-btn:hover:not(:disabled) {
  background: #e0e7ff;
}

.copy-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.toast {
  margin: 0 0 0.65rem;
  font-size: 0.8125rem;
  color: #15803d;
  font-weight: 500;
}

.empty {
  margin: 0;
  font-size: 0.875rem;
  color: #64748b;
}

.table-wrap {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.table th,
.table td {
  padding: 0.5rem 0.6rem;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
  vertical-align: middle;
}

.table th {
  background: #f8fafc;
  color: #475569;
  font-weight: 600;
  font-size: 0.78rem;
}

.table tfoot td {
  border-bottom: none;
  background: #f1f5f9;
}

.mono {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 0.8rem;
}

.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.dot {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid rgb(15 23 42 / 12%);
  vertical-align: middle;
}
</style>
