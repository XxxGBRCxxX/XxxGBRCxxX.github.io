const fs = require('fs');
const path = require('path');
const META = 'D:/DeepSeek Works/_work/site_meta/';
const OUT = 'D:/DeepSeek Works/site/_gen/projects.json';

// 展示顺序 = 用户的 1~11 项
const ORDER = ['english', 'steamhelper', 'haut-assistant', 'haut-ai-bridge', 'windows-cleaner', 'huyou-deepseek',
  'unipus', 'itest', 'xuetangx', 'cx-listening', 'cxz-exporter', 'haut-protocol', 'mc-modpack', 'qqbot', 'tiku'];

// 覆盖/补充：仓库名、封面、标签、手工截图
const MONO = {
  'itest-helper': 'iT',
  'haut-protocol': 'HAUT',
  'mc-modpack': 'XP'
};

const OVERRIDE = {
  'english': { repo: 'english-aggregator', tags: ['英语', '词典', '记忆'], homepage: 'http://www.littlegbrc.cn' },
  'steamhelper': { repo: 'steamhelper', version: 'v9.7.2', tags: ['Steam', '成就', '挂机'] },
  'haut-assistant': { repo: 'haut-assistant', version: 'v9.78.30', tags: ['校园', '教务', 'Android'] },
  'windows-cleaner': { repo: 'windows-cleaner', version: 'v0.9.9', tags: ['Windows', '清理', '溯源'] },
  'huyou-deepseek': { repo: 'huyou-deepseek', tags: ['AI', '运营', '自动化'] },
  'unipus': { repo: 'unipus-helper', version: 'v3.9.24', tags: ['U校园', '刷课', 'AI'] },
  'itest': { repo: 'itest-helper', version: 'v2.2.0', tags: ['iTEST', '自动答题'] },
  'xuetangx': { repo: 'xuetangx-helper', tags: ['学堂在线', '刷课'] },
  'cx-listening': {
    repo: 'cx-listening-helper', version: 'v1.7.3', tags: ['学习通', '听力', 'ASR'],
    srcShots: [
      '_work/shots-tmp/cx-home.png',
      '_work/shots-tmp/cx-asr.png',
      '_work/shots-tmp/cx-ai.png',
      '_work/shots-tmp/cx-hist.png',
      '_work/shots-tmp/cx-help.png',
      '_work/shots-tmp/cx-popup.png'
    ]
  },
  'cxz-exporter': {
    repo: 'chaoxing-exporter', version: 'v1.6.0', tags: ['学习通', '题目导出', '题库'],
    srcShots: [
      'tools/07-chaoxing-exporter/docs/screenshots/01-导出面板.png',
      'tools/07-chaoxing-exporter/docs/screenshots/02-弹窗.png'
    ]
  },
  'tiku': {
    repo: 'tiku', version: 'v1.0.0', tags: ['刷题', '题库', '离线'],
    srcShots: [
      'projects/11-tiku/docs/screenshots/01-bank.png',
      'projects/11-tiku/docs/screenshots/02-practice.png',
      'projects/11-tiku/docs/screenshots/03-result.png',
      'projects/11-tiku/docs/screenshots/04-stats.png',
      'projects/11-tiku/docs/screenshots/05-editor.png'
    ]
  },
  'haut-ai-bridge': {
    repo: 'haut-ai-bridge', version: 'v1.31.1', tags: ['AI', 'OpenAI 兼容', '反代', '校园'],
    srcShots: ['tools/haut-ai-bridge/docs/screenshots/01.png']
  },
  'haut-protocol': { repo: 'haut-protocol', tags: ['协议', '逆向', 'Python'] },
  'qqbot': { repo: 'astrbot-haut-qqbot', tags: ['QQ 机器人', 'AstrBot', 'Python'] },
  'mc-modpack': { repo: 'mc-modpack', version: 'v26.1.2', tags: ['Minecraft', '整合包', '汉化'] }
};

const projects = [];
for (const slug of ORDER) {
  const f = path.join(META, slug + '.json');
  if (!fs.existsSync(f)) { console.log('MISSING', slug); continue; }
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const o = OVERRIDE[slug] || {};
  const ff = path.join(META, slug + '.full.json');
  const full = fs.existsSync(ff) ? JSON.parse(fs.readFileSync(ff, 'utf8')) : null;
  const df = path.join(META, slug + '.docs.json');
  const docsJ = fs.existsSync(df) ? JSON.parse(fs.readFileSync(df, 'utf8')) : null;
  if (full) console.log('  FULL', slug, (full.featuresAll || []).length + ' 条功能');
  if (docsJ) console.log('  DOCS', slug, (docsJ.docs || []).length + ' 篇');
  const item = {
    slug: j.slug || slug,
    name: j.name,
    tagline: (full && full.tagline) || j.tagline,
    summary: (full && full.summary) || j.summary,
    category: j.category || 'tool',
    platform: j.platform || [],
    stack: (full && full.tech && full.tech.stack) ? full.tech.stack : (j.stack || []),
    features: (full && full.featuresAll && full.featuresAll.length) ? full.featuresAll : (j.features || []),
    featuresAll: (full && full.featuresAll) || [],
    tech: (full && full.tech) || null,
    highlights: j.highlights || [],
    sourceNote: (full && full.sourceNote) || j.sourceNote || '',
    refs: (full && full.refs && full.refs.length) ? full.refs : (j.refs || []),
    resources: ((full && full.resources && full.resources.length) ? full.resources : (j.resources || [])).map(r => typeof r === 'string' ? { name: r } : r),
    vibe: j.vibe || '',
    status: j.status || '',
    repo: o.repo || j.repo,
    version: o.version || '',
    mono: (o.mono || { itest:"iT", "haut-protocol":"HAUT", "mc-modpack":"XP" })[slug] || "",
    tags: o.tags || [],
    docs: (docsJ && docsJ.docs && docsJ.docs.length) ? docsJ.docs.map(d => ({ name: d.title || d.name, path: d.file || d.path, group: d.group || '' })) : (j.docs || []),
    homepage: j.homepage || (o.homepage || ''),
    download: j.download || null,
    changelog: j.changelog || null,
    srcShots: o.srcShots || j.shots || [],
    manualDetail: !!(j.manualDetail || o.manualDetail),
    isNew: !!(j.isNew || o.isNew)
  };
  projects.push(item);
}

