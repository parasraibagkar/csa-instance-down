(function () {
  const { DOMAINS, TOPICS, QUESTIONS, CASES, CARDS, BASES, EXTRAS, ORDERS, MISSIONS, LESSONS } = CSA, E = Engine;
  const app = document.getElementById("app");
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r) => (r || app).querySelector(s), $$ = (s, r) => [...(r || app).querySelectorAll(s)];
  const pct = x => Math.round(x * 100) + "%";
  let timer = null, keys = null, busy = null, notice = "";
  function draw(html, quiet) { app.innerHTML = html; document.body.classList.toggle("quiet", !!quiet); sky(); }
  function toast(m) { const t = document.getElementById("toast"); t.textContent = m; t.className = "on"; clearTimeout(toast.h); toast.h = setTimeout(() => t.className = "", 2800); }
  const top = () => { window.scrollTo(0, 0); app.focus({ preventScroll: true }); };

  // ---------- City skyline: width follows exam weight, lit windows follow mastery ----------
  const mix = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0")).join("");
  function sky() {
    let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const all = E.overall(), W = 1200, H = 260; let x = 12, s = "";
    Object.keys(DOMAINS).forEach(d => {
      const w = (W - 24) * DOMAINS[d].weight / 100, m = E.domainMastery(d), end = x + w - 10; let bx = x;
      while (bx < end - 14) {
        const bw = Math.min(end - bx, 30 + r() * 34), bh = 55 + r() * 130;
        s += `<rect x="${bx.toFixed(1)}" y="${(H - 26 - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${mix("#1f2a4b", "#3d4f80", r() * .7)}"/>`;
        for (let wy = H - 26 - bh + 9; wy < H - 40; wy += 15) for (let wx = bx + 6; wx < bx + bw - 9; wx += 11) {
          const lit = r() < m; s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="5" height="8" fill="${lit ? "#ffd166" : "#141c36"}"/>`;
        }
        bx += bw + 3;
      }
      s += `<text x="${(x + w / 2 - 5).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="14" font-weight="600" fill="#fff">${DOMAINS[d].district}</text>`; x += w;
    });
    document.getElementById("sky").innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix("#34436f", "#7fa6d6", all)}"/><stop offset="1" stop-color="${mix("#66709b", "#ffd9a8", all)}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/><rect y="${H - 26}" width="${W}" height="26" fill="#141c36"/>${s}</svg>`;
  }

  // ---------- Home ----------
  function home() {
    const S = E.state, weak = E.weakest()[0], due = E.dueCount();
    const next = !S.diagnosed
      ? `<h1>The instance is down. You’re the new admin.</h1><p>Six districts have gone dark, one for each part of the CSA exam. Lights come back as you learn. Start with a 30-question check, so the game can find what you need to practise.</p><a class="btn main" href="#diagnostic">Start the check</a>`
      : `<h1>${pct(E.overall())} of the city has power</h1><p>${weak ? `Your weakest topic right now is <strong>${esc(TOPICS[weak.t].name)}</strong>.` : "No weak topics stand out right now."} ${due ? `${due} question${due > 1 ? "s are" : " is"} due for review.` : "Nothing is due for review yet."}</p><a class="btn main" href="#review">Start a 10-question shift</a>`;
    const item = (h, t, p, b) => `<li><div><h3>${t}</h3><p>${p}</p></div><a class="btn" href="#${h}">${b || "Play"}</a></li>`;
    const best = (k, u) => S.best[k] != null ? ` Best: ${S.best[k]}${u}.` : "";
    const done = Object.keys(S.missions).length;
    draw(`<div class="start"><section>${next}</section><section class="dist" aria-label="District power">${Object.keys(DOMAINS).map(d => `<div><span><b>${DOMAINS[d].district}</b><span>${DOMAINS[d].weight}% of exam</span></span><div class="note">${DOMAINS[d].name}</div><div class="meter" role="img" aria-label="${pct(E.domainMastery(d))} powered"><i style="width:${pct(E.domainMastery(d))}"></i></div></div>`).join("")}</section></div>
    <h2>Repair jobs</h2><ul class="list">
    ${item("learn", "Learn", "Short lessons with videos. Start here if a topic is new to you.", "Open")}
    ${item("detective", "CI Detective", "Trace four outages through a CMDB map." + best("detective", " of 12"))}
    ${item("rush", "Board Rush", "Sort Visual Task Board cards for 60 seconds." + best("rush", " points"))}
    ${item("kitchen", "Catalog Kitchen", "Build what each customer ordered." + best("kitchen", " of " + ORDERS.length))}
    ${item("live", "Live missions", `Do real tasks in your PDI and have them checked. ${done} of ${MISSIONS.length} done.`, "Open")}
    ${item("exam", "Final inspection", "A 60-question mock exam in 90 minutes." + (S.exams.length ? ` Last score: ${S.exams[S.exams.length - 1].score}%.` : ""), "Start")}
    ${S.diagnosed ? item("diagnostic", "Check again", "Repeat the 30-question check to see what changed.", "Start") : item("review", "Practice shift", "Ten mixed questions, if you’d rather warm up first.", "Start")}</ul>`);
  }

  // ---------- Question runner ----------
  function quiz(o) { // {title, qs, exam, minutes, done}
    let i = 0; const res = [], began = Date.now(); busy = o.title;
    const items = o.qs.map(q => { const ord = E.shuffle(q.o.map((_, k) => k)); return { q, ord, sel: [] }; });
    if (o.minutes) { const end = Date.now() + o.minutes * 6e4;
      timer = setInterval(() => { const left = Math.max(0, end - Date.now()), el = $("#clock"); if (el) el.textContent = Math.floor(left / 6e4) + ":" + String(Math.floor(left / 1e3) % 60).padStart(2, "0") + " left"; if (!left) finish(); }, 500); }
    function show() {
      const it = items[i], q = it.q, multi = q.a.length > 1, t0 = Date.now(); let locked = false;
      draw(`<div class="top"><span>${esc(o.title)}: question ${i + 1} of ${items.length}</span>${o.minutes ? `<span id="clock"></span>` : `<span>${esc(TOPICS[q.t].name)}</span>`}</div>
        <div class="panel"><p class="q" id="stem">${esc(q.q)}</p>${multi ? `<p class="note">Choose ${q.a.length}.</p>` : ""}
        <div class="opts" role="group" aria-labelledby="stem">${it.ord.map(k => `<button type="button" data-k="${k}" aria-pressed="${it.sel.includes(k)}">${esc(q.o[k])}</button>`).join("")}</div>
        <div id="act"></div></div>`, true);
      const act = $("#act");
      const ready = () => it.sel.length === q.a.length;
      function paint() { $$(".opts button").forEach(b => b.setAttribute("aria-pressed", it.sel.includes(+b.dataset.k)));
        if (o.exam) { act.innerHTML = `<div class="row">${i ? `<button type="button" id="back">Back</button>` : ""}<button type="button" class="main" id="next">${i === items.length - 1 ? "Finish the exam" : "Next"}</button><span class="note">${items.filter(x => x.sel.length).length} of ${items.length} answered</span></div>`;
          const spend = () => it.ms = (it.ms || 0) + Date.now() - t0;
          if (i) $("#back").onclick = () => { spend(); i--; show(); };
          $("#next").onclick = () => { spend(); if (i < items.length - 1) { i++; show(); } else { const blank = items.filter(x => x.sel.length !== x.q.a.length).length;
            if (blank && !act.dataset.sure) { act.dataset.sure = 1; act.insertAdjacentHTML("beforeend", `<p class="err">${blank} unanswered or incomplete. Select Finish the exam again to submit anyway.</p>`); } else finish(); } };
        } else act.innerHTML = ready() ? `<p><b>How sure are you?</b> Choosing one locks your answer.</p><div class="row"><button type="button" data-c="0">Guessing</button><button type="button" data-c="1">Fairly sure</button><button type="button" data-c="2">Certain</button></div>` : "";
        $$("[data-c]").forEach(b => b.onclick = () => lock(+b.dataset.c));
      }
      function lock(c) { if (locked) return; locked = true;
        const ok = ready() && q.a.every(k => it.sel.includes(k)); E.record(q.t, ok, c, Date.now() - t0, q.id); res.push({ q, ok, c });
        $$(".opts button").forEach(b => { const k = +b.dataset.k; b.disabled = true; if (q.a.includes(k)) { b.classList.add("right"); b.insertAdjacentHTML("beforeend", "<b>Correct</b>"); } else if (it.sel.includes(k)) { b.classList.add("wrong"); b.insertAdjacentHTML("beforeend", "<b>Your answer</b>"); } });
        const head = ok ? (c === 0 ? "Correct, but it was a guess. You’ll see this one again." : "Correct.") : (c === 2 ? "Not quite, and you were certain. This is worth reading twice." : "Not quite.");
        act.innerHTML = `<div class="why ${ok ? "" : "no"}" role="status"><p><b>${head}</b></p><p>${esc(q.why)} <a href="${esc(q.link)}" target="_blank" rel="noopener noreferrer">Read more</a></p></div><button type="button" class="main" id="next">${i === items.length - 1 ? "See results" : "Next question"}</button>`;
        $("#next").onclick = () => { if (i < items.length - 1) { i++; show(); } else finish(); }; $("#next").focus(); }
      $$(".opts button").forEach(b => b.onclick = () => { if (locked) return; const k = +b.dataset.k;
        if (!multi) it.sel = [k]; else if (it.sel.includes(k)) it.sel = it.sel.filter(z => z !== k); else if (it.sel.length < q.a.length) it.sel.push(k); else return toast("Choose " + q.a.length + ". Deselect one first."); paint(); });
      keys = e => { if (locked || e.target.closest("input")) return; const b = $$(".opts button")[+e.key - 1]; if (b) b.click(); };
      paint(); top();
    }
    function finish() { clearInterval(timer); keys = null; busy = null;
      if (o.exam) items.forEach(it => { const ok = it.sel.length === it.q.a.length && it.q.a.every(k => it.sel.includes(k)); E.record(it.q.t, ok, 1, it.ms || 0, it.q.id); res.push({ q: it.q, ok, c: 1, sel: it.sel }); });
      o.done(res, Date.now() - began); }
    show();
  }
  function byDomain(res) { return `<div class="scroll"><table><thead><tr><th>Exam area</th><th>Weight</th><th>Correct</th></tr></thead><tbody>${Object.keys(DOMAINS).map(d => { const r = res.filter(x => x.q.d === d); return r.length ? `<tr><td>${DOMAINS[d].name}</td><td>${DOMAINS[d].weight}%</td><td>${r.filter(x => x.ok).length} of ${r.length}</td></tr>` : ""; }).join("")}</tbody></table></div>`; }
  function results(title, res, extra) {
    const n = res.filter(r => r.ok).length, blind = res.filter(r => !r.ok && r.c === 2), miss = res.filter(r => !r.ok);
    draw(`<h1>${title}: ${n} of ${res.length}</h1>${extra || ""}${blind.length ? `<p>You were certain about ${blind.length} wrong answer${blind.length > 1 ? "s" : ""}. Start there.</p>` : ""}
      <section>${byDomain(res)}</section>${miss.length ? `<h2>What to review</h2><section>${miss.map(r => `<details><summary>${esc(r.q.q)}</summary><p><b>${r.q.a.map(k => esc(r.q.o[k])).join(", ")}</b></p><p>${esc(r.q.why)} <a href="${esc(r.q.link)}" target="_blank" rel="noopener noreferrer">Read more</a></p></details>`).join("")}</section>` : ""}
      <div class="row"><a class="btn main" href="#weak">See weak spots</a><a class="btn" href="#home">Back to the city</a></div>`); top();
  }
  const diagnostic = () => quiz({ title: "First check", qs: E.paper(30), done: r => { E.state.diagnosed = true; E.save(); results("Check complete", r); } });
  const review = () => quiz({ title: "Practice shift", qs: E.review(10), done: r => results("Shift complete", r) });
  function exam() {
    draw(`<h1>Final inspection</h1><p>60 questions in 90 minutes, split by the exam’s published weights. You won’t see answers until the end, and you can go back.</p><p>ServiceNow doesn’t publish the pass mark. Aim for 85% or more here, since these questions become familiar with practice.</p><button class="main" id="go">Start the clock</button>`, true);
    $("#go").onclick = () => quiz({ title: "Final inspection", exam: true, minutes: 90, qs: E.paper(60), done: (r, ms) => { const score = Math.round(r.filter(x => x.ok).length / r.length * 100); E.state.exams.push({ at: Date.now(), score }); E.state.diagnosed = true; E.save(); results("Inspection complete", r, `<p>You scored ${score}% in ${Math.max(1, Math.round(ms / 6e4))} minutes.</p>`); } });
  }
  const setBest = (k, v) => { if (E.state.best[k] == null || v > E.state.best[k]) E.state.best[k] = v; E.save(); };

  // ---------- CI Detective ----------
  function detective() {
    let c = 0, step = 0, score = 0, tries = 0;
    const col = { ok: "#2f8f63", warn: "#c98a00", down: "#c2453b" }, say = { ok: "healthy", warn: "warning", down: "down" };
    function show(msg) {
      const k = CASES[c], pick = step === k.steps.length, at = id => k.nodes.find(n => n[0] === id);
      busy = "CI Detective";
      const svg = `<svg viewBox="0 0 100 104" role="group" aria-label="CI relationship map">${k.edges.map(([a, b]) => `<line x1="${at(a)[2]}" y1="${at(a)[3] + 1}" x2="${at(b)[2]}" y2="${at(b)[3] + 1}" stroke="#aab6d8" stroke-width=".7"/>`).join("")}${k.nodes.map(n => `<g class="node ${pick ? "pick" : ""}" data-id="${n[0]}" ${pick ? `tabindex="0" role="button"` : ""} aria-label="${esc(n[1])}, ${say[n[4]]}"><rect x="${n[2] - 15}" y="${n[3] - 5}" width="30" height="12" rx="1.5" fill="${col[n[4]]}"/><text x="${n[2]}" y="${n[3]}" text-anchor="middle" font-size="3.3" font-weight="600" fill="#fff">${esc(n[1])}</text><text x="${n[2]}" y="${n[3] + 4.4}" text-anchor="middle" font-size="2.8" fill="#fff">${say[n[4]]}</text></g>`).join("")}</svg>`;
      const s = k.steps[step];
      draw(`<div class="top"><span>Case ${c + 1} of ${CASES.length}</span><span>${score} points</span></div><h1>${esc(k.title)}</h1><p>${esc(k.brief)}</p><div class="map"><div>${svg}</div><div>${msg || ""}${pick ? `<p class="q">Which CI is the root of the problem? Select it on the map.</p>` : `<p class="q">${esc(s.q)}</p><div class="opts">${E.shuffle(s.o.map((_, i) => i)).map(i => `<button type="button" data-i="${i}">${esc(s.o[i])}</button>`).join("")}</div>`}</div></div>`, true);
      const t0 = Date.now();
      $$("[data-i]").forEach(b => b.onclick = () => { const ok = +b.dataset.i === s.a; E.record("cmdb", ok, 1, Date.now() - t0); if (ok) score++; step++; show(`<div class="why ${ok ? "" : "no"}" role="status"><p><b>${ok ? "Correct." : "Not quite. It’s " + esc(s.o[s.a]) + "."}</b> ${esc(s.why)}</p></div>`); });
      if (pick) $$(".node").forEach(g => { const go = () => { const ok = g.dataset.id === k.culprit; if (!tries) { E.record("cmdb", ok, 1, Date.now() - t0); if (ok) score++; } if (!ok) { tries++; return show(`<div class="why no" role="status"><p><b>Not that one.</b> ${esc(k.hint)}</p></div>`); }
        const last = c === CASES.length - 1; busy = null; const box = $(".map").children[1];
        box.innerHTML = `<div class="why" role="status"><p><b>Case solved.</b> ${esc(k.solved)}</p></div><button class="main" id="nx">${last ? "Finish" : "Next case"}</button>`; $("#nx").focus();
        $("#nx").onclick = () => { if (last) { setBest("detective", score); end("CI Detective", `${score} of 12`, "cmdb", "detective"); } else { c++; step = 0; tries = 0; show(); top(); } }; };
        g.onclick = go; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }; });
    }
    show(); top();
  }
  function end(name, score, topic, again) { busy = null; keys = null; clearInterval(timer);
    const s = E.topicStats(topic); draw(`<h1>${name}: ${score}</h1><p>Your recent accuracy in ${esc(TOPICS[topic].name)} is ${pct(s.acc)}.</p><div class="row"><button class="main" id="again">Play again</button><a class="btn" href="#home">Back to the city</a></div>`); $("#again").onclick = () => GO[again](); top(); }

  // ---------- Board Rush ----------
  function rush() {
    draw(`<h1>Board Rush</h1><p>Each card describes a Visual Task Board. Send it to the right lane by dragging, clicking, or pressing 1, 2 or 3. You have 60 seconds, and streaks score more.</p><section class="scroll"><table><thead><tr><th>Board</th><th>Cards come from</th><th>Lanes come from</th></tr></thead><tbody><tr><td>Freeform</td><td>Whatever members add</td><td>You</td></tr><tr><td>Flexible</td><td>A filtered list</td><td>You</td></tr><tr><td>Guided</td><td>A filtered list</td><td>A field’s values</td></tr></tbody></table></section><button class="main" id="go">Start the clock</button>`, true); $("#go").focus({ preventScroll: true });
    $("#go").onclick = () => {
      let deck = E.shuffle(CARDS), i = 0, pts = 0, streak = 0, right = 0, seen = 0, t0 = Date.now(), wait = false; const stop = Date.now() + 6e4; busy = "Board Rush";
      draw(`<div class="rush"><div class="top"><span id="clk">60 seconds</span><span id="pts">0 points</span></div><div class="cardbig" id="card"></div><div class="lanes">${["Freeform", "Flexible", "Guided"].map((n, k) => `<button type="button" data-l="${k}">${n}<small>Key ${k + 1}</small></button>`).join("")}</div><p class="fb" id="fb" role="status"></p></div>`, true); top();
      const card = $("#card"), next = () => { if (i >= deck.length) { deck = E.shuffle(CARDS); i = 0; } card.textContent = deck[i][0]; card.style.transform = ""; t0 = Date.now(); wait = false; };
      const drop = l => { if (wait) return; wait = true; const [, a, why] = deck[i], ok = l === a; seen++; E.record("vtb", ok, 1, Date.now() - t0); if (ok) { right++; streak++; pts += 10 + Math.min(streak - 1, 5) * 2; } else streak = 0;
        const fb = $("#fb"); fb.className = "fb " + (ok ? "good" : "err"); fb.textContent = (ok ? (streak > 2 ? `Correct, ${streak} in a row. ` : "Correct. ") : ["Freeform", "Flexible", "Guided"][a] + ". ") + (ok ? "" : why); $("#pts").textContent = pts + " points"; i++; setTimeout(() => { if ($("#card")) next(); }, ok ? 250 : 1500); };
      $$("[data-l]").forEach(b => b.onclick = () => drop(+b.dataset.l)); keys = e => { if ("123".includes(e.key)) drop(+e.key - 1); };
      let d = null; const over = e => { const el = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.dataset && x.dataset.l); $$("[data-l]").forEach(b => b.classList.toggle("over", b === el)); return el; };
      card.onpointerdown = e => { d = [e.clientX, e.clientY]; card.setPointerCapture(e.pointerId); };
      card.onpointermove = e => { if (d) { card.style.transform = `translate(${e.clientX - d[0]}px,${e.clientY - d[1]}px)`; over(e); } };
      card.onpointerup = card.onpointercancel = e => { if (!d) return; d = null; const el = e.type === "pointerup" && over(e); $$("[data-l]").forEach(b => b.classList.remove("over")); card.style.transform = ""; if (el) drop(+el.dataset.l); };
      next(); timer = setInterval(() => { const left = Math.ceil((stop - Date.now()) / 1e3); if (left <= 0) { setBest("rush", pts); end("Board Rush", `${pts} points, ${right} of ${seen} correct`, "vtb", "rush"); } else $("#clk").textContent = left + " seconds"; }, 200);
    };
  }

  // ---------- Catalog Kitchen ----------
  function kitchen() {
    const list = E.shuffle(ORDERS); let i = 0, score = 0; busy = "Catalog Kitchen";
    function show() { const o = list[i]; let base = null, ex = [], done = false; const t0 = Date.now();
      draw(`<div class="top"><span>Order ${i + 1} of ${list.length}</span><span>${score} served</span></div><div class="ticket"><h3>${esc(o.who)}</h3><p>${esc(o.text)}</p></div><h2>What are you building?</h2><div class="tiles" id="b">${BASES.map((n, k) => `<button type="button" data-b="${k}" aria-pressed="false">${n}</button>`).join("")}</div><h2>What does it need?</h2><p class="note">Add only what the order asks for. It might need nothing extra.</p><div class="tiles" id="x">${EXTRAS.map((n, k) => `<button type="button" data-x="${k}" aria-pressed="false">${n}</button>`).join("")}</div><div id="out"><button class="main" id="serve" disabled>Serve the order</button></div>`, true);
      $$("[data-b]").forEach(b => b.onclick = () => { if (done) return; base = +b.dataset.b; $$("[data-b]").forEach(z => z.setAttribute("aria-pressed", z === b)); $("#serve").disabled = false; });
      $$("[data-x]").forEach(b => b.onclick = () => { if (done) return; const k = +b.dataset.x; ex = ex.includes(k) ? ex.filter(z => z !== k) : ex.concat(k); b.setAttribute("aria-pressed", ex.includes(k)); });
      $("#serve").onclick = () => { done = true; const ok = base === o.base && ex.length === o.extras.length && o.extras.every(k => ex.includes(k)); E.record("catalog", ok, 1, Date.now() - t0); if (ok) score++;
        $$("[data-b]").forEach((b, k) => { if (k === o.base) b.classList.add("right"); else if (k === base) b.classList.add("wrong"); }); $$("[data-x]").forEach((b, k) => { if (o.extras.includes(k)) b.classList.add("right"); else if (ex.includes(k)) b.classList.add("wrong"); });
        const need = [BASES[o.base]].concat(o.extras.map(k => EXTRAS[k])).join(" with "), last = i === list.length - 1;
        $("#out").innerHTML = `<div class="why ${ok ? "" : "no"}" role="status"><p><b>${ok ? "Served." : "Sent back. It needed: " + esc(need) + "."}</b> ${esc(o.why)}</p></div><button class="main" id="nx">${last ? "Close the kitchen" : "Next order"}</button>`; $("#nx").focus();
        $("#nx").onclick = () => { if (last) { setBest("kitchen", score); end("Catalog Kitchen", `${score} of ${list.length} served`, "catalog", "kitchen"); } else { i++; show(); top(); } }; };
    }
    show(); top();
  }

  // ---------- Weak spots ----------
  function weak() {
    const w = E.weakest(), untested = Object.keys(TOPICS).filter(t => !E.topicStats(t).n), strong = Object.keys(TOPICS).map(E.topicStats).filter(s => s.n >= 4 && s.acc >= .85);
    const why = s => [s.blind ? `Certain but wrong ${s.blind} time${s.blind > 1 ? "s" : ""}` : "", s.lucky ? `${s.lucky} lucky guess${s.lucky > 1 ? "es" : ""}` : "", s.slow ? "Slow to answer" : "", s.n < 4 ? "Few answers so far" : ""].filter(Boolean).join(". ") || "Low accuracy";
    draw(`<h1>Weak spots</h1><p>Topics are ranked by how often you miss them, how much of the exam they’re worth, and how sure you were when you were wrong.</p>
    ${w.length ? `<section class="scroll"><table><thead><tr><th>Topic</th><th>Accuracy</th><th>Why it’s here</th><th></th></tr></thead><tbody>${w.map(s => `<tr><td><b>${esc(TOPICS[s.t].name)}</b><br><span class="note">${DOMAINS[TOPICS[s.t].d].name}, ${DOMAINS[TOPICS[s.t].d].weight}%</span></td><td>${pct(s.acc)}<br><span class="note">last ${s.n}</span></td><td>${why(s)}</td><td><button type="button" data-t="${s.t}">Practise</button>${lessonFor(s.t) ? ` <a href="#learn-${lessonFor(s.t).id}">Learn</a>` : ""}</td></tr>`).join("")}</tbody></table></section>` : `<p><b>${E.state.log.length ? "Nothing stands out yet." : "No answers yet."}</b> ${E.state.diagnosed ? "Keep playing to test more topics." : `<a href="#diagnostic">Take the first check</a> to find your weak spots.`}</p>`}
    ${strong.length ? `<h2>Holding up well</h2><p>${strong.map(s => esc(TOPICS[s.t].name)).join(", ")}</p>` : ""}${untested.length ? `<h2>Not tested yet</h2><p>${untested.map(t => esc(TOPICS[t].name)).join(", ")}</p>` : ""}<a class="btn" href="#home">Back to the city</a>`);
    $$("[data-t]").forEach(b => b.onclick = () => practise(b.dataset.t));
  }

  // ---------- Learn ----------
  const lessonFor = t => LESSONS.find(l => l.t === t);
  function learn(id) {
    const none = Object.keys(TOPICS).filter(t => !lessonFor(t));
    draw(`<h1>Learn</h1><p>Read the short version, watch a video, then practise. Videos load from YouTube only when you select one.</p>
    <section>${LESSONS.map(l => `<details id="l-${l.id}" ${l.id === id ? "open" : ""}><summary>${esc(l.title)}<span>${l.vids.length} video${l.vids.length > 1 ? "s" : ""}</span></summary>${l.idea.map(p => `<p>${esc(p)}</p>`).join("")}<div class="player"></div>
      <ul class="vids">${l.vids.map(v => `<li><button type="button" data-v="${v[0]}">Play</button><div><b>${esc(v[1])}</b><br><span class="note">${esc(v[2])}, ${v[3]}. <a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener noreferrer">Open on YouTube</a></span></div></li>`).join("")}</ul>
      ${l.t ? `<button type="button" class="main" data-p="${l.t}">Practise ${esc(TOPICS[l.t].name)}</button>` : ""}</details>`).join("")}</section>
    <h2>More topics on YouTube</h2><p>These don’t have a lesson yet. Each link searches YouTube.</p><p>${none.map(t => `<a href="https://www.youtube.com/results?search_query=${encodeURIComponent("ServiceNow " + TOPICS[t].name + " tutorial")}" target="_blank" rel="noopener noreferrer">${esc(TOPICS[t].name)}</a>`).join(", ")}</p>
    <p class="note">The videos belong to their creators, and most are not made by ServiceNow. Older ones may show a different interface.</p>`);
    $$("[data-v]").forEach(b => b.onclick = () => { $$(".player").forEach(p => p.replaceChildren()); $$("[data-v]").forEach(x => x.textContent = "Play");
      const f = document.createElement("iframe"), v = LESSONS.flatMap(l => l.vids).find(x => x[0] === b.dataset.v);
      f.title = v[1]; f.referrerPolicy = "strict-origin-when-cross-origin"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      f.src = "https://www.youtube-nocookie.com/embed/" + v[0] + "?autoplay=1&rel=0"; const box = $(".player", b.closest("details")); box.append(f); b.textContent = "Playing"; box.scrollIntoView({ block: "nearest" }); });
    $$("details").forEach(d => d.ontoggle = () => { if (!d.open) { $(".player", d).replaceChildren(); $$("[data-v]", d).forEach(x => x.textContent = "Play"); } });
    $$("[data-p]").forEach(b => b.onclick = () => practise(b.dataset.p));
  }
  const practise = t => quiz({ title: TOPICS[t].name, qs: E.shuffle(QUESTIONS.filter(q => q.t === t)).slice(0, 10), done: r => results("Practice complete", r) });

  // ---------- Live missions ----------
  function live() {
    const S = E.state, on = PDI.connected(), url = S.pdi.url;
    draw(`<h1>Live missions</h1><p>Do each task in your own PDI, then have the game check for the record. The game only reads. It never changes your instance.</p>
    <p>${on ? `<span class="good">Connected to ${esc(url.replace("https://", ""))}.</span> <button type="button" class="plain" id="dis">Disconnect</button>` : url && S.pdi.client ? `<button class="main" id="con">Connect to ${esc(url.replace("https://", ""))}</button>` : `<a class="btn main" href="#settings">Set up your PDI</a>`}</p><p id="msg" class="err" role="alert">${esc(notice)}</p>
    <section>${MISSIONS.map(m => `<details><summary>${m.title}<span>${S.missions[m.id] ? "Done" : esc(TOPICS[m.t].name)}</span></summary><p><b>${m.task}</b> ${lessonFor(m.t) ? `<a href="#learn-${lessonFor(m.t).id}">Learn the concept first</a>` : ""}</p><p>${m.show.length > 1 ? "Tables" : "Table"}: ${m.show.map(t => `<code>${t}</code>`).join(", ")}</p><ol class="steps">${m.steps.map(s => `<li>${s}</li>`).join("")}</ol><div class="row"><button type="button" class="main" data-m="${m.id}" ${on ? "" : "disabled"}>Check my work</button></div><p role="status" data-r="${m.id}">${S.missions[m.id] ? `<span class="good">Done.</span> ${m.lesson}` : on ? "" : "Connect your PDI to have this checked."}</p></details>`).join("")}</section>`);
    notice = "";
    const dis = $("#dis"); if (dis) dis.onclick = () => { PDI.disconnect(); live(); toast("Disconnected from your PDI"); };
    const con = $("#con"); if (con) con.onclick = () => PDI.connect().catch(e => $("#msg").textContent = e.message);
    $$("[data-m]").forEach(b => b.onclick = async () => { const m = MISSIONS.find(x => x.id === b.dataset.m), out = $(`[data-r="${m.id}"]`); b.disabled = true; out.textContent = "Checking your PDI.";
      try { if (await PDI.exists(m.table, m.query)) { if (!S.missions[m.id]) { S.missions[m.id] = Date.now(); E.record(m.t, true, 1, 0); } out.innerHTML = `<span class="good">Done.</span> ${m.lesson}`; sky(); } else out.innerHTML = `<span class="err">Not found yet.</span> Check the exact name and every setting in the task, and that you saved the record.`; } catch (e) { if (!PDI.connected()) { notice = e.message; return live(); } out.textContent = e.message; }
      b.disabled = false; });
  }

  // ---------- Settings ----------
  function settings() {
    const p = E.state.pdi, origin = location.protocol === "file:" ? "https://your-name.github.io" : location.origin, red = location.protocol === "file:" ? "https://your-name.github.io/csa-instance-down/" : PDI.redirect();
    draw(`<h1>Settings</h1><h2>Your PDI</h2><p>Use any personal developer instance, and change it whenever you like. Use a PDI only, never a company instance.</p>
    <label for="u">PDI address</label><input id="u" type="url" placeholder="https://dev12345.service-now.com" value="${esc(p.url)}"><label for="c">Client ID</label><input id="c" autocomplete="off" value="${esc(p.client)}"><p class="note">The address and client ID are saved in this browser. Your sign-in lasts until you disconnect, it expires or you close the tab. Your password stays on your PDI’s own sign-in page.</p><div class="row"><button class="main" id="s">Save</button><span id="sm" role="status"></span></div>
    <section><h2 style="margin-top:2rem">One-time setup in your PDI</h2><ol class="steps"><li>Register the game. In Application Registry, create an OAuth client for external access. Set Scope Restriction to Useraccount scoped, make it a public client, turn on PKCE with S256, and set the redirect URL to <code>${esc(red)}</code>. Copy its client ID into the field above.</li><li>Give the client its scope. In the table <code>oauth_entity_auth_scope_mapping</code>, create a record that links your new client to the auth scope <code>useraccount</code>.</li><li>Allow sign-in from this site. Set the system property <code>glide.oauth.cors.allowed.origin</code> to <code>${esc(origin)}</code>, including the https:// part.</li><li>Allow the checks. In CORS Rules, create a rule for the Table API with the domain <code>${esc(origin)}</code>. Tick GET and nothing else. Under HTTP Headers, set the allowed headers to <code>Authorization, Accept</code>, because browsers don’t accept * for sign-in tokens. Tick Allow credentials too, or your PDI removes the token.</li><li>Work in the Global application while you do this, so the records don’t land in another scope.</li></ol><p class="note">The sign-in acts with your PDI user’s access. To undo everything, delete the client and the CORS rule, and clear the property.</p></section>
    <h2>Progress</h2><p>Your progress is stored in this browser only.</p><div class="row"><button type="button" id="r">Reset progress</button><span id="rm" role="status"></span></div>`);
    $("#s").onclick = () => { const m = $("#sm"); try { const url = PDI.clean($("#u").value), client = $("#c").value.trim(); if (client && !/^[A-Za-z0-9_-]{8,128}$/.test(client)) throw new Error("That client ID has characters it shouldn’t. Copy it again from your PDI."); if (url !== p.url) PDI.disconnect(); E.state.pdi = { url, client }; E.save(); $("#u").value = url; m.className = "good"; m.textContent = client ? "Saved. Open Live missions to connect." : "Saved. Add the client ID to connect."; } catch (e) { m.className = "err"; m.textContent = e.message; } };
    $("#r").onclick = e => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Reset for good"; $("#rm").textContent = "This clears every answer and score. Select again to confirm."; } else { E.reset(); e.target.textContent = "Reset progress"; delete e.target.dataset.sure; $("#rm").textContent = "Progress reset."; sky(); } };
  }

  const GO = { home, diagnostic, review, exam, detective, rush, kitchen, learn, weak, live, settings };
  function route() { clearInterval(timer); keys = null; busy = null; const [h, sub] = location.hash.slice(1).split("-"), k = Object.prototype.hasOwnProperty.call(GO, h) ? h : "home";
    document.querySelectorAll(".bar nav a").forEach(a => a.getAttribute("href") === "#" + k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")); GO[k](k === "learn" ? sub : undefined); window.scrollTo(0, 0); const at = k === "learn" && sub && document.getElementById("l-" + sub); if (at) at.scrollIntoView(); }
  window.addEventListener("hashchange", route);
  document.addEventListener("keydown", e => { if (keys && !e.ctrlKey && !e.metaKey && !e.altKey) keys(e); });
  window.addEventListener("beforeunload", e => { if (busy) e.preventDefault(); });
  PDI.finish().then(ok => { if (ok) { toast("Connected to your PDI"); location.hash === "#live" ? route() : location.hash = "#live"; } else route(); })
    .catch(e => { notice = e.message; location.hash === "#live" ? route() : location.hash = "#live"; });
})();
