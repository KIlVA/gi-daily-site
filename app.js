let db = {};
let currentData = null;
let allIssues = [];
let globalReleases = [];
let showcaseTrends = [];

let calendarYear = 2026;
let calendarMonth = 4; // 0-indexed, synced on loadIssue
let currentFeedCategory = 'news';
let currentFeedIssueFilter = 'all';
let currentPlatformFilter = 'all';
let currentReleaseMonthFilter = 'all';

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const BODY_TAG_CONFIG = {
  '品牌动作': { en: 'BRAND', cls: 'body-tag-brand' },
  '社媒反馈': { en: 'SOCIAL', cls: 'body-tag-social' },
  '商业思考': { en: 'INSIGHT', cls: 'body-tag-insight' },
};
const BODY_TAG_RE = /\[(品牌动作|社媒反馈|商业思考)\]/;

document.addEventListener('DOMContentLoaded', () => {
  Promise.all([
    fetch('data/database.json').then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    }),
    fetch('data/releases_calendar.json')
      .then(r => (r.ok ? r.json() : []))
      .catch(() => []),
  ])
    .then(([dbData, releasesData]) => {
      db = dbData || {};
      globalReleases = Array.isArray(releasesData) ? releasesData : [];
      showcaseTrends = (db._meta && Array.isArray(db._meta.trends)) ? db._meta.trends : [];

      allIssues = Object.keys(db)
        .filter(k => DATE_KEY_RE.test(k))
        .sort()
        .reverse();

      initIssueSelector();
      initFeedIssueFilter();
      initReleaseFilters();
      initNavigation();
      initBackToTop();

      if (allIssues.length > 0) {
        loadIssue(allIssues[0]);
      }

      const loader = document.getElementById('global-loader');
      if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => { loader.style.display = 'none'; }, 350);
      }
    })
    .catch(err => {
      console.error('Data load error:', err);
      const loader = document.getElementById('global-loader');
      if (loader) {
        loader.innerHTML =
          '<div style="text-align:center;line-height:1.9;padding:24px;">' +
          '<div style="font-size:18px;color:#EF4444;margin-bottom:8px;">DATA LOAD FAILED</div>' +
          '<div style="font-family:var(--font-sans);font-size:13px;font-weight:400;color:var(--text-secondary);">' +
          '请通过本地静态服务器访问（例如 <code>python -m http.server 8000</code>），不要直接用 <code>file://</code> 打开。' +
          '</div></div>';
      }
    });
});

function initIssueSelector() {
  const sel = document.getElementById('issue-selector');
  if (!sel) return;
  sel.innerHTML = allIssues
    .map(date => `<option value="${date}">VOL.${db[date].vol} | ${date}</option>`)
    .join('');
  sel.addEventListener('change', e => {
    loadIssue(e.target.value);
  });
}

function initFeedIssueFilter() {
  const sel = document.getElementById('feed-issue-filter');
  if (!sel) return;
  sel.innerHTML =
    `<option value="all">All Sample Issues (${allIssues.length})</option>` +
    allIssues.map(d => `<option value="${d}">VOL.${db[d].vol} · ${d}</option>`).join('');
  sel.addEventListener('change', e => {
    currentFeedIssueFilter = e.target.value;
    renderFeed(currentFeedCategory);
  });
}

function initReleaseFilters() {
  const monthSel = document.getElementById('release-month-filter');
  if (monthSel) {
    const months = [...new Set(globalReleases.map(r => (r.date || '').slice(0, 7)).filter(Boolean))].sort();
    monthSel.innerHTML =
      `<option value="all">All Months (${globalReleases.length})</option>` +
      months.map(m => `<option value="${m}">${m}</option>`).join('');
    monthSel.addEventListener('change', e => {
      currentReleaseMonthFilter = e.target.value;
      renderReleases();
    });
  }

  const platSel = document.getElementById('platform-filter');
  if (platSel) {
    platSel.addEventListener('change', e => {
      currentPlatformFilter = e.target.value;
      renderReleases();
    });
  }
}

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.style.display = window.scrollY > 480 ? 'block' : 'none';
  });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function switchPage(navEl) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  navEl.classList.add('active');

  const pageId = navEl.getAttribute('data-page');
  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
  });
  const activePage = document.getElementById('page-' + pageId);
  if (activePage) {
    void activePage.offsetWidth;
    activePage.classList.add('active');
  }

  if (pageId === 'feed') {
    currentFeedCategory = navEl.getAttribute('data-cat');
    const titleEl = document.getElementById('feed-title');
    if (titleEl) {
      titleEl.innerHTML = navEl.textContent.replace(/([A-Za-z\s]+)$/, '<span class="en-part">$1</span>');
    }
    renderFeed(currentFeedCategory);
  } else if (pageId === 'releases') {
    renderReleases();
  } else if (pageId === 'meme') {
    renderMemeFeed();
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function initNavigation() {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', () => switchPage(el));
  });

  const brandLogo = document.getElementById('brand-logo');
  if (brandLogo) {
    brandLogo.addEventListener('click', e => {
      e.preventDefault();
      const homeNav = document.querySelector('.nav-item[data-page="home"]');
      if (homeNav) switchPage(homeNav);
    });
  }

  document.getElementById('cal-prev').addEventListener('click', () => {
    calendarMonth--;
    if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; }
    renderCalendar(calendarYear, calendarMonth);
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    calendarMonth++;
    if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
    renderCalendar(calendarYear, calendarMonth);
  });
}

