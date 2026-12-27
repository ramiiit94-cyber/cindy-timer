    const CHAT_KEY = 'cindy_chat_v37';
    let chat = (() => { try { const c = JSON.parse(localStorage.getItem(CHAT_KEY) || 'null'); return c && c.day === localISO() ? c.items : []; } catch { return []; } })(), coachBusy = false;
    const saveChat = () => { try { localStorage.setItem(CHAT_KEY, JSON.stringify({ day: localISO(), items: chat.slice(-30) })); } catch {} };
    function say(who, html, text) { const m = { who, html, text: text || '' }; chat.push(m); saveChat(); renderCoachTab(); return m; }
    function workText(iso) { const w = dayWork(iso); return w.length ? w.map(h => `${h.title}${h.rounds ? ` ${h.rounds} rounds` : ''}, ${Math.round((h.sec || 0) / 60)} min, ${getEntryBurnKcal(h)} kcal${h.moves && h.moves.length ? ` (${h.moves.map(m => m.name + (m.sets > 1 ? ` x${m.sets}` : '')).join(', ')})` : ''}`).join('; ') : 'none completed'; }
    function foodText(iso) { const d = dayFood(iso); return d.e.length ? `${d.kcal} kcal, protein ${d.p}g, carbs ${d.c}g, fat ${d.f}g: ${d.e.map(e => `${e.meal} ${e.name} (${e.unit})`).join('; ')}` : 'nothing logged'; }
    const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'Breakfast' : h < 16 ? 'Lunch' : h < 19 ? 'Snacks' : 'Dinner'; };
    // Foods you eat most at this time of day, learned from the last 30 days
    function usualFoods() {
      const logs = loadDietLogs(), m = mealNow(), n = {}, from = isoPlus(localISO(), -30), has = new Set((logs[localISO()] || []).filter(e => e.meal === m).map(e => e.name));
      Object.keys(logs).filter(d => d >= from).forEach(d => logs[d].filter(e => e.meal === m).forEach(e => { const k = e.name; n[k] = n[k] || { c: 0, e }; n[k].c++; if (d > (n[k].d || '')) { n[k].d = d; n[k].e = e; } }));
      return Object.values(n).filter(x => x.c > 1 && !has.has(x.e.name)).sort((a, b) => b.c - a.c).slice(0, 4).map(x => x.e);
    }
    let usualNow = [];
    function renderCoachTab() {
      const key = (sessionStorage.getItem(GEMINI_KEY_STORE) || '').trim(), d = dayFood(localISO()), w = dayWork(localISO());
      $('coachStatusSub').innerHTML = `${leftTxt(d)} · protein ${d.p}/${d.g.prot} g · ${w.length ? '✓ ' + escapeHtml(w.map(h => h.title).join(', ')) : 'no workout completed yet'}`;
      $('coachKeyPill').style.display = key ? 'none' : '';
      usualNow = usualFoods();
      $('coachChips').innerHTML = usualNow.map((e, i) => `<button class="pill" onclick="logUsual(${i})">+ ${escapeHtml(e.name)}</button>`).join('') + ['What should I eat next?', 'How was my day?'].map(q => `<button class="pill" onclick="askCoachPreset('${q}')">${q}</button>`).join('');
      const feed = $('coachChatFeed');
      feed.innerHTML = (chat.length ? chat : [{ who: 'ai', html: 'Type what you ate and I’ll log it, for example <b>“2 idli and sambar for breakfast”</b>. I already see the workouts you complete on Today.' }]).map(m => `<div class="msg ${m.who}">${m.html}</div>`).join('') + (coachBusy ? '<div class="msg ai">…</div>' : '');
      feed.scrollTop = feed.scrollHeight;
    }
    function askCoachPreset(q) { $('coachChatInput').value = q; sendCoachQuestion(); }
    function logUsual(i) { const e = usualNow[i]; if (e) addFoods([{ ...e, meal: mealNow() }], localISO()); }
    const foodKey = x => `${x.meal}|${String(x.name).toLowerCase().replace(/[^a-z]/g, '')}`;
    // Adds foods once. Anything already logged for that meal is held back until you confirm.
    function addFoods(items, iso, lead = '', force = false) {
      const logs = loadDietLogs(), have = new Set((logs[iso] || []).map(foodKey)), fresh = [], dup = [];
      items.forEach(x => (!force && have.has(foodKey(x)) ? dup : fresh).push(x));
      const ids = fresh.map((x, i) => { const entryId = Date.now() + i + Math.random(); (logs[iso] = logs[iso] || []).push({ entryId, meal: x.meal, name: x.name, unit: x.unit, kcal: x.kcal, p: x.p, c: x.c, f: x.f }); return entryId; });
      if (ids.length && !put(DIET_LOGS_KEY, logs)) return;
      const row = x => `<div class="lg"><span>${escapeHtml(x.meal)}: <b>${escapeHtml(x.name)}</b> <small>${escapeHtml(x.unit)}</small></span><span>${x.kcal} kcal · ${x.p} g P · ${x.f} g F</span></div>`;
      let h = lead ? `<p>${lead}</p>` : '';
      if (fresh.length) h += `<div class="log"><strong>✓ Logged${iso === localISO() ? '' : ' to ' + niceDate(iso).toLowerCase()}</strong>${fresh.map(row).join('')}<button class="btn btn-sm" onclick="undoFoods(this,'${iso}',[${ids.join()}])">Undo</button></div>`;
      if (dup.length) h += `<div class="log"><strong>Already logged, so not added again</strong>${dup.map(row).join('')}<button class="btn btn-sm" data-dup="${escapeHtml(JSON.stringify(dup))}" onclick="addDup(this,'${iso}')">I had it again, add</button></div>`;
      if (fresh.length) { const d = dayFood(iso); h += `<p>${leftTxt(d)}, protein ${d.p} of ${d.g.prot} g.</p>`; chime(); }
      say('ai', h, `Logged: ${fresh.map(x => x.name).join(', ') || 'nothing new'}`);
    }
    function settleMsg(btn, text) { const el = btn.closest('.msg'), i = [...$('coachChatFeed').children].indexOf(el); btn.outerHTML = `<small>${text}</small>`; if (chat[i]) { chat[i].html = el.innerHTML; saveChat(); } }
    function undoFoods(btn, iso, ids) { const logs = loadDietLogs(), s = new Set(ids); logs[iso] = (logs[iso] || []).filter(e => !s.has(e.entryId)); put(DIET_LOGS_KEY, logs); settleMsg(btn, 'Undone'); renderCoachTab(); }
    function addDup(btn, iso) { const L = JSON.parse(btn.dataset.dup); settleMsg(btn, 'Added again'); addFoods(L, iso, '', true); }
    const GEMINI_MODELS = ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3-flash-preview'];
    async function askGemini(parts,override) {
      const key = override || (sessionStorage.getItem(GEMINI_KEY_STORE) || '').trim(); let last = 'no answer';
      const models = [localStorage.getItem(GEMINI_MODEL_CACHE), ...GEMINI_MODELS].filter((v, i, a) => v && a.indexOf(v) === i);
      for (const m of models) {
        try {
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ parts }] }) });
          const j = await r.json(), t = (j?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
          if (r.ok && t) { localStorage.setItem(GEMINI_MODEL_CACHE, m); return { ok: true, text: t, model: m }; }
          last = j?.error?.message || `error ${r.status}`; if (r.status === 429 || /API key/i.test(last)) break;
        } catch (e) { last = 'no connection'; break; }
      }
      return { ok: false, error: last };
    }
    var callGeminiSmart = (key, text) => askGemini([{ text }]);
    function cleanFoods(list) {
      return (Array.isArray(list) ? list : []).slice(0, 25).map(x => ({ meal: MEALS.includes(x.meal) ? x.meal : mealNow(), name: String(x.name || '').trim().slice(0, 60), unit: String(x.unit || '1 serving').slice(0, 40), kcal: Math.round(cap(x.kcal, 0, 3000)), p: +cap(x.p, 0, 250).toFixed(1), c: +cap(x.c, 0, 500).toFixed(1), f: +cap(x.f, 0, 250).toFixed(1) })).filter(x => x.name && x.kcal > 0);
    }
    function setSore(groups, on) { let m = {}; try { m = JSON.parse(localStorage.getItem(SORE_KEY) || '{}'); } catch {} (Array.isArray(groups) ? groups : []).filter(g => GROUPS.includes(g)).forEach(g => { if (on) m[g] = Date.now() + 48 * 36e5; else delete m[g]; }); put(SORE_KEY, m); }
    function coachPrompt(q) {
      const t = localISO(), y = isoPlus(t, -1), mp = buildDeterministicMorningPlan(), g = loadDietGoal(), bm = loadBodyMetrics()[0], g1 = loadHabits()[t] || {};
      return `You are the food logger and coach inside an Indian fitness app. Reply to the user's message using the data below. Time: ${new Date().toLocaleString('en-IN')}.
PROFILE AND CHECK-IN: ${JSON.stringify([preferences(),todayCheck()])}. Recent weight trend: ${JSON.stringify(loadBodyMetrics().slice(0,5))}.
DAILY GOAL: ${g.kcal} kcal, protein ${g.prot}g, carbs ${g.carb}g, fat ${g.fat}g. Weight ${state.config.weightKg} kg${bm && bm.waist ? `, waist ${bm.waist} in` : ''}.
FOOD TODAY (already logged): ${foodText(t)}
EXERCISE COMPLETED TODAY (from the app): ${workText(t)}. Water ${g1.water || 0}/8.
FOOD YESTERDAY: ${foodText(y)}. EXERCISE YESTERDAY: ${workText(y)}
TODAY'S PLAN: ${mp.title}, ${mp.mins} min. ${mp.reason}
MUSCLE RECOVERY %: ${JSON.stringify(morningRecovery())}
RECENT CHAT: ${chat.slice(-7, -1).map(m => `${m.who}: ${m.text}`).join(' | ') || 'none'}
USER MESSAGE: ${JSON.stringify(q)}
Rules:
- "food": only food or drink the user says they actually ate or drank in this message (or shows in a photo). Questions, plans and suggestions are never food. Do not repeat items already logged unless they say they had more. Split mixed dishes into items, use the stated quantities and realistic home-cooked Indian portions, and set the meal from the text or the time.
- "day": "yesterday" only if they say so, otherwise "today".
- Exercise is never logged here. If they say they did a workout that is not in the completed list, tell them to tap Completed on Today.
- "sore": muscle groups they say are sore, from ${GROUPS.join(', ')}. "notSore": groups they say are fine again.
- "reply": at most 60 plain words, specific to the data. If only logging food, one short useful sentence or "". Never suggest skipping meals or eating very little. For sharp, severe or lasting pain, tell them to stop and see a doctor.
Return ONLY JSON: {"food":[{"meal":"Breakfast|Lunch|Snacks|Dinner","name":"","unit":"","kcal":0,"p":0,"c":0,"f":0}],"day":"today","sore":[],"notSore":[],"reply":""}`;
    }
    const FOODY = /\b(ate|had|eaten|drank|breakfast|lunch|dinner|snacks?|egg|eggs|oml?ete?t?te?|omlet|upma|idl[iy]s?|dosas?|pesarattu|poha|rice|curd|curry|dal|pappu|sambar|rasam|chicken|fish|mutton|prawns?|paneer|chapati[s]?|rotis?|phulkas?|milk|tea|coffee|bananas?|biryani|chutney|pickle|sprouts|apple|peanuts|buttermilk|majjiga|ghee|bread|oats)\b/i;
    const ASKS = /\?\s*$|^(how|what|why|when|should|can|could|suggest|give|is|are|do|does|which|will|tell me)\b/i;
    const PARTS = { Shoulders: /shoulder/i, Chest: /chest/i, Lats: /\blats?\b/i, 'Upper Back': /neck|upper back|trap/i, Core: /\babs?\b|core|stomach muscle/i, Quads: /quad|thigh|\blegs?\b|knee/i, Glutes: /glute|hamstring|\bhips?\b/i };
    function offlineCoach(q) {
      const parts = Object.keys(PARTS).filter(k => PARTS[k].test(q));
      if (parts.length && /\b(fine now|better now|not sore|no longer|recovered)\b/i.test(q)) { setSore(parts, false); return say('ai', `Good. ${parts.join(' and ')} back in the plan.`); }
      if (parts.length && /\b(sore|pain|paining|tight|hurts?|stiff|ache)/i.test(q)) { setSore(parts, true); return say('ai', `Noted. I’ll keep hard ${parts.join(' and ').toLowerCase()} work out of your plan for 2 days. If the pain is sharp or lasts, stop and see a doctor.`); }
      if (FOODY.test(q) && !ASKS.test(q)) {
        const iso = /\byesterday\b/i.test(q) ? isoPlus(localISO(), -1) : localISO(); dietState.meal = mealNow();
        q = q.replace(/\b(\d+)\s*(?:boiled\s*)?eggs?\b(?!\s*(curry|bhurji|dosa|oml|rice|biryani))/gi, '$1 boiled egg');
        const t = q.replace(/\b(yesterday|today|tonight|this|i|also|just)\b/gi, ' ').replace(/\bfor (breakfast|lunch|snacks?|dinner)\b/gi, '').replace(/\b(ate|had|eaten|drank|took|with|some|an?)\b/gi, m => /with/i.test(m) ? ',' : ' ');
        const meal = MEALS.find(m => new RegExp('\\b' + m.replace(/s$/, ''), 'i').test(q)) || (/\bmorning\b/i.test(q) ? 'Breakfast' : /\bnight\b/i.test(q) ? 'Dinner' : null); if (meal) dietState.meal = meal;
        const many = MEALS.filter(m => new RegExp('\\b' + m.replace(/s$/, ''), 'i').test(q)).length > 1;
        const items = cleanFoods(offlineParseMultiItems(many ? q.replace(/\b(i|ate|had)\b/gi, ' ') : t)); if (items.length) return addFoods(items, iso, sessionStorage.getItem(GEMINI_KEY_STORE) ? 'Gemini didn’t answer, so these are estimates from the built-in food list.' : 'Estimated from the built-in food list. Add a free Gemini key in Settings for better accuracy.');
      }
      const d = dayFood(localISO()), gap = Math.max(0, d.g.prot - d.p), w = workText(localISO());
      if (/\b(eat|food|protein|dinner|lunch|breakfast|snack|day)\b/i.test(q)) return say('ai', `${leftTxt(d)}. Protein ${d.p} of ${d.g.prot} g. ${gap > 15 ? (d.f > d.g.fat ? 'Fat is already above target, so try dal, curd, sprouts, grilled chicken or fish.' : 'Good options: 3 eggs (about 19 g protein), or a katori of chicken or fish curry (about 25 g).') : 'Protein is on track.'}<br>Exercise today: ${escapeHtml(w)}.`);
      if (/\b(did|done|completed|finished|played|walked|ran)\b/i.test(q)) return say('ai', `Tap <b>Completed</b> on Today and I’ll count it. <button class="btn btn-sm" onclick="switchNav('activity')">Open Today</button>`);
      const mp = buildDeterministicMorningPlan(); return say('ai', `Today: <b>${escapeHtml(mp.title)}</b>, ${mp.mins} min. ${escapeHtml(mp.reason)}`);
    }
    async function sendCoachQuestion(photo) {
      const inp = $('coachChatInput'), q = inp.value.trim(); if ((!q && !photo) || coachBusy) return;
      inp.value = ''; say('me', (photo ? '📷 Meal photo<br>' : '') + escapeHtml(q), q || 'meal photo');
      const key = (sessionStorage.getItem(GEMINI_KEY_STORE) || '').trim();
      if (!key || !navigator.onLine) return photo ? say('ai', 'Reading a photo needs internet and a Gemini key (Settings). You can type the meal instead.') : offlineCoach(q);
      coachBusy = true; renderCoachTab();
      const parts = [{ text: coachPrompt(q || 'I ate the meal in this photo.') }]; if (photo) parts.push({ inlineData: { mimeType: 'image/jpeg', data: photo.split(',')[1] } });
      const out = await askGemini(parts); coachBusy = false; let r = null;
      if (out.ok) { try { r = JSON.parse(out.text.match(/\{[\s\S]*\}/)[0]); } catch {} }
      if (!r) { if (photo) return say('ai', `Gemini couldn’t read that (${escapeHtml(out.error || 'unclear answer')}). Please type the meal.`); return offlineCoach(q); }
      setSore(r.sore, true); setSore(r.notSore, false);
      const foods = cleanFoods(r.food), reply = escapeHtml(String(r.reply || '')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
      if (foods.length) reviewMeal(foods, r.day === 'yesterday' ? isoPlus(localISO(), -1) : localISO(), reply); else say('ai', reply || 'I didn’t find any food in that. Try “3 eggs and 1 glass milk”.', String(r.reply || ''));
    }
    async function coachPhoto(ev) { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (!f) return; try { sendCoachQuestion(await shrinkPhoto(f, 900)); } catch { toast('Could not open that photo.'); } }
    function shrinkPhoto(file, max) {
      return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onerror = no; im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.78)); }; im.src = u; });
    }
    // ----- Progress -----
    let cmpIdx = -1;
    const lineChart = pts => { const W = 320, v = pts.map(p => p.weight), mn = Math.min(...v) - 0.5, mx = Math.max(...v) + 0.5, X = i => 18 + i * (W - 36) / (pts.length - 1), Y = w => 74 - (w - mn) / (mx - mn) * 52, P = pts.map((p, i) => `${X(i)},${Y(p.weight)}`).join(' ');
      return `<svg viewBox="0 0 ${W} 96" width="100%" role="img" aria-label="Weight trend"><polyline points="${P}" fill="none" stroke="#10b981" stroke-width="2.5"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.weight)}" r="3.5" fill="#10b981"/>${i === 0 || i === pts.length - 1 ? `<text x="${X(i)}" y="${Y(p.weight) - 8}" font-size="11" font-weight="700" fill="currentColor" text-anchor="${i ? 'end' : 'start'}">${p.weight}</text><text x="${X(i)}" y="93" font-size="10" fill="#6b7280" text-anchor="${i ? 'end' : 'start'}">${new Date(p.isoDate + 'T12:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</text>` : ''}`).join('')}</svg>`; };
