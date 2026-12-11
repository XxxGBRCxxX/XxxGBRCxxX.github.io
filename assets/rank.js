'use strict';
// 打分：标题/来源命中（BM25-lite 的 idf）+ 时间衰减 + 来源权重。
// 同一份公式给 Node（服务端）与浏览器（静态页）共用 —— 没有 module 时挂到 globalThis.Rank。
(function (root) {
  const DAY = 86400000;
  const HALF_LIFE = 240;   // 天：公告新鲜度的半衰期
  const FLOOR = 0.18;      // 老文章分数的下限
  const TITLE_BOOST = 3;   // 标题命中
  const SRC_BOOST = 1.2;   // 来源名命中

  const norm = (s) => String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim();
  const terms = (q) => norm(q).split(/[\s,，、;；]+/).filter(Boolean);

  // 没写日期的（主站列表不给日期）一律按最低新鲜度算，不编造日期；同分时用列表页序号决胜
  function decay(dateStr, now) {
    const t = Date.parse(dateStr || '');
    if (!t) return FLOOR;
    const days = Math.max(0, (now - t) / DAY);
    return Math.max(FLOOR, Math.pow(0.5, days / HALF_LIFE));
  }

  // docs: [{u,t,d,s,ch,w,p}] → [{...doc, score}]
  function rank(docs, q, opts) {
    const o = opts || {};
    const now = o.now || Date.now();
    const limit = o.limit || 30;
    const ts = terms(q);
    if (!ts.length) {
      return docs.slice(0, limit).map((d) => Object.assign({ score: 0, hot: decay(d.d, now) }, d));
    }
    const N = docs.length || 1;
    const df = new Map();
    const hayOf = (d) => norm(d.t) + ' ' + norm(d.ch) + ' ' + norm(d.s);
    for (const t of ts) {
      let n = 0;
      for (const d of docs) if (hayOf(d).includes(t)) n++;
      df.set(t, n);
    }
    const idf = (t) => Math.log(1 + N / Math.max(1, df.get(t)));

    const hits = [];
    for (const d of docs) {
      const title = norm(d.t);
      const src = norm(d.ch) + ' ' + norm(d.s);
      let score = 0, matched = 0;
      for (const t of ts) {
        let s = 0;
        if (title.includes(t)) s += TITLE_BOOST;
        if (src.includes(t)) s += SRC_BOOST;
        if (s) { matched++; score += s * idf(t); }
      }
      if (!matched) continue;
      const cover = matched === ts.length ? 1.35 : 1;
      const w = Math.min(10, Math.max(1, d.w || 5));
      score *= cover * (0.6 + 0.4 * decay(d.d, now)) * (0.7 + 0.3 * (w / 10));
      hits.push(Object.assign({}, d, { score: Math.round(score * 1000) / 1000, hot: decay(d.d, now) }));
    }
    hits.sort((a, b) => b.score - a.score
      || ((a.p || 9999) - (b.p || 9999))
      || (b.d || '').localeCompare(a.d || ''));
    return hits.slice(0, limit);
  }

  const api = { rank, decay, terms, norm, HALF_LIFE, FLOOR };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Rank = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
