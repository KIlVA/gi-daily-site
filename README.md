# Game Industry Daily · 游戏行业日报 (Showcase)

面向游戏行业从业者的杂志风情报日报前端演示项目（Static Product Showcase Demo）。  
本项目为纯静态样刊展示版本，聚焦产品信息架构、商业杂志排版与结构化阅读体验，不包含实时抓取流水线。

**Live Demo:** https://kilva.github.io/gi-daily-site/

## 产品形态与视图

- **首页 `THE BRIEF`**：深海蓝杂志风社论头图 + 交互式跨月样刊日历 + 当期全量快讯流，支持期号下拉与日历点选切换 6 期精选样刊。
- **竞品与赛道 `MARKETS`**：厂商并购、产品表现与平台商业格局动态，支持全样刊浏览或按期筛选。
- **增长与营销 `GROWTH`**：内置结构化解析卡片，将营销事件拆解为 `[品牌动作] BRAND`、`[社媒反馈] SOCIAL`、`[商业思考] INSIGHT` 三段式呈现。
- **宏观与合规 `MACRO`**：财报解读、监管合规与资本市场趋势。
- **发售定档 `RELEASES`**：精选大作发售雷达，支持按月份与平台（PC / PS5 / Xbox / Switch / Mobile）组合筛选。
- **社媒情报站 `TRENDS`**：双周社区热梗与传播趋势卡片，附带面向发行/运营视角的 AI 思考切入点。

## 技术特点

- **零构建纯静态**：原生 HTML / CSS / Vanilla JavaScript + JSON 数据驱动，开箱即用，适配 GitHub Pages 直接托管。
- **资源全本地化**：精选样刊 40 张配图全部压缩为本地 WebP（`assets/img/`），并内置图片异常首字占位兜底，离线稳定加载。
- **响应式排版**：适配桌面端、平板与移动端视口。

## 本地预览

```bash
python -m http.server 8000
# 打开 http://localhost:8000
```
