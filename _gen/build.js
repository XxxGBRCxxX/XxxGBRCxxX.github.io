#!/usr/bin/env node
/* 生成个人项目站：index.html + p/<slug>.html
 * 数据源：site/_gen/projects.json（人工维护）
 * 截图：从 projects.json 的 srcShots 拷贝到 site/assets/shots/<slug>/
 */
const fs = require('fs');
const path = require('path');

const SITE = path.resolve(__dirname, '..');
const DATA = path.join(__dirname, 'projects.json');
const SHOTS = path.join(SITE, 'assets', 'shots');

const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const SITE_META = data.site;
SITE_META.software = data.software || SITE_META.software || [];
SITE_META.sites = data.sites || SITE_META.sites || [];
const PROJECTS = data.projects;

const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const CAT_LABEL = {
  app: '成品应用',
  tool: '工具 / 插件',
  doc: '协议文档',
  modpack: '游戏整合包',
  web: '网站 / 服务'
};

const CAT_ORDER = ['app', 'tool', 'modpack', 'doc', 'web'];

/* ---------- 截图拷贝 ---------- */
function copyShots() {
  fs.mkdirSync(SHOTS, { recursive: true });
  let n = 0, miss = 0;
  for (const p of PROJECTS) {
    const dest = path.join(SHOTS, p.slug);
    fs.mkdirSync(dest, { recursive: true });
    p.shots = (p.srcShots || []).map((src, i) => {
      const abs = path.resolve(SITE, '..', src);
      if (!fs.existsSync(abs)) { miss++; return null; }
      const ext = path.extname(abs).toLowerCase() || '.png';
      const name = `${String(i + 1).padStart(2, '0')}${ext}`;
      fs.copyFileSync(abs, path.join(dest, name));
      n++;
      return `assets/shots/${p.slug}/${name}`;
    }).filter(Boolean);
  }
  console.log(`截图：拷贝 ${n} 张，缺失 ${miss} 张`);
}

/* ---------- 公共片段 ---------- */
function head(title, desc, extra = '') {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark light">
<script>/* 首帧前定主题：优先用户选择，其次跟随系统，避免刷新闪白 */
try{
  var q = (location.search.match(/[?&]theme=(light|dark)/) || [])[1];
  var t = q || localStorage.getItem('yg-theme');
  if (t !== 'light' && t !== 'dark') {
    t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }
  document.documentElement.setAttribute('data-theme', t);
}catch(e){ document.documentElement.setAttribute('data-theme', 'dark'); }
</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='%235b8cff'/><text y='70' x='50' font-size='54' text-anchor='middle' fill='white' font-family='sans-serif'>Y</text></svg>">
<link rel="stylesheet" href="${extra}assets/style.css">
</head>`;
}

function topbar(root) {
  return `<header class="topbar"><div class="wrap topbar-in">
  <a class="logo" href="${root}index.html"><span class="logo-mark">Y</span><span>${esc(SITE_META.owner)}<span class="logo-sub" style="color:var(--dim);font-weight:400"> · 项目集</span></span></a>
  <nav class="topnav">
    <a class="m-keep" href="${root}index.html#projects"><span class="lbl">我的项目</span><span class="lbl-s">我的</span></a>
    <a class="m-keep" href="${root}recommend.html"><span class="lbl">项目推荐</span><span class="lbl-s">项目</span></a>
    <a class="m-keep" href="${root}software.html"><span class="lbl">软件推荐</span><span class="lbl-s">软件</span></a>
    <a class="m-keep" href="${root}sites.html"><span class="lbl">网站推荐</span><span class="lbl-s">网站</span></a>
    <button class="theme-btn" id="themeBtn" type="button" aria-label="切换明暗配色" title="切换明暗配色"><span class="i-moon">☾</span><span class="i-sun">☀</span></button>
    <a class="gh-btn" href="${esc(SITE_META.github)}" target="_blank" rel="noopener"><span class="gh-full">GitHub ↗</span><span class="gh-mini">GH</span></a>
  </nav>
</div></header>`;
}

function mcBand(root) {
  return `<section class="mc-band"><div class="wrap mc-in">
  <span class="mc-live"><span class="dot"></span>MC 服务器</span>
  <div class="mc-copy"><b>26.1.2 原版生存服</b><span>纯原版 · 无模组 · 手机与电脑同服</span></div>
  <a class="mc-btn" href="https://qm.qq.com/q/6AIIn87Luo" target="_blank" rel="noopener">进群拿地址 →</a>
</div></section>`;
}

function stmtBand(root) {
  return `<section class="stmt" id="stmt">
  <div class="wrap stmt-in">
    <article class="stmt-card">
      <h3>学习交流声明</h3>
      <ul>
        <li>本站是个人学习索引：代码、文档与截图都是我自己写、在自己设备和账号上跑出来的，用来记录过程、交流实现思路。</li>
        <li>不提供代刷、代考、代练、代挂等任何形式的付费服务；对第三方平台的功能不承诺长期可用，平台改版即可能失效。</li>
        <li>协议类文档记录的是通信格式与字段口径，只用于理解接口怎么工作，不含他人账号、订单或隐私数据。</li>
        <li>勘误、实现讨论、踩坑交流欢迎进群；定制开发与商业授权不在交流范围内。</li>
      </ul>
    </article>
    <article class="stmt-card">
      <h3>免责声明</h3>
      <ul>
        <li>全部内容按「现状」提供，不保证适用性、无缺陷或持续可用；使用前请自行判断风险，后果自负。</li>
        <li>与所涉第三方平台没有隶属、代理或合作关系，相关名称、商标与接口归各自所有者。</li>
        <li>抓包与逆向内容仅限自己的账号与设备，请勿用于未授权访问、干扰他人服务或其他违法用途。</li>
        <li>站内外链指向第三方站点，其内容与可用性不由本站控制。</li>
        <li>如权利人认为某处内容侵犯权益，请通过 QQ 群联系，核实后会删除或更正。</li>
      </ul>
    </article>
  </div>
</section>`;
}

function qqBand(root) {
  return `<section class="qq-band" id="qq">
  <a class="qq-shot" href="https://qm.qq.com/q/6AIIn87Luo" target="_blank" rel="noopener"><img src="${root}assets/qq-group.png" alt="QQ 群二维码，点击跳转加群" loading="lazy"></a>
  <div class="qq-copy">
    <h3>加入 QQ 交流群</h3>
    <p>使用问题、功能许愿、版本内测都在群里；扫码或点群号都能进。</p>
    <a class="qq-num" href="https://qm.qq.com/q/6AIIn87Luo" target="_blank" rel="noopener"><span>${esc(SITE_META.qq)}</span><span class="copy-tip">点此加群 ↗</span></a>
  </div>
</section>`;
}

function promoModal(root) {
  return `<div class="promo" id="promo" hidden>
  <div class="promo-mask" data-promo-close></div>
  <div class="promo-card" role="dialog" aria-modal="true" aria-labelledby="promoTitle" tabindex="-1">
    <button class="promo-x" type="button" data-promo-close aria-label="关闭">✕</button>
    <section class="promo-sec promo-mc">
      <span class="promo-tag"><i class="dot"></i>MC 服务器</span>
      <h2 id="promoTitle">26.1.2 原版生存服</h2>
      <p class="promo-desc">纯原版 · 无模组 · 手机与电脑同服。长期开着，想玩先进群拿地址。</p>
      <div class="promo-acts">
        <a class="promo-btn" href="https://qm.qq.com/q/6AIIn87Luo" target="_blank" rel="noopener">进群拿服务器地址 →</a>
      </div>
    </section>
    <section class="promo-sec promo-qq">
      <a class="promo-qr" href="https://qm.qq.com/q/6AIIn87Luo" target="_blank" rel="noopener"><img src="${root}assets/qq-group.png" alt="QQ 群二维码"></a>
      <div class="promo-qq-copy">
        <h3>QQ 交流群</h3>
        <p class="promo-desc">使用问题、功能许愿、版本内测都在群里。</p>
        <a class="promo-btn ghost" href="https://qm.qq.com/q/6AIIn87Luo" target="_blank" rel="noopener">群号 ${esc(SITE_META.qq)} · 点此加群 ↗</a>
      </div>
    </section>
    <p class="promo-foot">这个提示只出现一次</p>
  </div>
</div>`;
}

function footer(root) {
  return `${promoModal(root)}<footer class="wrap">
  <div>© ${new Date().getFullYear()} ${esc(SITE_META.owner)} · 项目与文档索引</div>
  <div><a href="${root}recommend.html">推荐</a> · <a href="${root}software.html">软件清单</a> · <a href="${root}index.html#stmt">声明</a> · 所有代码以各仓库 README 为准 · <a href="${esc(SITE_META.github)}" target="_blank" rel="noopener">GitHub</a></div>
</footer>
<script>
(function(){
  /* 今日浏览：这台设备当天打开的次数（纯本地，不上报） */
  try {
    var k = 'yg-views-' + new Date().toLocaleDateString('sv-SE');
    var n = parseInt(localStorage.getItem(k) || '0', 10) || 0;
    n += 1;
    localStorage.setItem(k, String(n));
    var el = document.getElementById('viewsToday');
    if (el) el.textContent = n.toLocaleString('en-US');
  } catch (e) {}
  var root = document.documentElement;
  var btn = document.getElementById('themeBtn');
  function isLight(){ return root.getAttribute('data-theme') === 'light'; }
  function sync(){
    if (!btn) return;
    btn.setAttribute('aria-pressed', isLight() ? 'true' : 'false');
    btn.title = isLight() ? '切换到深色配色' : '切换到浅色配色';
  }
  sync();
  if (btn) btn.addEventListener('click', function(){
    var next = isLight() ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('yg-theme', next); } catch (e) {}
    sync();
  });
  var cur = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.topnav a').forEach(function(a){
    var h = (a.getAttribute('href') || '').split('#')[0].split('/').pop();
    if (h && h === cur) { a.classList.add('on'); a.setAttribute('aria-current', 'page'); }
  });
})();
(function(){
  /* 首访提示：服务器 + 群聊，只弹一次 */
  var m = document.getElementById('promo');
  if (!m) return;
  var KEY = 'yg-promo-v1', seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch (e) { seen = true; }
  if (seen) return;
  var root = document.documentElement;
  function close(){
    m.classList.remove('on');
    root.classList.remove('promo-lock');
    setTimeout(function(){ m.hidden = true; }, 240);
  }
  setTimeout(function(){
    m.hidden = false;
    root.classList.add('promo-lock');
    void m.offsetWidth;
    m.classList.add('on');
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    var card = m.querySelector('.promo-card');
    if (card && card.focus) { try { card.focus({ preventScroll: true }); } catch (e) {} }
  }, 650);
  m.addEventListener('click', function(e){
    if (e.target.closest('[data-promo-close]')) close();
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && !m.hidden) close();
  });
})();
</script>`;
}

function lightboxJs() {
  return `<div class="lightbox" id="lb"><img alt=""><div class="lb-cap"></div></div>
