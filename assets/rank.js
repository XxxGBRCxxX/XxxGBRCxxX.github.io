'use strict';
// 打分：BM25-lite（标题命中为主）+ 时间衰减 + 来源权重。
// 同一份公式给 Node（服务端）与浏览器（静态页）共用 —— 无 module 时挂到 globalThis.Rank。
(function (root) {
  const DAY = 86400000;
  const HALF_LIFE = 240;   // 天：公告的新鲜度半衰期
  const FLOOR = 0.18;      // 老文章的分数下限（避免全被时间压死）
  const TITLE_BOOST = 3;   // 标题命中权重
  const SRC_BOOST = 1.2;   // 来源名命中权重

  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function terms(q) { return norm(q).split(/[\s,，、;；]+/).filter(Boolean); }

  function decay(dateStr, now) {
    const t = Date.parse(dateStr || '');
    if (!t) return FLOOR;
    const days = Math.max(0, (now - t) / DAY);
    return Math.max(FLOOR, Math.pow(0.5, days / HALF_LIFE));
  }

  // docs: [{u,t,d,s,ch,w}]  → [{...doc, score, hot}]
  function rank(docs, q, opts) {
    const o = opts || {};
    const now = o.now || Date.now();
    const limit = o.limit || 30;
    const ts = terms(q);
    if (!ts.length) {
      return docs.slice(0, limit).map((d) => ({ ...d, score: 1, hot: decay(d.d, now) }));
    }
    const N = docs.length || 1;
    // 逐词 df（算 idf）
    const df = new Map();
    for (const t of ts) {
      let n = 0;
      for (const d of docs) {
        const hay = norm(d.t) + ' ' + norm(d.ch) + ' ' + norm(d.s);
        if (hay.includes(t)) n++;
      }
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
        if (s > 0) { matched++; score += s * idf(t); }
      }
      if (!matched) continue;
      // 全部词都命中加成；来源权重（w 5–10）与时间衰减
      const cover = matched === ts.length ? 1.35 : 1;
      const w = Math.min(10, Math.max(1, d.w || 5));
      score *= cover * (0.6 + 0.4 * decay(d.d, now)) * (0.7 + 0.3 * (w / 10));
      hits.push({ ...d, score: Math.round(score * 1000) / 1000, hot: decay(d.d, now) });
    }
    hits.sort((a, b) => b.score - a.score || (b.d || '').localeCompare(a.d || ''));
    return hits.slice(0, limit);
  }

  const api = { rank, decay, terms, norm, HALF_LIFE, FLOOR };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Rank = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