function loadIssue(dateStr) {
  currentData = db[dateStr];
  if (!currentData) return;

  const sel = document.getElementById('issue-selector');
  if (sel) sel.value = dateStr;

  const tickerItems = currentData.ticker || [];
  if (tickerItems.length > 0) {
    document.getElementById('ticker-inner').innerHTML =
      `VOL.${currentData.vol} <span>|</span> ` + tickerItems.join(' <span>|</span> ');
  }

  const metaEl = document.getElementById('hero-meta');
  if (metaEl) metaEl.textContent = `${currentData.date} / ${currentData.weekday}`;

  const volEl = document.getElementById('hero-vol');
  if (volEl) volEl.textContent = `VOL.${currentData.vol}`;

  if (currentData.hero) {
    const titleEl = document.getElementById('hero-title');
    if (titleEl) titleEl.innerHTML = currentData.hero.title || '';

    const summaryEl = document.getElementById('hero-summary');
    if (summaryEl) summaryEl.innerHTML = currentData.hero.summary || '';

    const tagsEl = document.getElementById('hero-tags');
    if (tagsEl) {
      tagsEl.innerHTML = (currentData.hero.tags || [])
        .map(t => `<span class="tag">${stripEmoji(t)}</span>`)
        .join('');
    }
  }

  const [y, m] = currentData.date.split('-').map(Number);
  calendarYear = y;
  calendarMonth = m - 1;
  renderCalendar(calendarYear, calendarMonth);
  renderHomeFeed();
}

function stripEmoji(str) {
  return (str || '')
    .replace(/[\u{1F300}-\u{1FFFF}\u{2600}-\u{27BF}]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD00-\uDFFF]/gu, '')
    .trim();
}