<script>
(function(){
  var lb=document.getElementById('lb'), im=lb.querySelector('img'), cap=lb.querySelector('.lb-cap');
  document.querySelectorAll('.shot').forEach(function(el){
    el.addEventListener('click',function(){
      var i=el.querySelector('img');
      im.src=i.src; im.alt=i.alt; cap.textContent=i.alt||'';
      lb.classList.add('on');
    });
  });
  lb.addEventListener('click',function(){lb.classList.remove('on'); im.src='';});
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){lb.classList.remove('on');} });
  document.querySelectorAll('[data-copy]').forEach(function(el){
    el.addEventListener('click',function(){
      var t=el.getAttribute('data-copy');
      if(navigator.clipboard){navigator.clipboard.writeText(t);}
      var tip=el.querySelector('.copy-tip');
      if(tip){var old=tip.textContent;tip.textContent='已复制';setTimeout(function(){tip.textContent=old;},1200);}
    });
  });
})();
</script>`;
}

/* ---------- 首页 ---------- */
function buildIndex() {
  const total = PROJECTS.length;
  const shotTotal = PROJECTS.reduce((a, p) => a + (p.shots || []).length, 0);
  /* 全部项目的全部文件数：数一遍 12 个仓库工作副本（不含 .git） */
  function countFiles(dir) {
    let n = 0;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === '.git') continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) n += countFiles(p);
      else if (e.isFile()) n++;
    }
    return n;
  }
  const STAGE = path.resolve(SITE, '..', '_work', 'github-stage');
  let fileTotal = 0;
  try {
    for (const e of fs.readdirSync(STAGE, { withFileTypes: true })) {
      if (e.isDirectory() && e.name !== '.git') fileTotal += countFiles(path.join(STAGE, e.name));
    }
  } catch (e) { fileTotal = 0; }
  const fileTotalText = fileTotal ? fileTotal.toLocaleString('en-US') : '—';
  const repoTotal = PROJECTS.filter(p => p.repo).length;

  const chips = ['<button class="chip on" data-cat="all">全部 <span style="color:var(--dim)">' + total + '</span></button>']
    .concat(CAT_ORDER.filter(c => PROJECTS.some(p => p.category === c)).map(c => {
      const n = PROJECTS.filter(p => p.category === c).length;
      return `<button class="chip" data-cat="${c}">${CAT_LABEL[c]} <span style="color:var(--dim)">${n}</span></button>`;
    })).join('');

  const cards = PROJECTS.map(p => {
    const cover = p.shots && p.shots.length
      ? `<div class="card-cover"><img src="${p.shots[0]}" alt="${esc(p.name)} 预览" loading="lazy"></div>`
      : `<div class="card-cover ph"><b>${esc(p.mono || p.name.slice(0, 2))}</b><small>${esc(p.name)}</small></div>`;
    return `<a class="card" href="p/${p.slug}.html" data-cat="${p.category}"
      data-key="${esc([p.name, p.tagline, p.summary, (p.stack || []).join(' '), (p.platform || []).join(' '), (p.features || []).map(f => f.title + ' ' + f.desc).join(' '), (p.tags || []).join(' ')].join(' ').toLowerCase())}">
      <div class="card-cover-wrap">${cover}${p.download && dlUrl(p)
        ? `<button class="card-dl" type="button" data-full="${esc(dlUrl(p))}" title="走当前线路直接下载">↓ 下载</button>` : ''}</div>
      <div class="card-body">
        <div class="card-head"><span class="card-title">${esc(p.name)}</span><span class="card-tag">${CAT_LABEL[p.category] || p.category}</span></div>
        <div class="card-desc">${esc(p.tagline)}</div>
        <div class="card-foot">
          ${(p.platform || []).slice(0, 3).map(x => `<span class="pill">${esc(x)}</span>`).join('')}
          ${(p.stack || []).slice(0, 2).map(x => `<span class="pill brand">${esc(x)}</span>`).join('')}
          ${p.version ? `<span class="card-ver">${esc(p.version)}</span>` : ''}
          <span class="arrow">→</span>
        </div>
      </div>
    </a>`;
  }).join('\n');

  return `${head(`${SITE_META.owner} · 项目集`, SITE_META.desc)}
