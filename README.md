# 拼豆图纸生成器 (Perler Beads Pattern Generator)

基于 Web 的拼豆（融合豆 / Perler）辅助工具：上传位图或照片，自动映射到实体色号并生成带网格与标注的图纸，支持导出与材料统计。

## 简介

- 上传图片后自动生成可用于实体拼豆的「虚拟色点」网格。
- **色号匹配**：将每个像素（或像素块）映射到 **Artkal 48 基础色** 中最接近的颜色（加权欧氏距离 + 高亮/暗部规则）。
- **图纸导出**：将画布导出为 **PNG** 或 **A4 纵向 PDF**（html2canvas + jsPDF）。
- **材料清单**：按色号统计用量，支持一键复制文本清单。

## 技术栈

- **Vue 3**（`<script setup>` + Composition API）
- **Vite**
- **TypeScript**
- **Canvas API**（像素采样、图纸绘制）
- **jsPDF**、**html2canvas**、**file-saver**（导出）

## 安装与运行

```bash
git clone <你的仓库地址>
cd perler-beads-tool
npm install
npm run dev
```

浏览器访问终端中提示的本地地址（一般为 `http://localhost:5173`）。

生产构建：

```bash
npm run build
npm run preview
```

## 功能列表

### MVP

- 图片拖拽 / 点击上传（`FileReader.readAsDataURL`）
- 自动将大图缩放到 **最长边 ≤ 80** 后逐像素色号匹配
- 图纸画布：色块填充、网格线、格内色号短码、行列序号
- 导出 **PNG**、**A4 PDF**
- Artkal 48 色盘与颜色匹配工具

### 进阶

- **像素化模式**：按目标宽高（10–100，默认 48×48）将原图划分为块，块内取 **平均 RGB** 后再做色号匹配；可与父组件 `v-model` 同步开关与尺寸
- **材料消耗清单**：按色号汇总颗数、降序表格、复制纯文本清单（含总计）

## 使用说明

1. 在左侧 **上传图片**，支持点击虚线区域或拖拽文件。
2. **普通模式**（关闭「像素化模式」）：图像会先缩小到 80×80 以内，再逐格匹配色号，适合已有像素画或小图。
3. **像素化模式**（打开开关）：设置目标宽高（如 48×48），系统按块对原图取平均色后再匹配，适合将照片转为较大颗粒度的拼豆方案。
4. 右侧查看 **图纸**；在 **材料消耗清单** 中查看各色用量，可点击 **复制清单** 到剪贴板。
5. 使用 **导出 PNG / PDF** 保存图纸文件。

> 若修改像素化开关或目标尺寸，在已上传图片的情况下会自动按当前设置重新生成网格。

## 色盘说明

当前内置色盘为 **Artkal 品牌 48 基础色**（`src/data/colorPalette.ts`）。`hex` 值参考常见电商与社区标注，**实际购买与熨烫前请以官方或实物色卡为准**。

## 项目目录结构

```
perler-beads-tool/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── main.ts
│   ├── App.vue                 # 主布局：上传 / 图纸 / 清单 / 导出
│   ├── style.css
│   ├── types/
│   │   └── pattern.ts          # ColorInfo 等类型
│   ├── data/
│   │   └── colorPalette.ts     # Artkal 48 色与 getPalette()
│   ├── utils/
│   │   └── colorMatcher.ts     # findClosestColor()
│   └── components/
│       ├── ImageUploader.vue   # 上传、像素化、生成网格数据
│       ├── PatternCanvas.vue   # 图纸 Canvas 绘制
│       ├── MaterialList.vue    # 材料清单与复制
│       └── ExportPanel.vue     # PNG / PDF 导出
└── README.md
```

## 许可证

本项目为笔试 / 演示用途，可按需自行补充许可证说明。
