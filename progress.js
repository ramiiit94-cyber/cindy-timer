    function weekInsight() {
      const t = localISO(), days = Array.from({ length: 7 }, (_, i) => isoPlus(t, -1 - i)), g = loadDietGoal(), F = days.map(dayFood).filter(d => d.kcal >= g.kcal * 0.45), wk = [t, ...days.slice(0, 6)].flatMap(dayWork), n = new Set(wk.map(h => h.isoDate)).size;
      if (!F.length) return { n, mins: Math.round(sum(wk, 'sec') / 60), kcal: 0, p: 0, txt: 'Log a full day of food to see your weekly pattern.' };
      const a = k => Math.round(sum(F, k) / F.length), k = a('kcal'), p = a('p'), f = a('f'), tips = [];
      if (p < g.prot * 0.85) tips.push(`Protein averages ${p} g, ${g.prot - p} g short. That is the best thing to fix next.`); if (f > g.fat * 1.15) tips.push(`Fat averages ${f} g against ${g.fat} g.`); if (k > g.kcal * 1.08) tips.push(`Calories average ${fmt(k)}, above your ${fmt(g.kcal)} goal.`); if (k < g.kcal * 0.75) tips.push(`You are averaging only ${fmt(k)} kcal. Eating closer to ${fmt(g.kcal)} will help recovery.`);
      return { n, mins: Math.round(sum(wk, 'sec') / 60), kcal: k, p, txt: (tips.slice(0, 2).join(' ') || 'Food is close to target on average. Keep going.') + (F.length < 5 ? ` Based on ${F.length} fully logged day${F.length > 1 ? 's' : ''}.` : '') };
    }
    function renderBodyTab() {
      const w = weekInsight(), bm = loadBodyMetrics(), last = bm[0], pts = bm.slice(0, 12).reverse(), rec = computeMuscleRecovery(), hist = loadHistory(), best = Math.max(0, ...hist.map(h => h.rounds || 0));
      soreGroups().forEach(g => { rec[g] = Math.min(rec[g], 40); });
      const low = GROUPS.filter(g => rec[g] < 60), mid = GROUPS.filter(g => rec[g] >= 60 && rec[g] < 85), scans = loadBodyScans(), ph = scans[0], base = scans[cmpIdx > 0 && scans[cmpIdx] ? cmpIdx : scans.length - 1];
      if (!anatBodyData) loadRealAnatBody();
      const kpi = (v, l) => `<div class="kpi-box"><div class="v">${v}</div><div class="l">${l}</div></div>`;
      const shot = (s, l) => `<div class="shot"><img src="${s.img}" alt="${l} photo"><small>${escapeHtml(niceDate(s.isoDate))}<br>${s.weight} kg${s.waist ? ` · ${s.waist} in` : ''}</small></div>`;
      $('bodyBody').innerHTML = `
        <div class="card"><div class="card-hdr"><h3>Last 7 days</h3></div><div class="kpi-3">${kpi(w.n, 'Days trained')}${kpi(w.kcal ? fmt(w.kcal) : '–', 'Avg kcal')}${kpi(w.p ? w.p + ' g' : '–', 'Avg protein')}</div><p class="lead">${w.txt}</p></div>
        <div class="card"><div class="card-hdr"><h3>Weight & waist</h3><span>${last ? `<b>${last.weight}</b> kg${last.waist ? ` · <b>${last.waist}</b> in` : ''}` : ''}</span></div>${pts.length > 1 ? lineChart(pts) : '<p class="lead">Add your weight once a week to see the trend.</p>'}
          <div class="wrow"><input type="number" step="0.1" inputmode="decimal" id="inpWeightKg" class="inp" placeholder="Weight, kg" aria-label="Weight in kg"><input type="number" step="0.1" inputmode="decimal" id="inpWaistIn" class="inp" placeholder="Waist, in" aria-label="Waist in inches"><button class="btn btn-accent" onclick="logBodyMetrics()">Save</button></div></div>
        <div class="card"><div class="card-hdr"><h3>Muscle recovery</h3></div>${anatBodyData ? `<div class="body-hero-grid">${renderRealAnatSvg('front', rec)}${renderRealAnatSvg('back', rec)}</div>` : `<div class="chips">${GROUPS.map(g => `<span class="pill">${g} ${rec[g]}%</span>`).join('')}</div>`}
          <div class="muscle-tap-pill" id="muscleTapPill"></div><p class="lead">${low.length ? `<b>${low.join(', ')}</b> need rest. ` : ''}${mid.length ? `${mid.join(', ')} recovering. ` : ''}${low.length || mid.length ? 'Your plan works around this.' : 'Everything is recovered.'} <small>Estimated from completed workouts.</small></p></div>
        <div class="card"><div class="card-hdr"><h3>Progress photos</h3><label class="btn btn-accent btn-sm">+ Add photo<input type="file" accept="image/*" hidden onchange="addProgressPhoto(event)"></label></div>
          ${ph ? `<div class="shots">${scans.length > 1 ? shot(base, 'Earlier') : ''}${shot(ph, 'Latest')}</div>${scans.length > 1 ? `<div class="thumbs">${scans.map((s, i) => `<div><img src="${s.img}" alt="${escapeHtml(niceDate(s.isoDate))}" class="${s === base ? 'on' : ''}" onclick="cmpIdx=${i};renderBodyTab()"></div>`).join('')}</div>` : ''}<div class="row2">${scans.length > 1 ? '<button class="btn btn-sm" onclick="comparePhotos()">Compare with Gemini</button>' : ''}<button class="btn btn-sm" onclick="deletePhoto()">Delete latest</button></div><p class="lead" id="photoNote"></p>` : '<p class="lead">Take one every 2 weeks: same place, same light, same distance.</p>'}<p class="lead"><small>Photos stay on this phone unless you tap Compare with Gemini.</small></p></div>
        <div class="card"><div class="card-hdr"><h3>Workouts</h3><span>${best ? `Best Cindy: <b>${best}</b> rounds` : ''}</span></div>${hist.length ? hist.slice(0, 8).map(h => `<div class="grp">${niceDate(h.isoDate)}</div>${workRow(h)}`).join('').replace(/(<div class="grp">([^<]*)<\/div>)(?=[\s\S]*)/g, (m, a, d, o, s) => s.lastIndexOf(`<div class="grp">${d}</div>`, o - 1) >= 0 ? '' : a) + '<button class="btn btn-block" onclick="downloadWeeklyShareCardPNG()">Share weekly card</button>' : '<p class="lead">Completed workouts appear here.</p>'}</div>`;
    }
    function logBodyMetrics() {
      const w = parseFloat($('inpWeightKg').value), wst = parseFloat($('inpWaistIn').value), okW = w >= 30 && w <= 250, okS = wst >= 15 && wst <= 80;
      if (!okW && !okS) return toast('Enter your weight in kg or waist in inches.');
      saveMetric(okW ? w : null, okS ? wst : null); chime(); renderBodyTab();
    }
    function saveMetric(w, wst) {
      const t = localISO(), L = loadBodyMetrics(), prev = L[0] || { weight: state.config.weightKg || 72, waist: null };
      put(BODY_METRICS_KEY, [{ isoDate: t, weight: w || prev.weight, waist: wst || prev.waist }, ...L.filter(x => x.isoDate !== t)].slice(0, 120));
      if (w) { state.config.weightKg = w; put(CFG_KEY, state.config); }
    }
    async function addProgressPhoto(ev) {
      const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (!f) return;
      try { const img = await shrinkPhoto(f, 640), m = loadBodyMetrics()[0] || {}; if (await put(BODY_SCANS_KEY, [{ id: Date.now(), isoDate: localISO(), img, weight: m.weight || state.config.weightKg, waist: m.waist || null }, ...loadBodyScans()])) { cmpIdx = -1; renderBodyTab(); toast('Photo saved on this phone.'); } } catch { toast('Could not open that photo.'); }
    }
    async function deletePhoto() { if (!confirm('Delete the latest photo? This cannot be undone.')) return; await put(BODY_SCANS_KEY, loadBodyScans().slice(1)); cmpIdx = -1; renderBodyTab(); }
    async function comparePhotos() {
      const S = loadBodyScans(), a = S[cmpIdx > 0 && S[cmpIdx] ? cmpIdx : S.length - 1], b = S[0];
      if (!(localStorage.getItem(GEMINI_KEY_STORE) || '').trim() || !navigator.onLine) return toast('This needs internet and a Gemini key in Settings.');
      if (!confirm('Send these two photos to Google Gemini to compare them?')) return;
      $('photoNote').textContent = 'Comparing…';
      const pic = s => ({ inlineData: { mimeType: 'image/jpeg', data: s.img.split(',')[1] } });
      const out = await askGemini([{ text: `Two fitness progress photos: first from ${a.isoDate} (${a.weight} kg), second from ${b.isoDate} (${b.weight} kg). In at most 60 plain words, describe only clear visible differences in posture and shape, respectfully. Give no scores, percentages, measurements or body-fat guesses. If lighting, pose, distance or clothing differ, or there is no clear change, say so honestly.` }, pic(a), pic(b)]);
      if ($('photoNote')) $('photoNote').textContent = out.ok ? out.text.trim() : `Gemini could not compare them (${out.error}).`;
    }
    // ----- Settings, setup, backup -----
    function openSettings() {
      const c = state.config, g = loadDietGoal(); [['cfgPull', c.pull], ['cfgPush', c.push], ['cfgSquat', c.squat], ['cfgRest', c.rest]].forEach(([i, v]) => { $(i).textContent = v; });
      $('goalKcal').value = g.kcal; $('goalProt').value = g.prot; $('goalFat').value = g.fat; $('inpGeminiKey').value = localStorage.getItem(GEMINI_KEY_STORE) || '';
      $('geminiKeyStatus').textContent=$('inpGeminiKey').value?'Saved · automatic when online':'Enter once and tap Save.'
      $('settingsSheet').classList.add('open');
    }
    function saveGoals() {
      const kcal = Math.round(cap($('goalKcal').value, 1200, 5000)), prot = Math.round(cap($('goalProt').value, 30, 300)), fat = Math.round(cap($('goalFat').value, 20, 200));
      put(DIET_GOAL_KEY, { kcal, prot, fat, carb: Math.max(50, Math.round((kcal - prot * 4 - fat * 9) / 4)) }); openSettings(); renderActivityTab(); toast('Goals saved.');
    }
    function applyQuickSetup() {
      const kcal = Math.round(cap($('qsKcal').value || 1800, 1200, 5000)), prot = Math.round(cap($('qsProt').value || 110, 30, 300)), fat = Math.round(kcal * 0.275 / 9);
      saveMetric(cap($('qsWeight').value || 72, 30, 250), null); put(DIET_GOAL_KEY, { kcal, prot, fat, carb: Math.max(50, Math.round((kcal - prot * 4 - fat * 9) / 4)) });
      localStorage.setItem(QS_DONE_KEY, '1'); checkQuickSetupCard(); renderActivityTab();
    }