<body>
${topbar('')}
${mcBand('')}
<main>
  <section class="hero"><div class="wrap hero-in">
    <span class="eyebrow"><span class="dot"></span>持续更新 · ${total} 个项目全部开源</span>
    <h1 class="title">写给自己用的<span class="grad">小工具</span>，<br>也顺手开源出来。</h1>
    <p class="lede">${esc(SITE_META.desc)}</p>
    <div class="stats">
      <div class="stat"><b>${total}</b><span>个项目</span></div>
      <div class="stat"><b>${repoTotal}</b><span>个仓库</span></div>
      <div class="stat"><b>${fileTotalText}</b><span>个项目文件</span></div>
      <div class="stat stat-views"><b id="viewsToday">—</b><span>今日浏览 · 累计 <img class="hits" src="https://hits.sh/xxxgbrcxxx.github.io.svg?label=%E6%80%BB%E8%A7%88&color=5b8cff" alt="累计浏览量" loading="lazy"></span></div>
    </div>
  </div></section>

  <div class="list-zone">
  <section class="controls" id="projects"><div class="wrap controls-in">
    <div class="searchbox">
      <span class="search-icon">⌕</span>
      <input id="q" type="search" placeholder="搜索项目名、功能、技术栈…" autocomplete="off" spellcheck="false">
      <span class="kbd">/</span>
    </div>
    <div class="chips">${chips}</div>
    <span class="count-hint" id="hint">共 ${total} 个</span>
  </div></section>

  <div class="wrap">
    <div class="grid" id="grid">
${cards}
      <div class="empty" id="empty" hidden><b>没有匹配的项目</b>换个关键词，或点「全部」看所有项目</div>
    </div>
  </div>
  </div>
  <div class="wrap">
    ${stmtBand('')}
${qqBand('')}
  </div>
</main>
${footer('')}
<script>
(function(){
  var q=document.getElementById('q'), grid=document.getElementById('grid'),
      cards=[].slice.call(grid.querySelectorAll('.card')),
      chips=[].slice.call(document.querySelectorAll('.chip')),
      hint=document.getElementById('hint'), empty=document.getElementById('empty'),
      cat='all';
  function apply(){
    var kw=(q.value||'').trim().toLowerCase(), n=0;
    cards.forEach(function(c){
      var okCat = cat==='all' || c.dataset.cat===cat;
      var okKw = !kw || c.dataset.key.indexOf(kw)>=0;
      var show = okCat && okKw;
      c.style.display = show ? '' : 'none';
      if(show) n++;
    });
    empty.hidden = n>0;
    hint.textContent = '共 ' + n + ' 个';
  }
  q.addEventListener('input', apply);
  chips.forEach(function(b){ b.addEventListener('click', function(){
    chips.forEach(function(x){x.classList.remove('on');});
    b.classList.add('on'); cat=b.dataset.cat; apply();
  });});
  document.addEventListener('keydown', function(e){
    if(e.key==='/' && document.activeElement!==q){ e.preventDefault(); q.focus(); }
    if(e.key==='Escape'){ q.value=''; apply(); }
  });
  var mir='';
  try{ mir = localStorage.getItem('yg-dl-mirror') || ''; }catch(e){}
  [].slice.call(grid.querySelectorAll('.card-dl')).forEach(function(btn){
    btn.addEventListener('click', function(ev){
      ev.preventDefault(); ev.stopPropagation();
      window.open(mir + btn.getAttribute('data-full'), '_blank', 'noopener');
    });
  });
  apply();
})();
</script>
</body></html>`;
}

/* ---------- 推荐页（别人的项目） ---------- */
function hostOf(u) {
  const m = String(u || '').match(/^https?:\/\/([^/]+)/i);
  return m ? m[1] : '';
}

function buildRecommend() {
  const list = SITE_META.recommends || [];
  const cards = list.map(r => `
    <a class="rec-card" href="${esc(r.url)}" target="_blank" rel="noopener">
      <div class="rec-top"><span class="rec-name">${esc(r.name)}</span><span class="rec-kind">${esc(r.kind || '')}</span></div>
      <p class="rec-desc">${esc(r.desc)}</p>
      <div class="rec-by">${esc(r.by || '')}${r.by ? ' · ' : ''}${esc(hostOf(r.url))} ↗</div>
    </a>`).join('\n');

  return `${head(`推荐 · ${SITE_META.owner}`, '我用过、也确实好用的别人的开源项目', '')}
<body>
${topbar('')}
${mcBand('')}
<main>
  <section class="hero"><div class="wrap hero-in">
    <span class="eyebrow"><span class="dot"></span>都不是我写的 · 只是用得顺手</span>
    <h1 class="title">顺手推荐几个<span class="grad">别人的</span>项目</h1>
    <p class="lede">下面这些和我自己的项目没有代码关系，纯粹是长期在用、觉得靠谱。点名字直接去他们的主页，出问题找原作者。</p>
  </div></section>

  <div class="wrap">
    <div class="rec-grid">
