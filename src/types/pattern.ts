/** 图纸网格中每格的颜色信息（不含 brand，便于序列化与展示） */
export interface ColorInfo {
  id: string
  name: string
  hex: string
  rgb: { r: number; g: number; b: number }
}