function escapeAttr(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function formatBodyWithTags(body) {
  if (!body || !BODY_TAG_RE.test(body)) return { html: body || '', hasStructure: false };

  const parts = body.split(/(?=\[(?:品牌动作|社媒反馈|商业思考)\])/);
  let html = '<div class="body-tagged">';
  parts.forEach(part => {
    const m = part.match(/^\[(品牌动作|社媒反馈|商业思考)\]([\s\S]*)/);
    if (m) {
      const tagName = m[1];
      const content = m[2].trim();
      const cfg = BODY_TAG_CONFIG[tagName];
      html +=
        `<div class="body-tag-section ${cfg.cls}">` +
        `<div class="body-tag-label"><span class="tag-cn">${tagName}</span><span class="tag-en">${cfg.en}</span></div>` +
        `<p class="body-tag-text">${content}</p>` +
        `</div>`;
    } else if (part.trim()) {
      html += `<p class="body-tag-intro">${part.trim()}</p>`;
    }
  });
  html += '</div>';
  return { html, hasStructure: true };
}

function generateCardHtml(item, index, defaultDate) {
  const imgSrc = typeof item.image === 'string' ? item.image.trim() : '';
  const hasImg = imgSrc.length > 0;
  const firstCharMatch = (item.title || 'G').match(/[一-龥A-Za-z]/);
  const fallbackChar = firstCharMatch ? firstCharMatch[0].toUpperCase() : 'G';

  const imgInner = hasImg
    ? `<img src="${escapeAttr(imgSrc)}" alt="${escapeAttr(item.title)}" loading="lazy" decoding="async" onerror="this.parentElement.classList.add('no-img');this.parentElement.innerHTML='<div class=\\'placeholder-char\\'>${fallbackChar}</div>';">`
    : `<div class="placeholder-char">${fallbackChar}</div>`;

  const tagText = item.type || '快讯';
  const srcText = item.source || 'GAME INDUSTRY DAILY';
  const dateText = item.date || defaultDate;

  const rawBody = item.body || item.summary || '';
  const { html: bodyHtml, hasStructure } = formatBodyWithTags(rawBody);
  const bodyClass = hasStructure ? 'card-body card-body--tagged' : 'card-body';

  const impactText = item.social_metric || item.business_impact;
  const impactLabel = item.social_metric ? 'SOCIAL' : 'IMPACT';
  const impactHtml = (impactText && !hasStructure)
    ? `<div class="business-impact"><strong>${impactLabel}</strong><span>${impactText}</span></div>`
    : '<div></div>';

  const hasUrl = typeof item.url === 'string' && item.url.startsWith('http');
  const titleHtml = hasUrl
    ? `<a href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">${item.title}</a>`
    : item.title;
  const readMoreHtml = hasUrl
    ? `<a href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer" class="read-more-link">READ FULL STORY ↗</a>`
    : '';

  return `
    <article class="news-card" style="animation: cardEnter 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both; animation-delay: ${Math.min(index, 6) * 0.06}s;">
      <div class="news-card-img ${hasImg ? '' : 'no-img'}">${imgInner}</div>
      <div class="news-card-content">
        <div class="card-meta">
          <span class="meta-tag">${tagText}</span>
          <span>《${srcText}》</span>
          <span>·</span>
          <span>${dateText}</span>
        </div>
        <h3 class="card-title">${titleHtml}</h3>
        <div class="${bodyClass}">${bodyHtml}</div>
        <div class="card-footer">
          ${impactHtml}
          ${readMoreHtml}
        </div>
      </div>
    </article>`;
}

function renderHomeFeed() {
  const container = document.getElementById('home-feed-container');
  if (!container || !currentData) return;

  const allItems = [
    ...(currentData.news || []),
    ...(currentData.marketing || []),
    ...(currentData.events || []),
  ];

  if (allItems.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><div class="empty-en">NO UPDATES</div><div class="empty-cn">本期暂无快讯</div><div class="empty-line"></div></div>';
    return;
  }

  container.innerHTML =
    `<div class="feed-header">` +
    `<h2>本期全部快讯 <span class="en-part">ISSUE BRIEFING · ${allItems.length} ARTICLES</span></h2>` +
    `</div>` +
    `<div class="feed-container">${allItems.map((item, i) => generateCardHtml(item, i, currentData.date)).join('')}</div>`;
}

function renderFeed(category) {
  const targetIssues = currentFeedIssueFilter === 'all' ? allIssues : [currentFeedIssueFilter];
  const items = [];

  targetIssues.forEach(dateStr => {
    const dayData = db[dateStr];
    if (!dayData || !Array.isArray(dayData[category])) return;
    dayData[category].forEach(item => {
      items.push({ ...item, date: item.date || dateStr });
    });
  });

  const badge = document.getElementById('feed-count-badge');
  if (badge) {
    const scope = currentFeedIssueFilter === 'all' ? `${allIssues.length} ISSUES` : currentFeedIssueFilter;
    badge.textContent = `${items.length} ARTICLES · ${scope}`;
  }

  const container = document.getElementById('news-feed-container');
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><div class="empty-en">NO UPDATES</div><div class="empty-cn">当前筛选条件下暂无快讯</div><div class="empty-line"></div></div>';
    return;
  }

  container.innerHTML = items.map((item, i) => generateCardHtml(item, i, item.date)).join('');
}