${cards}
    </div>
    <section class="section" style="margin-top:40px">
      <h2>装机要用的那些软件</h2>
      <p class="sub">开发环境 / IDE / 逆向工具 / 装机必备，全部指向官网</p>
      <div class="panel"><p style="margin:0 0 12px;color:var(--muted)">另有 <b>${(SITE_META.software || []).reduce((n, c) => n + c.items.length, 0)}</b> 个我本机在用的正版软件，按类别整理成了一份清单。</p><a class="btn" href="software.html">打开软件清单 →</a></div>
    </section>
    <section class="section" style="margin-top:40px">
      <h2>想被加进来？</h2>
      <p class="sub">自己写的、开源、真的有在用</p>
      <div class="panel"><p style="margin:0;color:var(--muted)">在群里丢个链接就行，我看到会试用一段时间，用得下去就放上来。不做友情互挂，也不收钱。</p></div>
    </section>
    ${stmtBand('')}
${qqBand('')}
  </div>
</main>
${footer('')}
</body></html>`;
}


/* ---------- 软件推荐页 ---------- */
function buildSoftware() {
  const cats = (SITE_META.software || []);
  const chips = ['全部'].concat(cats.map(c => c.cat)).map((c, i) =>
    `<button class="sw-chip${i === 0 ? ' on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  const groups = cats.map(c => `
    <section class="sw-group" data-cat="${esc(c.cat)}">
      <h2 class="sw-cat">${esc(c.cat)}</h2>
      <div class="sw-grid">
        ${c.items.map(it => `
        <a class="sw-card" href="${esc(it.url)}" target="_blank" rel="noopener" data-key="${esc((it.name + ' ' + it.desc + ' ' + (it.tag || '')).toLowerCase())}">
          <div class="sw-top"><span class="sw-name">${esc(it.name)}</span>${it.tag ? `<span class="sw-tag">${esc(it.tag)}</span>` : ''}</div>
          <p class="sw-desc">${esc(it.desc)}</p>
          <div class="sw-host">${esc(hostOf(it.url))} ↗</div>
        </a>`).join('')}
      </div>
    </section>`).join('');

  return `${head(`软件推荐 · ${SITE_META.owner}`, '软件与资源清单：电脑软件、刷机与模块仓库、文档、云服务商与大模型平台，全部给官网', '')}
<body>
${topbar('')}
${mcBand('')}
<main>
  <section class="hero"><div class="wrap hero-in">
    <span class="eyebrow"><span class="dot"></span>全部给官网 · 不提供任何破解</span>
    <h1 class="title">装机、刷机都用得上的<span class="grad">工具清单</span></h1>
    <p class="lede">电脑软件、安卓与刷机、Xposed / Magisk 模块仓库、文件管理、代码运行、模拟定位、文档仓库、云服务商与大模型平台 —— 我自己在用的那一套。链接一律指向官网或官方仓库，不提供任何破解版。</p>
  </div></section>

  <div class="wrap">
    <div class="sw-bar">
      <div class="sw-chips">${chips}</div>
      <input class="sw-search" id="swSearch" type="search" placeholder="搜名字或用途，例如 抓包 / 解压 / Python" autocomplete="off">
    </div>
    <p class="sw-count" id="swCount"></p>
    <div id="swList">${groups}</div>
    <section class="section" style="margin-top:36px">
      <h2>关于这些链接</h2>
      <p class="sub">为什么全是官网</p>
      <div class="panel"><p style="margin:0;color:var(--muted)">第三方下载站常把安装包重新打包、塞推广甚至捆绑别的程序。这里只给官网或官方仓库，页面上不提供任何修改版、绿色版、破解版；能用免费版 / 开源版的都优先写了免费的那条。</p></div>
    </section>
    ${stmtBand('')}
${qqBand('')}
  </div>
</main>
${footer('')}
<script>
(function(){
  var q = document.getElementById('swSearch');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.sw-chip'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.sw-group'));
  var count = document.getElementById('swCount');
  var cat = '全部';
  function apply(){
    var k = (q.value || '').trim().toLowerCase();
    var shown = 0;
    groups.forEach(function(g){
      var gOk = (cat === '全部' || g.getAttribute('data-cat') === cat);
      var any = false;
      Array.prototype.slice.call(g.querySelectorAll('.sw-card')).forEach(function(c){
        var ok = gOk && (!k || (c.getAttribute('data-key') || '').indexOf(k) >= 0);
        c.style.display = ok ? '' : 'none';
        if (ok) { any = true; shown++; }
      });
      g.style.display = any ? '' : 'none';
    });
    count.textContent = shown ? ('共 ' + shown + ' 个工具' + (k ? ' · 关键字「' + q.value.trim() + '」' : '')) : '没有匹配的工具，换个词试试';
  }
  chips.forEach(function(c){
    c.addEventListener('click', function(){
      chips.forEach(function(x){ x.classList.remove('on'); });
      c.classList.add('on'); cat = c.getAttribute('data-cat'); apply();
    });
  });
  q.addEventListener('input', apply);
  apply();
})();
</script>
</body></html>`;
}

/* ---------- 网站推荐页 ---------- */
function buildSites() {
  const cats = (SITE_META.sites || []);
  const total = cats.reduce((n, c) => n + c.items.length, 0);
  const chips = ['全部'].concat(cats.map(c => c.cat)).map((c, i) =>
    `<button class="sw-chip${i === 0 ? ' on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  const groups = cats.map(c => `
    <section class="sw-group" data-cat="${esc(c.cat)}">
      <h2 class="sw-cat">${esc(c.cat)}</h2>
      <div class="sw-grid">
        ${c.items.map(it => `
        <a class="sw-card" href="${esc(it.url)}" target="_blank" rel="noopener" data-key="${esc((it.name + ' ' + it.desc + ' ' + (it.tag || '')).toLowerCase())}">
          <div class="sw-top"><span class="sw-name">${esc(it.name)}</span>${it.tag ? `<span class="sw-tag">${esc(it.tag)}</span>` : ''}</div>
          <p class="sw-desc">${esc(it.desc)}</p>
          <div class="sw-host">${esc(hostOf(it.url))} ↗</div>
        </a>`).join('')}
      </div>
    </section>`).join('');

  return `${head(`网站推荐 · ${SITE_META.owner}`, '常用网站清单：校园与教务、学习文档、在线工具、网络测试、设计素材、协议逆向、AI 与社区', '')}
<body>
${topbar('')}
${mcBand('')}
<main>
  <section class="hero"><div class="wrap hero-in">
    <span class="eyebrow"><span class="dot"></span>${total} 个站点 · 全部官方入口</span>
    <h1 class="title">常用网站<span class="grad">都在这一页</span></h1>
    <p class="lede">查文档、调接口、压图、测网络、找图标、抓协议、问模型、逛社区 —— 我浏览器书签栏里真正会点开的那一批，按用途分好类，直接搜。</p>
  </div></section>

  <div class="wrap">
    <div class="sw-bar">
      <div class="sw-chips">${chips}</div>
      <input class="sw-search" id="siteSearch" type="search" placeholder="搜名字或用途，例如 正则 / 测速 / 抓包" autocomplete="off">
    </div>
    <p class="sw-count" id="siteCount"></p>
    <div id="siteList">${groups}</div>
    ${stmtBand('')}