const out = {
  site: {
    owner: 'XxxGBRCxxX',
    github: 'https://github.com/XxxGBRCxxX',
    qq: '1131347924',
    since: '2023',
    mirrors: [
      { id: 'ghproxy', name: 'gh-proxy.com', prefix: 'https://gh-proxy.com/', note: '中转直出 · 国内首选' },
      { id: 'ghproxyorg', name: 'gh-proxy.org', prefix: 'https://gh-proxy.org/', note: '中转直出 · 备用' },
      { id: 'cdn', name: 'cdn.gh-proxy.com', prefix: 'https://cdn.gh-proxy.com/', note: 'CDN · 会 302 回 GitHub' },
      { id: 'edgeone', name: 'edgeone.gh-proxy.com', prefix: 'https://edgeone.gh-proxy.com/', note: 'EdgeOne · 会 302' },
      { id: 'direct', name: 'github.com', prefix: '', note: 'GitHub 官方直连' }
    ],

    desc: '从校园里的 Android 助手、协议实现和 AI 反代，到桌面工具、浏览器扩展与 Minecraft 整合包：都是自己每天在用的小东西，源码、文档和踩过的坑一起开源放出来。',
    recommends: [
      { name: 'OCS 网课助手', kind: '自动化工具', url: 'https://docs.ocsjs.com/', by: 'ocsjs 团队', desc: '浏览器端的网课自动化框架，脚本市场 + 题库 + 自动答题一条龙。文档写得比很多商业产品还细，是本页结构参考之一。' },
      { name: 'UnipusAI-Helper', kind: '上游项目', url: 'https://github.com/YSJohnson/UnipusAI-Helper', by: 'YSJohnson', desc: 'U 校园（Unipus）自动学习工具的上游实现。我的「U 校园助手」在它的交互界面之上重写了一层纯 Python 算法。' },
      { name: 'Watt Toolkit', kind: '工具集', url: 'https://github.com/BeyondDimension/SteamTools', by: 'BeyondDimension', desc: 'Steam / GitHub 等站点的网络加速与本地工具集，跨平台、开源。做 Steam 相关工具绕不开它。' },
      { name: 'Tesseract.js', kind: '开源库', url: 'https://github.com/naptha/tesseract.js', by: 'naptha', desc: '纯前端的 OCR 引擎，WASM 编译，加载即用。网页里要认字又不想上服务端时最省事的方案。' },
      { name: 'whisper.cpp', kind: '推理引擎', url: 'https://github.com/ggml-org/whisper.cpp', by: 'ggml-org', desc: 'Whisper 的 C/C++ 移植，CPU 上也能跑得动。听力类工具本地转写的主流选择。' },
      { name: '云析桌面版 YunX-Desktop', kind: '下载工具', url: 'https://github.com/tidain/YunX-Desktop', by: 'tidain', desc: '把夸克 / UC / 迅雷 / 百度 / 115 等网盘分享链接和 B 站 / 抖音 / 小红书作品链接粘进去就能直接高速下载，另支持磁力与 BT；Kotlin + Compose 写的 Windows 桌面版，AGPL-3.0。' },
      { name: 'FFmpeg', kind: '命令行工具', url: 'https://ffmpeg.org/', by: 'FFmpeg 团队', desc: '音视频处理的事实标准。转码、抽音频、切片、合并，几乎所有本地工具都在它上面搭。' }
    ]
  },
  software: require('./software.json'),
  sites: require('./sites.json'),

  projects
};


// 各项目引用的开源仓库 / 官方站点，并入「项目推荐」
(function () {
  const HOSTS = /^(github\.com|gitlab\.com|nuget\.org|jsoup\.org|coil-kt\.github\.io|developer\.android\.com|dotnet\.microsoft\.com|nodejs\.org|steamcommunity\.com|store\.steampowered\.com|frida\.re|rclone\.org)$/i;
  const have = new Set(out.site.recommends.map(r => r.url));
  for (const p of out.projects) {
    for (const r of (p.refs || [])) {
      if (!r || !r.url) continue;
      let u; try { u = new URL(r.url); } catch (e) { continue; }
      if (!HOSTS.test(u.hostname.replace(/^www\./, ''))) continue;
      if (have.has(r.url)) continue;
      have.add(r.url);
      out.site.recommends.push({
        name: String(r.name || r.url).replace(/（[^）]*）/g, '').trim(),
        kind: '依赖 / 官方站点',
        url: r.url,
        by: r.by || '',
        desc: '「' + p.name + '」实现里实际用到的开源项目或官方站点。'
      });
    }
  }
})();

fs.writeFileSync(OUT, JSON.stringify(out, null, 2), 'utf8');
console.log('合并', projects.length, '个项目 →', OUT);
for (const p of projects) console.log(' ', p.slug, '|', p.name, '| feats', p.features.length, '| shots', p.srcShots.length, '| repo', p.repo);
