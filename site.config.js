// Single-file configuration for adapting this static daily brief template.
// Edit brand, navigation tabs, structured body tags, and accent color here,
// then replace JSON files under data/ with your own content.
window.SITE_CONFIG = {
  brand: {
    lines: ['GAME INDUSTRY', 'DAILY'],
    title: 'Game Industry Daily — 游戏行业日报',
    editionNote: 'Static Sample Edition',
    repoLabel: 'GitHub',
    repoUrl: 'https://github.com/KIlVA/gi-daily-site',
  },
  theme: {
    accent: '#2563EB',
    heroBg: '#152238',
  },
  data: {
    issues: 'data/database.json',
    releases: 'data/releases_calendar.json',
  },
  nav: [
    { id: 'home', page: 'home', label: '首页', en: 'BRIEF' },
    { id: 'news', page: 'feed', cat: 'news', label: '竞品与赛道', en: 'MARKETS' },
    { id: 'marketing', page: 'feed', cat: 'marketing', label: '增长与营销', en: 'GROWTH' },
    { id: 'events', page: 'feed', cat: 'events', label: '宏观与合规', en: 'MACRO' },
    { id: 'releases', page: 'releases', label: '发售定档', en: 'RELEASES' },
    { id: 'meme', page: 'meme', label: '社媒情报站', en: 'TRENDS' },
  ],
  // Structured prefixes inside article body text (optional; leave empty to disable)
  structuredTags: [
    { key: '品牌动作', en: 'BRAND' },
    { key: '社媒反馈', en: 'SOCIAL' },
    { key: '商业思考', en: 'INSIGHT' },
  ],
};