${qqBand('')}
  </div>
</main>
${footer('')}
<script>
(function(){
  var q = document.getElementById('siteSearch');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.sw-chip'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.sw-group'));
  var count = document.getElementById('siteCount');
  var cat = '全部';
  function apply(){
    var k = (q.value || '').trim().toLowerCase();
    var shown = 0;
    groups.forEach(function(g){
      var gOk = (cat === '全部' || g.getAttribute('data-cat') === cat);
      var any = false;
      Array.prototype.slice.call(g.querySelectorAll('.sw-card')).forEach(function(c){
        var ok = gOk && (!k || (c.getAttribute('data-key') || '').indexOf(k) >= 0);
        c.style.display = ok ? '' : 'none';
        if (ok) { any = true; shown++; }
      });
      g.style.display = any ? '' : 'none';
    });
    count.textContent = shown ? ('共 ' + shown + ' 个站点' + (k ? ' · 关键字「' + q.value.trim() + '」' : '')) : '没有匹配的站点，换个词试试';
  }
  chips.forEach(function(c){ c.addEventListener('click', function(){ chips.forEach(function(x){ x.classList.remove('on'); }); c.classList.add('on'); cat = c.getAttribute('data-cat'); apply(); }); });
  q.addEventListener('input', apply);
  apply();
})();
</script>
</body></html>`;
}

const ROOT_DIR = path.resolve(SITE, '..');
const SRC_DIR = {
  english: 'projects/02-english',
  steamhelper: 'projects/03-SteamHelper',
  'haut-assistant': 'projects/04-haut-assistant',
  'windows-cleaner': 'projects/05-WindowsCleaner',
  'huyou-deepseek': 'projects/06-huyou-deepseek',
  unipus: 'projects/07-unipus-helper',
  itest: 'tools/05-itest',
  xuetangx: 'tools/04-xuetangx',
  'cx-listening': 'tools/06-cx-listening-helper',
  'haut-protocol': '',   // 协议文档在仓库根 docs\ 下（工作区根 docs\协议文档\ 是同一份来源）
  'mc-modpack': 'tools/08-mc-builder'
};

function maskSensitive(t) {
  return String(t == null ? '' : t)
    /* 手机号 */
    .replace(/(?<!\d)(1[3-9]\d)\d{4}(\d{4})(?!\d)/g, '$1****$2')
    /* 身份证 */
    .replace(/(?<!\d)(\d{6})(\d{8})(\d{3}[\dXx])(?!\d)/g, '$1********$3')
    /* 学号 / 工号（8-14 位纯数字，前面必须带字段名，避免误伤普通数字） */
    .replace(/((?:学号|工号|考号|stu_?id|student_?id|studentno|user_?no|sid_?no)\s*[=:：]?\s*["']?)(\d{4})\d{2,8}(\d{2})(?!\d)/gi, '$1$2******$3')
    /* Cookie / sauth / 各类 token：字段名后面的值整段打掉 */
    .replace(/((?:^|[\s"'{(&;?/])(?:cookie|set-cookie|sauth_?token|sauth|access_?token|refresh_?token|token|sid|_sid|passwd|password|pwd|secret|session|sessionid|jwt|auth)\s*[=:：]\s*["']?)([^\s"',;]{8,})/gi, '$1***')
    /* Cookie: a=...; b=... 这种整行请求头 */
    .replace(/((?:^|\n)\s*Cookie\s*:\s*)([^\n]+)/gi, '$1***')
    /* 邮箱 */
    .replace(/([A-Za-z0-9._%+-]{1,3})[A-Za-z0-9._%+-]*@([A-Za-z0-9-]+\.[A-Za-z0-9.-]+)/g, '$1***@$2')
    /* JWT */
    .replace(/eyJ[A-Za-z0-9_-]{6,}(?:\.[A-Za-z0-9_-]{4,}){0,2}/g, 'eyJ***.***.***')
    /* 经纬度：字段名保留，数字打掉 */
    .replace(/((?:^|[\s"'{,(;&?/])(?:lat|lng|lon|latitude|longitude|经度|纬度|坐标)\s*\"?\s*[=:：]\s*)(-?\d{1,3}\.\d{2,})/gi, '$1***')
    /* 裸坐标对 113.123456,36.654321 */
    .replace(/(?<![\d.])(-?1[0-3]\d|-[1-9]\d?|-?[1-8]\d)\.\d{4,}\s*,\s*(-?[1-8]\d|-[1-9]\d?)\.\d{4,}(?![\d])/g, '***.***, ***.***')
    /* 地址：只有明确像地址时才打（含省市路号等字），避免误伤正文 */
    .replace(/((?:住址|地址|收货地址|家庭地址|联系地址)\s*[：:]\s*)([^\n]{4,80})/g, (m, p, v) => /[省市区县镇乡村路街巷号弄栋楼室座]/.test(v) ? p + '***' : m);
}

function mdToHtml(src) {
  src = maskSensitive(src);
  const inline = t => esc(t)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img alt="$1" src="$2" loading="lazy">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const lines = String(src).replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0, inCode = false, codeBuf = [], listType = null, listBuf = [], tableBuf = [];
  const flushList = () => {
    if (!listType) return;
    out.push('<' + listType + '>' + listBuf.map(x => '<li>' + inline(x) + '</li>').join('') + '</' + listType + '>');
    listBuf = []; listType = null;
  };
  const flushTable = () => {
    if (!tableBuf.length) return;
    const rows = tableBuf; tableBuf = [];
    const cells = r => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    const head = cells(rows[0]);
    const body = rows.slice(2);
    out.push('<div class="md-table"><table><thead><tr>' + head.map(h => '<th>' + inline(h) + '</th>').join('') +
      '</tr></thead><tbody>' + body.map(r => '<tr>' + cells(r).map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>');
  };
  for (; i < lines.length; i++) {
    const L = lines[i], t = L.trim();
    if (/^```/.test(t)) {
      if (inCode) { out.push('<pre><code>' + esc(codeBuf.join('\n')) + '</code></pre>'); codeBuf = []; inCode = false; }
      else { flushList(); flushTable(); inCode = true; }
      continue;
    }
    if (inCode) { codeBuf.push(L); continue; }
    if (!t) { flushList(); flushTable(); continue; }
    const h = t.match(/^(#{1,5})\s+(.*)$/);
    if (h) { flushList(); flushTable(); const n = h[1].length; out.push('<h' + n + '>' + inline(h[2]) + '</h' + n + '>'); continue; }
    if (/^(\*\*\*|---|___)$/.test(t)) { flushList(); flushTable(); out.push('<hr>'); continue; }
    if (/^>/.test(t)) { flushList(); flushTable(); out.push('<blockquote>' + inline(t.replace(/^>\s?/, '')) + '</blockquote>'); continue; }
    if (/^\|/.test(t)) { flushList(); tableBuf.push(t); continue; }
    const ul = t.match(/^[-*+]\s+(.*)$/), ol = t.match(/^(\d+)[.)]\s+(.*)$/);
    if (ul || ol) {
      flushTable();
      const want = ul ? 'ul' : 'ol';
      if (listType && listType !== want) flushList();
      listType = want; listBuf.push(ul ? ul[1] : ol[2]);
      continue;
    }
    flushList(); flushTable(); out.push('<p>' + inline(t) + '</p>');
  }
  if (inCode && codeBuf.length) out.push('<pre><code>' + esc(codeBuf.join('\n')) + '</code></pre>');
  flushList(); flushTable();
  return out.join('\n');
}

