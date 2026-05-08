/** Artkal Soft / 基础系 48 色（hex 贴近常见电商与拼豆社区标注，实际熔豆以色卡为准） */

export type BeadBrand = 'Artkal'

export interface BeadRgb {
  r: number
  g: number
  b: number
}

export interface BeadColor {
  id: string
  name: string
  hex: string
  rgb: BeadRgb
  brand: BeadBrand
}

/** 纯白 #FFFFFF（亮度阈值匹配用） */
export const PALETTE_WHITE_ID = 'Artkal-S01'

/** 纯黑 #000000（亮度阈值匹配用） */
export const PALETTE_BLACK_ID = 'Artkal-S02'

const ARTKAL_48: readonly BeadColor[] = [
  { id: 'Artkal-S01', name: 'White 纯白', hex: '#FFFFFF', rgb: { r: 255, g: 255, b: 255 }, brand: 'Artkal' },
  { id: 'Artkal-S02', name: 'Black 纯黑', hex: '#000000', rgb: { r: 0, g: 0, b: 0 }, brand: 'Artkal' },
  { id: 'Artkal-S03', name: 'Ice White 冰白', hex: '#F5F5F5', rgb: { r: 245, g: 245, b: 245 }, brand: 'Artkal' },
  { id: 'Artkal-S04', name: 'Light Gray 浅灰', hex: '#C9CCD1', rgb: { r: 201, g: 204, b: 209 }, brand: 'Artkal' },
  { id: 'Artkal-S05', name: 'Gray 中灰', hex: '#7A7E85', rgb: { r: 122, g: 126, b: 133 }, brand: 'Artkal' },
  { id: 'Artkal-S06', name: 'Charcoal 炭灰', hex: '#3A3D42', rgb: { r: 58, g: 61, b: 66 }, brand: 'Artkal' },
  { id: 'Artkal-S07', name: 'Silver 银灰', hex: '#B8BCC4', rgb: { r: 184, g: 188, b: 196 }, brand: 'Artkal' },
  { id: 'Artkal-S08', name: 'Cloud Gray 云灰', hex: '#D8DCE3', rgb: { r: 216, g: 220, b: 227 }, brand: 'Artkal' },
  { id: 'Artkal-S09', name: 'Red 正红', hex: '#D62828', rgb: { r: 214, g: 40, b: 40 }, brand: 'Artkal' },
  { id: 'Artkal-S10', name: 'Scarlet 猩红', hex: '#C1121F', rgb: { r: 193, g: 18, b: 31 }, brand: 'Artkal' },
  { id: 'Artkal-S11', name: 'Dark Red 暗红', hex: '#7F1017', rgb: { r: 127, g: 16, b: 23 }, brand: 'Artkal' },
  { id: 'Artkal-S12', name: 'Coral 珊瑚红', hex: '#F07167', rgb: { r: 240, g: 113, b: 103 }, brand: 'Artkal' },
  { id: 'Artkal-S13', name: 'Peach 桃色', hex: '#FFB4A2', rgb: { r: 255, g: 180, b: 162 }, brand: 'Artkal' },
  { id: 'Artkal-S14', name: 'Orange 橙色', hex: '#F48C06', rgb: { r: 244, g: 140, b: 6 }, brand: 'Artkal' },
  { id: 'Artkal-S15', name: 'Burnt Orange 焦橙', hex: '#CC5800', rgb: { r: 204, g: 88, b: 0 }, brand: 'Artkal' },
  { id: 'Artkal-S16', name: 'Yellow 正黄', hex: '#FFCC00', rgb: { r: 255, g: 204, b: 0 }, brand: 'Artkal' },
  { id: 'Artkal-S17', name: 'Lemon 柠檬黄', hex: '#FFE566', rgb: { r: 255, g: 229, b: 102 }, brand: 'Artkal' },
  { id: 'Artkal-S18', name: 'Gold 金黄', hex: '#E6A800', rgb: { r: 230, g: 168, b: 0 }, brand: 'Artkal' },
  { id: 'Artkal-S19', name: 'Cream 奶油', hex: '#FFF3D4', rgb: { r: 255, g: 243, b: 212 }, brand: 'Artkal' },
  { id: 'Artkal-S20', name: 'Lime 黄绿', hex: '#9FD356', rgb: { r: 159, g: 211, b: 86 }, brand: 'Artkal' },
  { id: 'Artkal-S21', name: 'Parrot Green 鹦鹉绿', hex: '#00A651', rgb: { r: 0, g: 166, b: 81 }, brand: 'Artkal' },
  { id: 'Artkal-S22', name: 'Green 正绿', hex: '#007A3D', rgb: { r: 0, g: 122, b: 61 }, brand: 'Artkal' },
  { id: 'Artkal-S23', name: 'Forest 深绿', hex: '#004F2D', rgb: { r: 0, g: 79, b: 45 }, brand: 'Artkal' },
  { id: 'Artkal-S24', name: 'Mint 薄荷绿', hex: '#B8E986', rgb: { r: 184, g: 233, b: 134 }, brand: 'Artkal' },
  { id: 'Artkal-S25', name: 'Teal 青绿', hex: '#008E8E', rgb: { r: 0, g: 142, b: 142 }, brand: 'Artkal' },
  { id: 'Artkal-S26', name: 'Turquoise 松石绿', hex: '#2EC4B6', rgb: { r: 46, g: 196, b: 182 }, brand: 'Artkal' },
  { id: 'Artkal-S27', name: 'Pastel Blue 粉蓝', hex: '#A5D8FF', rgb: { r: 165, g: 216, b: 255 }, brand: 'Artkal' },
  { id: 'Artkal-S28', name: 'Sky Blue 天蓝', hex: '#4DABF7', rgb: { r: 77, g: 171, b: 247 }, brand: 'Artkal' },
  { id: 'Artkal-S29', name: 'Blue 正蓝', hex: '#1C7ED6', rgb: { r: 28, g: 126, b: 214 }, brand: 'Artkal' },
  { id: 'Artkal-S30', name: 'Denim 丹宁蓝', hex: '#1A56A8', rgb: { r: 26, g: 86, b: 168 }, brand: 'Artkal' },
  { id: 'Artkal-S31', name: 'Navy 藏蓝', hex: '#0B1E3D', rgb: { r: 11, g: 30, b: 61 }, brand: 'Artkal' },
  { id: 'Artkal-S32', name: 'Pastel Lavender 粉紫', hex: '#D0BFFF', rgb: { r: 208, g: 191, b: 255 }, brand: 'Artkal' },
  { id: 'Artkal-S33', name: 'Lavender 薰衣草紫', hex: '#9B87F5', rgb: { r: 155, g: 135, b: 245 }, brand: 'Artkal' },
  { id: 'Artkal-S34', name: 'Purple 正紫', hex: '#6741D9', rgb: { r: 103, g: 65, b: 217 }, brand: 'Artkal' },
  { id: 'Artkal-S35', name: 'Deep Purple 深紫', hex: '#452A8C', rgb: { r: 69, g: 42, b: 140 }, brand: 'Artkal' },
  { id: 'Artkal-S36', name: 'Pink 粉红', hex: '#FF8AD8', rgb: { r: 255, g: 138, b: 216 }, brand: 'Artkal' },
  { id: 'Artkal-S37', name: 'Rose 玫红', hex: '#E64980', rgb: { r: 230, g: 73, b: 128 }, brand: 'Artkal' },
  { id: 'Artkal-S38', name: 'Pastel Pink 浅粉', hex: '#FFD0E5', rgb: { r: 255, g: 208, b: 229 }, brand: 'Artkal' },
  { id: 'Artkal-S39', name: 'Magenta 洋红', hex: '#C2255C', rgb: { r: 194, g: 37, b: 92 }, brand: 'Artkal' },
  { id: 'Artkal-S40', name: 'Brown 棕色', hex: '#5C4033', rgb: { r: 92, g: 64, b: 51 }, brand: 'Artkal' },
  { id: 'Artkal-S41', name: 'Tan 驼色', hex: '#B08968', rgb: { r: 176, g: 137, b: 104 }, brand: 'Artkal' },
  { id: 'Artkal-S42', name: 'Light Brown 浅棕', hex: '#8D6E63', rgb: { r: 141, g: 110, b: 99 }, brand: 'Artkal' },
  { id: 'Artkal-S43', name: 'Chocolate 巧克力', hex: '#4E342E', rgb: { r: 78, g: 52, b: 46 }, brand: 'Artkal' },
  { id: 'Artkal-S44', name: 'Beige 米色', hex: '#D7CCC8', rgb: { r: 215, g: 204, b: 200 }, brand: 'Artkal' },
  { id: 'Artkal-S45', name: 'Khaki 卡其', hex: '#BDB76B', rgb: { r: 189, g: 183, b: 107 }, brand: 'Artkal' },
  { id: 'Artkal-S46', name: 'Olive 橄榄绿', hex: '#6B7C3C', rgb: { r: 107, g: 124, b: 60 }, brand: 'Artkal' },
  { id: 'Artkal-S47', name: 'Wine 酒红', hex: '#6D213C', rgb: { r: 109, g: 33, b: 60 }, brand: 'Artkal' },
  { id: 'Artkal-S48', name: 'Blue Gray 蓝灰', hex: '#5C6B73', rgb: { r: 92, g: 107, b: 115 }, brand: 'Artkal' },
] as const

let cached: readonly BeadColor[] | null = null

/** 返回 Artkal 48 基础色盘（同一引用缓存，避免重复分配） */
export function getPalette(): readonly BeadColor[] {
  if (!cached) {
    cached = ARTKAL_48
  }
  return cached
}