function renderReleases() {
  const container = document.getElementById('releases-feed');
  if (!container) return;

  const filtered = globalReleases.filter(r => {
    if (!r || !r.date) return false;
    if (currentReleaseMonthFilter !== 'all' && !r.date.startsWith(currentReleaseMonthFilter)) return false;

    const platsStr = JSON.stringify(r.platforms || []).toLowerCase();
    if (currentPlatformFilter === 'all') return true;
    if (currentPlatformFilter === 'Mobile') {
      return platsStr.includes('ios') || platsStr.includes('android') || platsStr.includes('mobile');
    }
    return platsStr.includes(currentPlatformFilter.toLowerCase());
  });

  const badge = document.getElementById('releases-count-badge');
  if (badge) {
    badge.textContent = `${filtered.length} TITLES · ${currentPlatformFilter.toUpperCase()}`;
  }

  if (filtered.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><div class="empty-en">NO RELEASES</div><div class="empty-cn">当前筛选条件下暂无定档信息</div><div class="empty-line"></div></div>';
    return;
  }

  const engMonths = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  container.innerHTML = filtered
    .map(r => {
      const parts = r.date.split('-');
      const monStr = engMonths[parseInt(parts[1], 10) - 1] || parts[1];
      const platsHtml = (r.platforms || []).map(p => `<span>${p}</span>`).join('');
      const devHtml = r.developer ? `<div class="rel-dev">${r.developer}</div>` : '';

      return `
        <div class="release-item">
          <div class="rel-date">
            <div class="day">${parts[2]}</div>
            <div class="month">${monStr}</div>
          </div>
          <div class="rel-content">
            <div class="rel-title">${r.title}</div>
            <div class="rel-plats">${platsHtml}</div>
            ${devHtml}
          </div>
        </div>`;
    })
    .join('');
}

function renderMemeFeed() {
  const container = document.getElementById('meme-feed-container');
  if (!container) return;

  const totalTrends = showcaseTrends.reduce((sum, blk) => sum + (blk.meme_trends || []).length, 0);
  const badge = document.getElementById('meme-count-badge');
  if (badge) badge.textContent = `${totalTrends} TRENDS · BI-WEEKLY SAMPLE`;

  if (totalTrends === 0) {
    container.innerHTML =
      '<div class="empty-state"><div class="empty-en">NO TRENDS</div><div class="empty-cn">暂无社媒情报样本</div><div class="empty-line"></div></div>';
    return;
  }

  container.innerHTML = showcaseTrends
    .map((block, bIdx) => {
      const listHtml = (block.meme_trends || [])
        .map((trend, i) => {
          const trendName = stripEmoji(trend.trend_name || '');
          const hotness = stripEmoji((trend.hotness || '').replace(/\(.*?\)/g, '').trim());
          const aiQ = stripEmoji(trend.ai_question || '');
          const hasUrl = typeof trend.url === 'string' && trend.url.startsWith('http');
          const titleHtml = hasUrl
            ? `<a href="${escapeAttr(trend.url)}" target="_blank" rel="noopener noreferrer">${trendName} ↗</a>`
            : trendName;

          return `
            <article class="meme-trend-item" style="animation:cardEnter 0.45s cubic-bezier(0.2,0.8,0.2,1) both;animation-delay:${Math.min(i, 6) * 0.06}s;">
              <div class="meme-trend-header">
                <div>
                  ${trend.game ? `<span class="meme-game-tag">${trend.game}</span>` : ''}
                  <h4 class="meme-trend-title">${titleHtml}</h4>
                </div>
                <div class="meme-trend-right">
                  <span class="meme-hotness">${hotness}</span>
                  <span class="meme-date">${trend.publish_date || ''}</span>
                </div>
              </div>
              <div class="meme-trend-ai">
                <span class="ai-label">INSIGHT</span>
                <p>${aiQ}</p>
              </div>
            </article>`;
        })
        .join('');

      return `<div class="meme-issue-block" style="animation:fadeIn 0.35s ease both;animation-delay:${bIdx * 0.08}s;"><div class="meme-trends-list">${listHtml}</div></div>`;
    })
    .join('');
}

function renderCalendar(year, month) {
  const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const calMonthEl = document.getElementById('cal-month');
  if (calMonthEl) calMonthEl.textContent = `${year}年 ${MONTHS[month]}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const issueDates = new Set(allIssues);
  const selDate = currentData ? currentData.date : '';

  let cells = '';
  for (let i = 0; i < firstDay; i++) cells += '<div class="day empty"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${monthPrefix}-${String(d).padStart(2, '0')}`;
    const cls = ['day'];
    if (issueDates.has(dateStr)) cls.push('has-issue');
    if (dateStr === selDate) cls.push('selected-day');
    cells += `<div class="${cls.join(' ')}" data-date="${dateStr}">${d}</div>`;
  }

  const calGridEl = document.getElementById('cal-grid');
  if (calGridEl) {
    calGridEl.innerHTML = cells;
    calGridEl.onclick = e => {
      if (!e.target.classList.contains('has-issue')) return;
      loadIssue(e.target.getAttribute('data-date'));
      const feedSection = document.querySelector('.home-feed-section');
      if (feedSection) {
        feedSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  }
}