function docPage(p, d, idx, total) {
  const src = path.join(ROOT_DIR, SRC_DIR[p.slug] || '', d.path);
  let body = '';
  try { body = mdToHtml(fs.readFileSync(src, 'utf8')); }
  catch (e) { body = '<p class="md-miss">这份文档读不到：' + esc(e.message) + '</p>'; }
  const ghLink = `${SITE_META.github}/${p.repo}/blob/main/${encodeURI(d.path)}`;
  return `${head(`${d.name} · ${p.name}`, d.name, '../')}
<body class="doc-body">
${topbar('../')}
${mcBand('../')}
<main class="wrap doc-wrap">
  <a class="back" href="${p.slug}.html#docs">← 返回 ${esc(p.name)}</a>
  <div class="doc-bar">
    <span class="pill">${idx + 1} / ${total}</span>
    <a class="btn btn-ghost btn-sm" href="${esc(ghLink)}" target="_blank" rel="noopener">在 GitHub 上看 ↗</a>
    <a class="btn btn-ghost btn-sm" href="${esc(ghLink.replace('/blob/', '/raw/'))}" target="_blank" rel="noopener">下载 .md</a>
  </div>
  <article class="md-body">${body}</article>
  <div class="doc-bar doc-nav">
    ${idx > 0 ? `<a href="doc-${p.slug}-${idx - 1}.html">← 上一篇</a>` : '<span></span>'}
    ${idx < total - 1 ? `<a href="doc-${p.slug}-${idx + 1}.html">下一篇 →</a>` : '<span></span>'}
  </div>
${stmtBand('../')}
</main>
${qqBand('../')}
${footer('../')}
</body></html>`;
}

/* ---------- 下载（Release + 多加速节点） ---------- */
const OWNER = (SITE_META.github || '').split('/').filter(Boolean).pop() || 'owner';

function dlUrl(p) {
  const d = p.download;
  if (!d) return '';
  if (d.href) return d.href;
  if (!p.repo) return '';
  const tag = d.tag || 'latest';
  const asset = d.name || (d.file || '').split('/').pop();
  if (!asset) return '';
  const tail = tag === 'latest' ? 'latest/download' : 'download/' + tag;
  return `https://github.com/${OWNER}/${p.repo}/releases/${tail}/${encodeURI(asset)}`;
}

function downloadPanel(p) {
  const d = p.download;
  const base = dlUrl(p);
  if (!base) return '';
  const mirrors = SITE_META.mirrors || [];
  const first = (mirrors.length && mirrors[0].prefix ? mirrors[0].prefix : '') + base;
  const nodes = mirrors.map((m, i) =>
    `<button type="button" class="dl-node${i === 0 ? ' is-on' : ''}" data-prefix="${esc(m.prefix || '')}"><b>${esc(m.name)}</b><span>${esc(m.note || '')}</span></button>`
  ).join('');
  const qr = p.qr ? `<img class="dl-qr" src="../${esc(p.qr)}" alt="扫码下载 ${esc(p.name)}" loading="lazy">` : '';
  const sha = d.sha256 ? `<details class="dl-sha"><summary>校验 SHA256</summary><code>${esc(d.sha256)}</code></details>` : '';

  return `<section class="section" id="download">
    <h2>下载</h2>
    <p class="sub">${d.href ? '成品包放在仓库的 dist/ 目录里，下面几条线下载的是同一个文件' : '成品挂在 GitHub Release，不进 Git 历史；下面几条线是同一个文件的镜像'}</p>
    <div class="dl-box">
      <div class="dl-main">
        <div class="dl-lead">
          <strong>${esc(d.name || '安装包')}</strong>
          <span>${esc(d.size || '')}</span>
        </div>
        <div class="dl-meta">
          ${p.version ? `<span class="pill ver">${esc(p.version)}</span>` : ''}
          ${d.updated ? `<span class="dl-updated">更新于 ${esc(d.updated)}</span>` : ''}
        </div>
        ${d.note ? `<p class="dl-note">${esc(d.note)}</p>` : ''}
        <div class="dl-actions">
          <a id="dlGo" class="btn btn-primary" href="${esc(first)}" data-base="${esc(base)}" rel="noopener">下载当前线路</a>
          <button type="button" class="btn btn-ghost" id="dlCopy">复制链接</button>
          <button type="button" class="btn btn-ghost" id="dlTest">⚡ 测速</button>
        </div>
        <p class="dl-hint" id="dlHint">默认走 gh-proxy.com（服务器直出，不经 GitHub）；点过的线路会记住，下次直接用它。</p>
        ${sha}
        <ul class="dl-foot">
          <li>线路只换前缀，文件名和内容保持一致，选下载最快的那个就行。</li>
          <li>「复制链接」复制的是当前线路的完整地址，可以粘到别的设备下。</li>
          <li>打不开 GitHub 时选 <b>gh-proxy.com</b> 或 <b>gh-proxy.org</b>（这两条是服务器直出，不跳回 GitHub）；带 CDN 的两条会 302 回 GitHub，能用直连时才快。</li>
        </ul>
      </div>
      <div class="dl-side">
        ${qr}
        <div class="dl-nodes">${nodes}</div>
      </div>
    </div>
  </section>`;
}

function changelogPanel(p) {
  const list = (p.changelog || []).filter(x => x && (x.version || x.date));
  if (!list.length) return '';
  const rows = list.map(x => `<li class="log-row">
        <div class="log-head">
          <span class="log-ver">${esc(x.version || '')}</span>
          ${x.date ? `<span class="log-date">${esc(x.date)}</span>` : ''}
        </div>
        <ul class="log-items">${(x.items || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      </li>`).join('');
  return `<section class="section" id="changes">
    <h2>更新日志</h2>
    <p class="sub">每一版改了什么，都是真跑过才写上来</p>
    <ul class="log">${rows}</ul>
  </section>

`;
}

