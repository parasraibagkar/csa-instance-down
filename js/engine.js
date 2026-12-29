/* Progress, spaced review and weak-spot scoring. Everything stays in this browser. */
(function () {
  const KEY = "csa-instance-down-v1", DAY = 864e5;
  const GAP = [0, 1, 3, 7, 16, 35]; // days until a question returns, by box
  const fresh = () => ({ q: {}, log: [], missions: {}, exams: [], best: {}, diagnosed: false, pdi: { url: "", client: "" } });
  let S = fresh();
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* storage unavailable */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } };

  // conf: 0 guess, 1 fairly sure, 2 certain
  function record(topic, ok, conf, ms, qid) {
    S.log.push({ t: topic, ok: ok ? 1 : 0, c: conf == null ? 1 : conf, ms: ms || 0, at: Date.now() });
    if (S.log.length > 3000) S.log = S.log.slice(-3000);
    if (qid) {
      const r = S.q[qid] || { box: 0, due: 0 };
      // A lucky guess does not move a question forward
      r.box = ok ? (conf === 0 ? r.box : Math.min(5, r.box + 1)) : 0;
      r.due = Date.now() + (ok ? Math.max(1, GAP[r.box]) * DAY : 0);
      S.q[qid] = r;
    }
    save();
  }
  function topicStats(t) {
    const L = S.log.filter(x => x.t === t).slice(-20);
    if (!L.length) return { t, n: 0, acc: 0, mastery: 0, blind: 0, lucky: 0, slow: false };
    let w = 0, sum = 0;
    L.forEach((x, i) => { const k = 1 + i / L.length; w += k; sum += k * (x.ok ? (x.c === 0 ? 0.5 : 1) : 0); });
    const timed = L.filter(x => x.ms > 0).map(x => x.ms).sort((a, b) => a - b);
    return { t, n: L.length, acc: L.filter(x => x.ok).length / L.length,
      mastery: (sum / w) * Math.min(1, 0.4 + L.length * 0.1), // needs about six answers to count in full
      blind: L.filter(x => !x.ok && x.c === 2).length, lucky: L.filter(x => x.ok && x.c === 0).length,
      slow: timed.length > 2 && timed[Math.floor(timed.length / 2)] > 75000 };
  }
  function domainMastery(d) {
    const ts = Object.keys(CSA.TOPICS).filter(t => CSA.TOPICS[t].d === d);
    const n = t => CSA.QUESTIONS.filter(q => q.t === t).length;
    const tot = ts.reduce((a, t) => a + n(t), 0);
    return ts.reduce((a, t) => a + topicStats(t).mastery * n(t), 0) / tot;
  }
  const overall = () => Object.keys(CSA.DOMAINS).reduce((a, d) => a + domainMastery(d) * CSA.DOMAINS[d].weight, 0) / 100;
  // Exam weight x what's missing, plus extra for confident mistakes
  function weakest() {
    return Object.keys(CSA.TOPICS).map(topicStats).filter(s => s.n).map(s => {
      const w = CSA.DOMAINS[CSA.TOPICS[s.t].d].weight;
      return Object.assign(s, { risk: (1 - s.acc) * (0.6 + w / 50) + 0.2 * s.blind + 0.04 * s.lucky });
    }).filter(s => s.risk > 0.15).sort((a, b) => b.risk - a.risk);
  }
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function paper(size) { // weighted by exam domain, spread across topics
    const ds = Object.keys(CSA.DOMAINS), want = {};
    ds.forEach(d => want[d] = Math.floor(size * CSA.DOMAINS[d].weight / 100));
    ds.slice().sort((a, b) => (size * CSA.DOMAINS[b].weight / 100 % 1) - (size * CSA.DOMAINS[a].weight / 100 % 1))
      .slice(0, size - ds.reduce((a, d) => a + want[d], 0)).forEach(d => want[d]++);
    let out = [];
    ds.forEach(d => {
      const by = {}; // questions you have not seen go last, because they are taken from the end
      shuffle(CSA.QUESTIONS.filter(q => q.d === d)).sort((a, b) => !!S.q[b.id] - !!S.q[a.id]).forEach(q => (by[q.t] = by[q.t] || []).push(q));
      const lanes = shuffle(Object.values(by)), pick = [];
      while (pick.length < want[d] && lanes.some(l => l.length)) lanes.forEach(l => { if (l.length && pick.length < want[d]) pick.push(l.pop()); });
      out = out.concat(pick);
    });
    return shuffle(out);
  }
  function review(size) { // due first, then weak topics, then unseen
    const now = Date.now(), weak = weakest().map(s => s.t);
    const score = q => { const r = S.q[q.id]; const w = weak.indexOf(q.t);
      return (r && r.due <= now ? 100 : r ? 0 : 40) + (w < 0 ? 0 : 30 - w) + Math.random() * 10; };
    return CSA.QUESTIONS.map(q => [score(q), q]).sort((a, b) => b[0] - a[0]).slice(0, size).map(x => x[1]);
  }
  const dueCount = () => Object.values(S.q).filter(r => r.due <= Date.now()).length;
  function reset() { const pdi = S.pdi; S = fresh(); S.pdi = pdi; save(); }
  window.Engine = { get state() { return S; }, save, record, topicStats, domainMastery, overall, weakest, paper, review, dueCount, shuffle, reset };
})();
