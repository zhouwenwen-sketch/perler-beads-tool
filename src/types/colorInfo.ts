/** 图纸网格中每格的颜色信息（与 BeadColor 字段对齐，不含 brand） */
export interface ColorInfo {
  id: string
  name: string
  hex: string
  rgb: { r: number; g: number; b: number }
}