const DL_JS = `<script>
(function(){
  var go = document.getElementById('dlGo');
  if (!go) return;
  var base = go.getAttribute('data-base') || '';
  var nodes = [].slice.call(document.querySelectorAll('.dl-node'));
  var hint = document.getElementById('dlHint');
  var KEY = 'yg-dl-mirror';
  function apply(prefix, name){
    go.href = (prefix || '') + base;
    nodes.forEach(function(n){ n.classList.toggle('is-on', (n.getAttribute('data-prefix') || '') === prefix); });
    if (hint && name) hint.textContent = '当前线路：' + name + '。换线路不会改变文件，只是换入口。';
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved !== null) {
    var hit = nodes.filter(function(n){ return (n.getAttribute('data-prefix') || '') === saved; })[0];
    if (hit) apply(saved, hit.querySelector('b').textContent);
  }
  nodes.forEach(function(n){
    n.addEventListener('click', function(){
      var p = n.getAttribute('data-prefix') || '';
      apply(p, n.querySelector('b').textContent);
      try { localStorage.setItem(KEY, p); } catch (e) {}
    });
  });
  var copy = document.getElementById('dlCopy');
  if (copy) copy.addEventListener('click', function(){
    var url = go.href;
    var done = function(){ var t = copy.textContent; copy.textContent = '已复制'; setTimeout(function(){ copy.textContent = t; }, 1400); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function(){ window.prompt('复制这个链接：', url); });
    else window.prompt('复制这个链接：', url);
  });
  var test = document.getElementById('dlTest');
  if (test) test.addEventListener('click', function(){
    test.disabled = true; test.textContent = '测速中…';
    var left = nodes.length, best = null, bestMs = Infinity;
    function allDone(){
      test.disabled = false; test.textContent = '⚡ 测速';
      if (best) { best.click(); if (hint) hint.textContent = '已切到最快的 ' + best.querySelector('b').textContent + '（首字节 ≈' + bestMs + 'ms）。'; }
      else if (hint) hint.textContent = '这几条都没响应：把链接复制到浏览器手动试，或换个网络再测。';
    }
    nodes.forEach(function(n){
      var prefix = n.getAttribute('data-prefix') || '';
      var url = prefix + base;
      var tag = n.querySelector('i');
      if (!tag) { tag = document.createElement('i'); n.appendChild(tag); }
      tag.textContent = '测试中'; tag.className = '';
      var t0 = performance.now(), settled = false;
      var ctl = new AbortController();
      function settle(ok, why){
        if (settled) return; settled = true; clearTimeout(timer);
        var ms = Math.round(performance.now() - t0);
        if (ok) {
          tag.textContent = '≈' + ms + 'ms'; tag.className = 'ok';
          if (ms < bestMs) { bestMs = ms; best = n; }
        } else { tag.textContent = why || '无响应'; tag.className = 'bad'; }
        if (--left === 0) allDone();
      }
      var timer = setTimeout(function(){ try { ctl.abort(); } catch (e) {} settle(false, '超时'); }, 8000);
      fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctl.signal })
        .then(function(){ settle(true); try { ctl.abort(); } catch (e) {} })
        .catch(function(){ settle(false, '无响应'); });
    });
  });
  if (/MicroMessenger|QQ\\//i.test(navigator.userAgent)) {
    var t = document.querySelector('.dl-hint');
    if (t) t.textContent = '你在微信 / QQ 里打开的：这两个内置浏览器会拦 .apk 下载，点右上角「···」→ 在浏览器中打开，或先复制链接。';
  }
})();
</script>`;

function buildDetail(p, idx) {
  const cover = p.shots && p.shots.length ? p.shots[0] : null;

  const featList = (p.featuresAll && p.featuresAll.length) ? p.featuresAll : (p.features || []);
  const groups = [];
  featList.forEach(f => {
    const g = f.group || '主要功能';
    let hit = groups.filter(x => x.name === g)[0];
    if (!hit) { hit = { name: g, items: [] }; groups.push(hit); }
    hit.items.push(f);
  });
  const feats = groups.map(g => `
    <div class="feat-group">
      <h3 class="feat-group-h">${esc(g.name)}<span>${g.items.length}</span></h3>
      <div class="feature-grid">
        ${g.items.map(f => `<div class="feature"><h4>${esc(f.title)}</h4><p>${esc(maskSensitive(f.desc))}</p></div>`).join('\n        ')}
      </div>
    </div>`).join('\n  ');

  const shots = (p.shots || []).map((s, i) =>
    `<div class="shot"><img src="../${s}" alt="${esc(p.name)} 界面截图 ${i + 1}" loading="lazy"></div>`).join('\n      ');

  const refs = (p.refs || []).length
    ? `<div class="panel"><h3>参考的开源项目</h3>${p.sourceNote ? `<p class="refs-note">${esc(p.sourceNote)}</p>` : ''}<ul>${p.refs.map(r =>
        `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>${r.note ? ' — ' + esc(r.note) : ''}</li>`).join('')}</ul></div>`
    : `<div class="panel"><h3>参考的开源项目</h3><p class="refs-note">${esc(p.sourceNote || '本项目为原创实现，未直接复用他人代码。')}</p></div>`;

  const resources = (p.resources || []).length
    ? `<div class="panel"><h3>引用的资源与服务</h3><ul>${p.resources.map(r =>
        `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>` : esc(r.name)}</li>`).join('')}</ul></div>`
    : `<div class="panel"><h3>引用的资源与服务</h3><ul><li>仅使用语言标准库与系统 API。</li></ul></div>`;

  const docs = (p.docs || []).length
    ? `<div class="panel" style="grid-column:1/-1" id="docs"><h3>包含的协议与文档 <span class="dim-note">共 ${p.docs.length} 篇，可直接在线阅读</span></h3>
      <div class="doc-list">${p.docs.map((d, i) => {
        const local = d.path ? `doc-${p.slug}-${i}.html` : '';
        const gh = d.path ? `${SITE_META.github}/${p.repo}/blob/main/${encodeURI(d.path)}` : '';
        return `<div class="doc-row">
          <a class="doc-name" ${local ? `href="${local}"` : ''}>${esc(maskSensitive(d.name))}</a>
          <span class="doc-ops">${local ? `<a href="${local}">阅读</a>` : ''}${gh ? `<a href="${esc(gh)}" target="_blank" rel="noopener">GitHub</a>` : ''}${gh ? `<a href="${esc(gh.replace('/blob/', '/raw/'))}" target="_blank" rel="noopener">下载</a>` : ''}</span>
        </div>`;
      }).join('')}</div></div>`
    : '';

  const ghBtn = p.repo
    ? `<a class="btn btn-primary" href="${esc(SITE_META.github)}/${esc(p.repo)}" target="_blank" rel="noopener">查看 GitHub 仓库 ↗</a>
       <a class="btn btn-ghost" href="https://github.com/${OWNER}/${esc(p.repo)}/archive/refs/heads/main.zip" target="_blank" rel="noopener">下载源码 zip</a>`
    : `<span class="btn btn-ghost" style="cursor:default">仓库整理中</span>`;
  const homeBtn = p.homepage
    ? `<a class="btn btn-ghost" href="${esc(p.homepage)}" target="_blank" rel="noopener">在线用一下 ↗</a>`
    : '';

  return `${head(`${p.name} · ${SITE_META.owner}`, p.summary, "../")}
