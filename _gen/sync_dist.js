/**
 * sync_dist.js —— GitHub dist/ 换了包，个人页的数字跟着换。
 *
 * 对 _work/site_meta/*.json 里带 download 的项目：
 *   1. 找源文件：download.source 指定的路径（相对工作区根）；
 *      没写就在 _work/github-stage/<repo>/dist 里找 download.name 同名的包，
 *      再不行挑最大的 .zip/.exe/.apk/.msi/.7z。
 *   2. 算字节数、MB、SHA256、最后修改日期。
 *   3. 回写 meta：name / size / bytes / sha256 / updated / tag（若 zip 名里带版本号）。
 *   4. 打印一张对账表，只有真变了才写文件（不碰 mtime，省得 git 里全是空 diff）。
 *
 * 用法：node site\_gen\sync_dist.js   （sync.bat 的 [0/5] 步）
 *      node site\_gen\sync_dist.js --check   只报差异，不写
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = 'D:/DeepSeek Works';
const META = path.join(ROOT, '_work/site_meta');
const STAGE = path.join(ROOT, '_work/github-stage');
const CHECK_ONLY = process.argv.includes('--check');
const PICK_EXT = ['.zip', '.exe', '.msi', '.apk', '.7z', '.tar.gz'];

function mb(bytes) {
  const n = bytes / 1048576;
  return (n >= 100 ? Math.round(n) : n >= 10 ? n.toFixed(1) : n.toFixed(1)) + ' MB';
}

function sha256(file) {
  const h = crypto.createHash('sha256');
  const buf = fs.readFileSync(file);
  h.update(buf);
  return h.digest('hex');
}

function findSource(slug, meta) {
  const d = meta.download || {};
  if (d.source) {
    const p = path.resolve(ROOT, d.source);
    if (fs.existsSync(p)) return p;
    return null;
  }
  const repo = meta.repo || slug;
  const dist = path.join(STAGE, repo, 'dist');
  if (!fs.existsSync(dist)) return null;
  const files = fs.readdirSync(dist)
    .map(f => path.join(dist, f))
    .filter(f => fs.statSync(f).isFile() && PICK_EXT.some(e => f.toLowerCase().endsWith(e)));
  if (!files.length) return null;
  if (d.name) {
    const exact = files.find(f => path.basename(f) === d.name);
    if (exact) return exact;
  }
  files.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size);
  return files[0];
}

function versionFromName(name) {
  const m = /[vV]?(\d+\.\d+\.\d+)/.exec(name);
  return m ? 'v' + m[1] : null;
}

/** 这批 dist 大多是拷进 stage 仓库的，mtime 会是「拷贝那天」。
 *  「更新于」要的是这个文件在仓库里最后一次真的变化 —— 优先问 git，
 *  拿不到（不是仓库 / git 跑了 / 文件还没提交）才退回 mtime。 */
const { execFileSync } = require('child_process');
function gitDate(file) {
  const mtime = new Date(fs.statSync(file).mtime).toISOString().slice(0, 10);
  let dir = path.dirname(file);
  for (let i = 0; i < 6; i++) {
    if (!fs.existsSync(path.join(dir, '.git'))) {
      const up = path.dirname(dir);
      if (up === dir) break;
      dir = up;
      continue;
    }
    const rel = path.relative(dir, file).split(path.sep).join('/');
    const run = (args) => execFileSync('git', ['-C', dir].concat(args), {
      encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    let committed = '';
    let dirty = false;
    try {
      committed = run(['log', '-1', '--format=%cs', '--', rel]);
      dirty = run(['status', '--porcelain', '--', rel]) !== '';
    } catch (e) { return mtime; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(committed)) return mtime;   // 还没提交过
    // 有未提交改动时文件比提交新，按 mtime 说
    return dirty && mtime > committed ? mtime : committed;
  }
  return mtime;
}

const rows = [];
let changed = 0;

for (const file of fs.readdirSync(META)) {
  if (!file.endsWith('.json')) continue;
  if (/\.(full|docs)\.json$/.test(file)) continue;
  const slug = file.replace(/\.json$/, '');
  let meta;
  try {
    meta = JSON.parse(fs.readFileSync(path.join(META, file), 'utf8'));
  } catch (e) {
    rows.push({ slug, state: 'JSON 坏了: ' + e.message });
    continue;
  }
  if (!meta.download) continue;

  const src = findSource(slug, meta);
  if (!src) {
    rows.push({ slug, state: '没有可对账的包（跳过）', name: meta.download.name || '' });
    continue;
  }

  const st = fs.statSync(src);
  const name = path.basename(src);
  const bytes = st.size;
  const sum = sha256(src);
  const updated = gitDate(src);
  const size = bytes.toLocaleString('en-US') + ' 字节 / ' + mb(bytes);

  const d = meta.download;
  const patch = {};
  if (d.name !== name) patch.name = name;
  if (d.size !== size) patch.size = size;
  if (d.bytes !== bytes) patch.bytes = bytes;
  if ((d.sha256 || '').toLowerCase() !== sum) patch.sha256 = sum;
  if (d.updated !== updated) patch.updated = updated;
  const ver = versionFromName(name);
  if (ver && !d.tagFixed && d.tag !== ver) patch.tag = ver;

  // dist 直链：仓库里的 dist/ 换了文件名也要跟着换
  if (d.href && /\/raw\/[^/]+\/dist\//.test(d.href)) {
    const href = d.href.replace(/(\/raw\/[^/]+\/dist\/)[^?]+$/, '$1' + encodeURIComponent(name));
    if (href !== d.href) patch.href = href;
  }

  const keys = Object.keys(patch);
  if (!keys.length) {
    rows.push({ slug, state: 'ok', name, size, updated, bytes });
    continue;
  }
  if (CHECK_ONLY) {
    rows.push({ slug, state: 'DIFF', name, diff: keys.join(','), size, updated });
    continue;
  }
  Object.assign(meta.download, patch);
  fs.writeFileSync(path.join(META, file), JSON.stringify(meta, null, 2) + '\n', 'utf8');
  changed++;
  rows.push({ slug, state: '更新 ' + keys.join(','), name, size, updated, bytes });
}

for (const r of rows) {
  const head = r.slug.padEnd(16);
  if (r.state === 'ok') console.log(`  ok   ${head} ${r.name}  ${r.size}  更新于 ${r.updated}`);
  else if (r.state.startsWith('DIFF')) console.log(`  DIFF ${head} ${r.diff}  ${r.size}  更新于 ${r.updated}`);
  else console.log(`  ${r.state.padEnd(4)} ${head} ${r.name || ''} ${r.size || ''}`);
}
console.log(`\n对账完成：${rows.length} 个项目，改写 ${changed} 份 meta${CHECK_ONLY ? '（--check，未写盘）' : ''}`);
