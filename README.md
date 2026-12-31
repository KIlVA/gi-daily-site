# Game Industry Daily

零构建、纯静态的行业情报日报前端模板与样刊演示（Vanilla HTML / CSS / JS + JSON）。  
可直接作为 **AI 日报 / 竞品情报 / 团队周报 / 行业简报** 的套壳前端，修改单个配置文件并替换 JSON 数据即可部署到 GitHub Pages。

**Live Demo:** https://kilva.github.io/gi-daily-site/

![Game Industry Daily Preview](docs/preview.webp)

---

## 核心特性

- **零构建开箱即用**：无框架、无打包、无 `node_modules`，任意静态托管（GitHub Pages / Cloudflare Pages / Vercel）直接上线。
- **单文件配置套壳**：品牌名、主题色、导航栏目、结构化正文拆解标签均收敛在 [`site.config.js`](site.config.js)，改一个文件即可切换赛道。
- **杂志式阅读节奏**：纯深蓝报头 + 交互式跨月期号日历 + 首页头版主文（Lead Story）与次级条目双层级排版。
- **URL Hash 状态同步**：栏目、期号、按期/按月/按平台筛选实时写入 URL（如 `#tab=marketing&filter=2026-05-11`），刷新不丢状态、支持单期分享。
- **离线防挂兜底**：支持本地 WebP 配图；缺失或失效的图片自动回退为首字占位块，无外部链接的文章自动隐藏 `SOURCE ↗` 按钮。

---

## 3 分钟套壳指南

1. 点击仓库右上角 **Use this template**（或 Fork 本仓库）。
2. 编辑 [`site.config.js`](site.config.js)，修改你的品牌名、主题色与栏目定义：
   ```js
   window.SITE_CONFIG = {
     brand: {
       lines: ['AI INDUSTRY', 'DAILY'],
       title: 'AI Industry Daily — AI 行业日报',
       editionNote: 'Daily Briefing',
       repoUrl: 'https://github.com/your-name/your-daily',
     },
     theme: {
       accent: '#2563EB',
       heroBg: '#152238',
     },
     nav: [
       { id: 'home', page: 'home', label: '首页', en: 'BRIEF' },
       { id: 'news', page: 'feed', cat: 'news', label: '模型与产品', en: 'MODELS' },
       { id: 'marketing', page: 'feed', cat: 'marketing', label: '商业与增长', en: 'GROWTH' },
       { id: 'events', page: 'feed', cat: 'events', label: '投融资与政策', en: 'MACRO' },
     ],
     // 正文中含 [标签名] 时自动渲染为双栏结构块；不需要则设为 []
     structuredTags: [
       { key: '品牌动作', en: 'BRAND' },
       { key: '社媒反馈', en: 'SOCIAL' },
       { key: '商业思考', en: 'INSIGHT' },
     ],
   };
   ```
3. 将你自己的脚本或 LLM 工作流产出写入 `data/database.json`（及可选的 `data/releases_calendar.json`）。
4. 在 GitHub 仓库 **Settings → Pages** 选择 `main` 分支根目录 `/` 即可发布。

---

## JSON 数据契约

### `data/database.json`（必填）

以 `YYYY-MM-DD` 为期号键名，数组键名需与 `site.config.js` 中各 `cat` 对应：

```json
{
  "2026-05-13": {
    "date": "2026-05-13",
    "vol": 20260513,
    "weekday": "WEDNESDAY",
    "hero": {
      "title": "当期头版主标题",
      "summary": "当期核心摘要",
      "tags": ["关键词1", "关键词2"]
    },
    "news": [
      {
        "type": "赛道标签",
        "title": "文章标题",
        "body": "正文内容（若包含 [品牌动作] / [社媒反馈] / [商业思考] 会自动分栏）",
        "source": "来源媒体（可选）",
        "business_impact": "一句话影响判断（可选）",
        "url": "https://example.com/article（可选）",
        "image": "assets/img/cover-01.webp（可选，缺省自动首字占位）"
      }
    ],
    "marketing": [],
    "events": []
  },
  "_meta": {
    "trends": [
      {
        "meme_trends": [
          {
            "game": "关联话题/产品",
            "trend_name": "社媒热点标题",
            "hotness": "HIGH / 120K+",
            "publish_date": "2026-04-21",
            "ai_question": "运营或商业切入视角",
            "url": "https://example.com/post（可选）"
          }
        ]
      }
    ]
  }
}
```

### `data/releases_calendar.json`（可选）

```json
[
  {
    "date": "2026-05-15",
    "title": "《产品或项目名称》",
    "developer": "发行方 / 团队",
    "platforms": ["PC", "PS5"]
  }
]
```

---

## 目录结构

```text
.
├── index.html                   # 页面骨架
├── theme.css                    # 样式与响应式规则
├── site.config.js               # 单文件套壳配置（改这里）
├── app.js                       # 渲染、日历与 URL Hash 路由逻辑
├── data/
│   ├── database.json            # 6 期精选演示样刊 + 社媒趋势样本
│   └── releases_calendar.json   # 32 条定档日历样本
├── assets/img/                  # 40 张本地压缩 WebP 配图
└── docs/preview.webp            # README 预览图
```

---

## 本地预览

```bash
python -m http.server 8000
# 访问 http://localhost:8000
```

> 请通过本地静态服务器访问，不要直接用 `file://` 打开（浏览器会拦截本地 `fetch`）。

## License

[MIT](LICENSE)