<body>
${topbar('../')}
${mcBand('../')}
<main class="wrap">
  <section class="detail-hero">
    <a class="back" href="../index.html">← 返回全部项目</a>
    <div class="dh-grid">
      <div>
        <h1>${esc(p.name)}</h1>
        <p class="lede">${esc(p.tagline)}</p>
        <div class="meta-list">
          <span class="pill brand">${CAT_LABEL[p.category] || p.category}</span>
          ${p.version ? `<span class="pill ver">${esc(p.version)}</span>` : ''}
          ${(p.platform || []).map(x => `<span class="pill">${esc(x)}</span>`).join('')}
          ${(p.stack || []).map(x => `<span class="pill">${esc(x)}</span>`).join('')}
        </div>
        <div class="cta-row">
          ${ghBtn}
          ${homeBtn}
          <a class="btn btn-ghost" href="#shots">看界面截图</a>
        </div>
      </div>
      ${cover ? `<div class="cover-frame"><img src="../${cover}" alt="${esc(p.name)} 封面"></div>` : ''}
    </div>
  </section>
${p.download ? downloadPanel(p) + '\n\n' : '\n'}${changelogPanel(p)}  <section class="section">
    <h2>项目简介</h2>
    <p class="sub">这个项目解决什么问题、怎么做的</p>
    <div class="panel"><p style="margin:0;color:var(--muted)">${esc(maskSensitive(p.summary))}</p>
      ${p.status ? `<p style="margin:14px 0 0;color:var(--dim);font-size:13.5px">当前状态：${esc(maskSensitive(p.status))}</p>` : ''}
    </div>
  </section>

  <section class="section">
    <h2>完整功能</h2>
    <p class="sub">共 ${featList.length} 项，按模块分组，逐条对应源码里的实现</p>
    ${feats || '<div class="empty"><b>功能清单整理中</b>先看仓库 README</div>'}
  </section>

  <section class="section" id="shots">
    <h2>界面截图</h2>
    <p class="sub">点任意一张放大查看</p>
    <div class="shots">
      ${shots || '<div class="empty" style="grid-column:1/-1"><b>该项目是命令行 / 协议类工具</b>没有图形界面可截，功能与用法见上方说明与仓库 README</div>'}
    </div>
  </section>

  <section class="section">
    <h2>技术细节</h2>
    <p class="sub">技术栈、参考项目与引用资源</p>
    <div class="two-col">
      <div class="panel" style="grid-column:1/-1"><h3>技术栈</h3><div class="tag-row">${(p.stack || []).map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>
        ${p.tech && p.tech.arch ? `<p class="tech-arch">${esc(maskSensitive(p.tech.arch))}</p>` : (p.vibe ? `<p class="tech-arch">${esc(p.vibe)}</p>` : '')}
        ${p.tech && (p.tech.notes || []).length ? `<ul class="tech-notes">${p.tech.notes.map(n => `<li>${esc(maskSensitive(n))}</li>`).join('')}</ul>` : ''}
      </div>
      ${refs}
      ${resources}
      ${docs}
    </div>
  </section>

  <div class="wrap" style="padding:0">
  <nav class="sibling-nav">
    ${idx > 0
      ? `<a class="sib" href="${PROJECTS[idx - 1].slug}.html"><span>← 上一个项目</span><b>${esc(PROJECTS[idx - 1].name)}</b></a>`
      : `<a class="sib ghost" href="../index.html"><span>← 回到</span><b>全部项目</b></a>`}
    ${idx < PROJECTS.length - 1
      ? `<a class="sib next" href="${PROJECTS[idx + 1].slug}.html"><span>下一个项目 →</span><b>${esc(PROJECTS[idx + 1].name)}</b></a>`
      : `<a class="sib next ghost" href="../index.html"><span>已经最后一个 →</span><b>看看全部</b></a>`}
  </nav>

  ${stmtBand('../')}
  ${qqBand('../').replace('id="qq"', 'id="qq"')}
  </div>
</main>
${footer('../')}
${lightboxJs()}
${p.download ? DL_JS + '\n' : ''}</body></html>`;
}

/* ---------- 二维码（构建时生成一次，产物离线可用） ---------- */
async function fetchQrs() {
  const dir = path.join(SITE, 'assets', 'qr');
  fs.mkdirSync(dir, { recursive: true });
  let ok = 0, fail = 0;
  for (const p of PROJECTS) {
    const url = dlUrl(p);
    if (!url) { p.qr = null; continue; }
    const file = path.join(dir, p.slug + '.png');
    const rel = `assets/qr/${p.slug}.png`;
    if (fs.existsSync(file) && fs.statSync(file).size > 200) { p.qr = rel; ok++; continue; }
    try {
      const r = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=8&format=png&data=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(9000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
      p.qr = rel; ok++;
    } catch (e) { p.qr = null; fail++; console.warn('  二维码跳过', p.slug, e.message); }
  }
  console.log(`二维码：生成 ${ok} 张，跳过 ${fail} 张`);
}

/* ---------- 执行 ---------- */
(async () => {
  copyShots();
  await fetchQrs();

  const outDir = path.join(SITE, 'p');
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(path.join(SITE, 'index.html'), buildIndex(), 'utf8');
  fs.writeFileSync(path.join(SITE, 'recommend.html'), buildRecommend(), 'utf8');
  fs.writeFileSync(path.join(SITE, 'software.html'), buildSoftware(), 'utf8');
  fs.writeFileSync(path.join(SITE, 'sites.html'), buildSites(), 'utf8');
  PROJECTS.forEach((p, i) => {
    fs.writeFileSync(path.join(outDir, `${p.slug}.html`), buildDetail(p, i), 'utf8');
  });
  let docN = 0;
  for (const p of PROJECTS) {
    (p.docs || []).forEach((d, i) => {
      if (!d.path) return;
      fs.writeFileSync(path.join(outDir, `doc-${p.slug}-${i}.html`), docPage(p, d, i, p.docs.length), 'utf8');
      docN++;
    });
  }
  console.log(`已生成：index.html + ${PROJECTS.length} 个详情页 + ${docN} 篇文档预览`);
})();
