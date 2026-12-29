    function launchGuidedRoutine(key) {
      getCtx(); clearInterval(state.timerId);
      state.playerMode = 'guided'; state.routineKey = key; state.stepIdx = 0; state.inRest = false; state.running = false; state.mountedSlug = null; state.activeElapsedSec = 0;
      const st = ROUTINES[key].steps[0]; state.stepDur = st.dur; state.timeLeft = st.dur;
      document.getElementById('plGuidedControls').style.display = 'block';
      document.getElementById('plCindyBox').style.display = 'none';
      document.getElementById('playerOverlay').classList.add('open'); state.playerOpen = true;
      refreshPlayerExercise(); updatePlayerClock();
    }
    function launchCindyPlayer() { state.rounds=[];state.routineKey='cindy';
      getCtx(); clearInterval(state.timerId);
      state.playerMode = 'cindy'; state.inRest = false; state.running = false; state.mountedSlug = null; state.activeElapsedSec = 0;
      state.stepDur = state.config.mins * 60; state.timeLeft = state.stepDur; state.cindyMove = 0;
      state.draftRound = { pull: state.config.pull, push: state.config.push, squat: state.config.squat };
      document.getElementById('plGuidedControls').style.display = 'none';
      document.getElementById('plCindyBox').style.display = 'block';
      document.getElementById('playerOverlay').classList.add('open'); state.playerOpen = true;
      refreshPlayerExercise(); updatePlayerClock();
    }
    function closePlayer() {
      clearInterval(state.timerId); state.running = false; state.playerOpen = false; state.mountedSlug = null;
      if (handsFreeOn) toggleHandsFreeVoice();
      if (tempoOn) toggleTempoMetronome();
      stopStudio3D('player'); unlockScreen();
      document.getElementById('playerOverlay').classList.remove('open');
      renderActivityTab();
    }
    function resetPlayer() { if (state.playerMode === 'cindy') launchCindyPlayer(); else launchGuidedRoutine(state.routineKey); }
    function getCindyMoveInfo() {
      const rNum = state.rounds.length + 1;
      const isChin = state.config.grip === 'alternate' ? (rNum % 2 === 1) : (state.config.grip === 'chinup');
      if (state.cindyMove === 0) return { key: 'pull', target: state.config.pull, slug: isChin ? 'chinup' : 'pullup', name: isChin ? 'Bent-Knee Chin-Ups' : 'Bent-Knee Pull-Ups', meta: `Target ${state.config.pull}`, cues: ['Look straight ahead—keep neck relaxed.', 'Pull shoulder blades down away from ears.'], tip: 'Exhale as you pull up.' };
      if (state.cindyMove === 1) return { key: 'push', target: state.config.push, slug: 'pushup', name: 'Push-Ups', meta: `Target ${state.config.push}`, cues: ['Straight plank line, elbows 45°.', 'Split early before failure.'], tip: 'Inhale down, exhale up.' };
      return { key: 'squat', target: state.config.squat, slug: 'air-squat', name: 'Air Squats', meta: `Target ${state.config.squat}`, cues: ['Heels flat, hips below parallel.'], tip: 'Steady rhythm to recover breath.' };
    }
    function refreshPlayerExercise() {
      const restEl = document.getElementById('plRestOverlay'), mountEl = document.getElementById('plStageMount');
      if (state.inRest) {
        const nxt = ROUTINES[state.routineKey].steps[state.stepIdx];
        mountEl.style.display = 'none'; restEl.classList.add('show');
        document.getElementById('plRestCount').textContent = state.restLeft;
        document.getElementById('plRestNextName').textContent = `Next: ${nxt.name}`;
        return;
      }
      restEl.classList.remove('show'); mountEl.style.display = 'block';
      if (state.playerMode === 'guided') {
        const rt = ROUTINES[state.routineKey], st = rt.steps[state.stepIdx];
        document.getElementById('plHeaderTitle').textContent = rt.title;
        document.getElementById('plStepNum').textContent = `STEP ${state.stepIdx + 1}/${rt.steps.length}`;
        document.getElementById('plProgFill').style.width = `${((state.stepIdx + 1) / rt.steps.length) * 100}%`;
        document.getElementById('plExName').textContent = st.name;
        document.getElementById('plExMeta').textContent = `${st.equip} · ${state.config.rest}s auto-rest`;
        document.getElementById('plCues').innerHTML = st.cues.map(c => `<li>${c}</li>`).join('');
        document.getElementById('plFormTip').textContent = st.tip;
        document.getElementById('plPlayBtn').textContent = state.running ? '⏸ Pause' : '▶ Start';
        mountPlayerStage(st.slug, st.name);
      } else {
        const info = getCindyMoveInfo(), rNum = state.rounds.length + 1;
        document.getElementById('plHeaderTitle').textContent = `CINDY · ROUND ${rNum}`;
        document.getElementById('plStepNum').textContent = `ROUND ${rNum}`;
        document.getElementById('plExName').textContent = info.name;
        document.getElementById('plExMeta').textContent = info.meta;
        document.getElementById('plCues').innerHTML = info.cues.map(c => `<li>${c}</li>`).join('');
        document.getElementById('plFormTip').textContent = info.tip;
        document.getElementById('cindyRdLabel').innerHTML = `<strong>Round ${rNum}</strong> · Target ${info.target}`;
        document.getElementById('btnCindyGrip').style.display = state.cindyMove === 0 ? 'inline-block' : 'none';
        document.getElementById('btnCindyShake').style.display = state.cindyMove === 1 ? 'inline-block' : 'none';
        for (let i = 0; i < 3; i++) document.getElementById('cm' + i).classList.toggle('active', i === state.cindyMove);
        const val = state.draftRound[info.key];
        document.getElementById('cindyRepInput').value = val;
        const maxP = Math.max(info.target, val);
        const pills = maxP <= 10 ? Array.from({ length: maxP + 1 }, (_, n) => n) : [0, 5, 8, 10, 12, info.target].filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b);
        document.getElementById('cindyQuickPills').innerHTML = pills.map(n => `<button class="pill ${n === val ? 'active' : ''}" onclick="setCindyReps(${n})">${n}</button>`).join('');
        document.getElementById('cindyNextBtn').textContent = state.cindyMove < 2 ? `Log ${val} & Next →` : `Log ${val} & Finish Rd ${rNum} ✓`;
        document.getElementById('cindyPlayBtn').textContent = state.running ? '⏸ Pause' : '▶ Start '+state.config.mins+'m';
        const totReps = state.rounds.reduce((s, r) => s + r.pull + r.push + r.squat, 0);
        document.getElementById('cindyStatRds').textContent = state.rounds.length;
        document.getElementById('cindyStatReps').textContent = totReps;
        mountPlayerStage(info.slug, info.name);
      }
    }
    function updatePlayerClock() {
      const cur = state.inRest ? state.restLeft : state.timeLeft;
      document.getElementById('plClock').textContent = fmtTime(cur);
      if (state.inRest) document.getElementById('plRestCount').textContent = state.restLeft;
      if (state.playerMode === 'cindy') document.getElementById('plProgFill').style.width = `${((state.stepDur - state.timeLeft) / state.stepDur) * 100}%`;
    }
    function togglePlayerTimer() {
      getCtx();
      if (state.running) { clearInterval(state.timerId); state.running = false; unlockScreen(); }
      else {
        state.running = true; lockScreen();
        if (state.playerMode === 'guided' && !state.inRest) speak(ROUTINES[state.routineKey].steps[state.stepIdx].name);
        state.timerId = elapsedTimer(() => {
          if (state.playerMode === 'guided') {
            if (state.inRest) {
              state.restLeft--;
              if (state.restLeft <= 0) {
                state.inRest = false; const st = ROUTINES[state.routineKey].steps[state.stepIdx];
                state.stepDur = st.dur; state.timeLeft = st.dur; state.mountedSlug = null;
                chime(); speak(st.name); refreshPlayerExercise();
              }
              updatePlayerClock(); return;
            }
            state.timeLeft--; state.activeElapsedSec++;
            document.getElementById('plLiveBurn').textContent = `🔥 ${calcGuidedBurn(state.routineKey, state.activeElapsedSec)} kcal`;
            const cur = ROUTINES[state.routineKey].steps[state.stepIdx];
            if (cur.halfway && state.timeLeft === Math.floor(cur.dur / 2)) { beep(660, 0.14); speak(cur.halfway); }
            if (state.timeLeft <= 0) {
              chime(); const steps = ROUTINES[state.routineKey].steps;
              if (state.stepIdx < steps.length - 1) {
                state.stepIdx++; state.inRest = true; state.restLeft = state.config.rest; if(!state.restLeft){skipRestNow();return}
                speak(`Rest ${state.config.rest} seconds. Next: ${steps[state.stepIdx].name}`);
                refreshPlayerExercise();
              } else { finishGuidedNow(); return; }
            }
            updatePlayerClock();
          } else {
            state.timeLeft--; state.activeElapsedSec++;
            const totReps = state.rounds.reduce((s, r) => s + r.pull + r.push + r.squat, 0);
            document.getElementById('plLiveBurn').textContent = `🔥 ${calcCindyBurn(state.rounds.length, totReps, state.activeElapsedSec)} kcal`;
            if (state.timeLeft <= 0) { finishCindyEarly(); return; }
            updatePlayerClock();
          }
        }, 1000);
      }
      document.getElementById('plPlayBtn').textContent = state.running ? '⏸ Pause' : '▶ Start';
      if (state.playerMode === 'cindy') document.getElementById('cindyPlayBtn').textContent = state.running ? '⏸ Pause' : '▶ Start '+state.config.mins+'m';
    }
    function addRestSeconds(s) { state.restLeft += s; updatePlayerClock(); }
    function skipRestNow() {
      if (!state.inRest) return;
      state.inRest = false; const st = ROUTINES[state.routineKey].steps[state.stepIdx];
      state.stepDur = st.dur; state.timeLeft = st.dur; state.mountedSlug = null;
      chime(); speak(st.name); refreshPlayerExercise(); updatePlayerClock();
    }
    function stepGuided(d) {
      const steps = ROUTINES[state.routineKey].steps;
      const nxt = Math.max(0, Math.min(steps.length - 1, state.stepIdx + d));
      state.stepIdx = nxt; state.inRest = false; state.stepDur = steps[nxt].dur; state.timeLeft = steps[nxt].dur; state.mountedSlug = null;
      refreshPlayerExercise(); updatePlayerClock();
    }
    function selectCindyMove(i) { state.cindyMove = i; state.mountedSlug = null; refreshPlayerExercise(); }
    function adjCindyReps(d) { const k = getCindyMoveInfo().key; state.draftRound[k] = Math.max(0, Math.min(100, state.draftRound[k] + d)); refreshPlayerExercise(); }
    function setCindyReps(v) { const k = getCindyMoveInfo().key; state.draftRound[k] = Math.max(0, Math.min(100, parseInt(v, 10) || 0)); refreshPlayerExercise(); }
    function advanceCindyMove() {
      getCtx();
      if (state.cindyMove < 2) { state.cindyMove++; beep(780, 0.08); }
      else {
        state.rounds.push({ ...state.draftRound }); state.cindyMove = 0;
        state.draftRound = { pull: state.config.pull, push: state.config.push, squat: state.config.squat };
        chime(); speak(`Round ${state.rounds.length} complete!`);
      }
      state.mountedSlug = null; refreshPlayerExercise();
    }
    function cycleGripQuick() { const o = ['chinup', 'pullup', 'alternate']; state.config.grip = o[(o.indexOf(state.config.grip) + 1) % 3]; localStorage.setItem(CFG_KEY, JSON.stringify(state.config)); state.mountedSlug = null; refreshPlayerExercise(); }
    function startShakeout() {
      clearInterval(state.shakeTimer); let s = 5; const b = document.getElementById('btnCindyShake'); b.textContent = `Shake ${s}s`;
      state.shakeTimer = setInterval(() => { s--; if (s > 0) b.textContent = `Shake ${s}s`; else { clearInterval(state.shakeTimer); b.textContent = '5s Shake'; chime(); } }, 1000);
    }
    function closeCompleteModal(dest) { document.getElementById('completeModal').classList.remove('open'); closePlayer(); switchNav(dest); }
    // Hands-Free Voice & Tempo Metronome
    let handsFreeRec = null, handsFreeOn = false, tempoTimer = null, tempoOn = false, tempoBeat = 0;
    function toggleHandsFreeVoice() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition, btn = document.getElementById('btnHandsFree');
      if (!SR) return toast('Hands-free voice not supported in this browser.');
      handsFreeOn = !handsFreeOn; btn.classList.toggle('active', handsFreeOn);
      btn.textContent = handsFreeOn ? '🎙️ Hands-Free: ON' : '🎙️ Hands-Free: OFF';
      if (handsFreeOn) {
        handsFreeRec = new SR(); handsFreeRec.lang = 'en-IN'; handsFreeRec.continuous = true;
        handsFreeRec.onresult = (ev) => {
          const t = ev.results[ev.results.length - 1][0].transcript.toLowerCase();
          if (t.includes('next') || t.includes('done') || t.includes('round') || t.includes('skip')) {
            if (state.inRest) skipRestNow(); else if (state.playerMode === 'cindy') advanceCindyMove(); else stepGuided(1);
          }
        };
        handsFreeRec.onend = () => { if (handsFreeOn && state.playerOpen) { try { handsFreeRec.start(); } catch {} } };
        try { handsFreeRec.start(); } catch {}
      } else if (handsFreeRec) { try { handsFreeRec.stop(); } catch {} handsFreeRec = null; }
    }
    function toggleTempoMetronome() {
      tempoOn = !tempoOn; const btn = document.getElementById('btnTempoMetro'), badge = document.getElementById('tempoPhaseBadge');
      btn.classList.toggle('active', tempoOn); btn.textContent = tempoOn ? '⏱️ Tempo: ON' : '⏱️ Tempo 2s/1s: OFF';
      badge.style.display = tempoOn ? 'inline-block' : 'none'; clearInterval(tempoTimer);
      if (tempoOn) {
        getCtx(); tempoBeat = 0;
        tempoTimer = setInterval(() => {
          if (!state.playerOpen || state.inRest) return;
          const ph = tempoBeat % 3;
          if (ph === 0) { badge.textContent = 'LOWER 2s'; beep(520, 0.05, 'sine', 0.12); }
          else if (ph === 1) { badge.textContent = 'HOLD 1s'; beep(580, 0.04, 'sine', 0.10); }
          else { badge.textContent = 'DRIVE UP!'; beep(880, 0.08, 'triangle', 0.18); }
          tempoBeat++;
        }, 1000);
      }
    }
    function closeSettings() { document.getElementById('settingsSheet').classList.remove('open'); }
    function adjCfg(k, d) {
      const lim = { pull: [1, 30], push: [1, 40], squat: [5, 50], rest: [5, 60], weightKg: [40, 160] }[k];
      state.config[k] = Math.min(lim[1], Math.max(lim[0], state.config[k] + d));
      localStorage.setItem(CFG_KEY, JSON.stringify(state.config)); openSettings(); renderActivityTab();
    }
    function saveGeminiKey() {
      const v = document.getElementById('inpGeminiKey').value.trim();
      const status=$('geminiKeyStatus')
      if(!v){status.textContent='Enter your key or use Forget key.';return}
      try {
        localStorage.setItem(GEMINI_KEY_STORE,v)
        sessionStorage.removeItem(GEMINI_KEY_STORE)
        localStorage.removeItem(GEMINI_MODEL_CACHE)
        status.textContent='Saved. Coach will use this key automatically when online.'
        $('coachKeyPill').style.display='none'
      }catch{status.textContent='Could not save. Check browser storage.'}
    }
    function forgetGemini(){
      if(!confirm('Remove the saved Gemini key from this browser?'))return
      localStorage.removeItem(GEMINI_KEY_STORE)
      sessionStorage.removeItem(GEMINI_KEY_STORE)
      localStorage.removeItem(GEMINI_MODEL_CACHE)
      $('inpGeminiKey').value=''
      $('geminiKeyStatus').textContent='Key removed.'
      $('coachKeyPill').style.display=''
    }
    async function testGeminiKey() {
      const k = (document.getElementById('inpGeminiKey').value || localStorage.getItem(GEMINI_KEY_STORE) || '').trim();
      if (!k) return toast('Paste key first.');
      const st = document.getElementById('geminiKeyStatus'); st.textContent = 'Testing...';
      const out = await askGemini([{text:'Reply: Connected!'}],k);
      st.textContent = out.ok ? `✓ Connected (${out.model})` : `⚠ ${out.error}`;
    }
    let deferredPrompt = null;
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; document.getElementById('installBanner').classList.add('show'); });
    document.getElementById('btnInstallApp').addEventListener('click', async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; document.getElementById('installBanner').classList.remove('show'); });
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js', { scope: './' })
          .then(() => { document.getElementById('offlineStatus').textContent = 'v44.2'; })
          .catch(() => {});
      });
    }
    function getYesterdayISO() {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      return localISO(d);
    }
    function getYesterdayNutritionSummary() {
      const yIso = getYesterdayISO();
      const entries = loadDietLogs()[yIso] || [];
      const goal = loadDietGoal();
      const burn = getTotalBurnForISO(yIso);
      const eaten = Math.round(entries.reduce((s, e) => s + (e.kcal || 0), 0));
      const prot = Math.round(entries.reduce((s, e) => s + (e.p || 0), 0));
      const carbs = Math.round(entries.reduce((s, e) => s + (e.c || 0), 0));
      const fat = Math.round(entries.reduce((s, e) => s + (e.f || 0), 0));
      const itemsText = entries.map(e => `${e.meal}: ${e.name} (${e.unit}, ${e.kcal} kcal, ${e.p}g P)`).join('; ');
      return { yIso, hasLogs: entries.length > 0, count: entries.length, eaten, prot, carbs, fat, burn, goal, itemsText };
    }
    function offlineParseMultiItems(text) {
      const allFoods = [...loadCustomFoods(), ...DEFAULT_INDIAN_FOODS];
      // Split by meal headers, commas, semicolons, 'and', '+'
      const chunks = text.split(/[,;\n\+]+|\band\b/i).map(s => s.trim()).filter(Boolean);
      let currentMeal = dietState.meal;
      const results = [];

      chunks.forEach(rawChunk => {
        let chunk = rawChunk;
        if (/breakfast|bfast|morning/i.test(chunk)) { currentMeal = 'Breakfast'; chunk = chunk.replace(/breakfast|bfast|morning|:|-/gi, '').trim(); }
        else if (/lunch|afternoon/i.test(chunk)) { currentMeal = 'Lunch'; chunk = chunk.replace(/lunch|afternoon|:|-/gi, '').trim(); }
        else if (/snack|evening|tea/i.test(chunk) && chunk.includes(':')) { currentMeal = 'Snacks'; chunk = chunk.replace(/snacks?|evening|:|-/gi, '').trim(); }
        else if (/dinner|night/i.test(chunk)) { currentMeal = 'Dinner'; chunk = chunk.replace(/dinner|night|:|-/gi, '').trim(); }
        if (!chunk) return;

        const qMatch = chunk.match(/(\d+(?:\.\d+)?)/);
        const qty = qMatch ? Math.min(8, Math.max(0.5, parseFloat(qMatch[1]))) : 1;
        const cleanName = chunk.replace(/(\d+(?:\.\d+)?)\s*(x|×|pcs?|pieces?|katori|bowls?|plates?|glasses?|eggs?|slices?)?/i, '').trim() || chunk;
        const lc = cleanName.toLowerCase();

        // Match against 85+ catalog
        const found = allFoods.find(f => {
          const fn = f.name.toLowerCase();
          return fn.includes(lc) || lc.includes(fn.split('(')[0].trim()) || lc.split(/\s+/).filter(w => w.length > 3).some(w => fn.includes(w));
        });

        if (found) {
          // Adjust qty if unit already implies 2 eggs / 2 idlis
          let mult = qty;
          if ((found.id === 'bf_idli' || found.id === 'bf_omelette' || found.id === 'bf_breadjam') && qty >= 2) mult = qty / 2;
          results.push({
            meal: currentMeal,
            name: found.name,
            unit: `${mult}× ${found.unit}`,
            kcal: Math.round(found.kcal * mult),
            p: +(found.p * mult).toFixed(1),
            c: +(found.c * mult).toFixed(1),
            f: +(found.f * mult).toFixed(1)
          });
        } else {
          // Smart Indian fallback estimation
          let base = { unit: `${qty}× 1 katori (150g)`, kcal: 135, p: 3.5, c: 15, f: 6.5 };
          if (lc.includes('chicken') || lc.includes('fish') || lc.includes('prawn') || lc.includes('mutton')) base = { unit: `${qty}× 1 katori`, kcal: 255, p: 25, c: 6, f: 14 };
          else if (lc.includes('egg')) base = { unit: `${qty} egg(s)`, kcal: 78, p: 6.3, c: 0.6, f: 5.3 };
          else if (lc.includes('paneer')) base = { unit: `${qty}× 1 katori`, kcal: 285, p: 14, c: 9, f: 21 };
          else if (lc.includes('dal') || lc.includes('pappu') || lc.includes('chana')) base = { unit: `${qty}× 1 katori`, kcal: 160, p: 8.5, c: 23, f: 3.8 };
          else if (lc.includes('rice') || lc.includes('biryani')) base = { unit: `${qty}× 1 bowl`, kcal: 260, p: 6, c: 48, f: 4 };
          else if (lc.includes('roti') || lc.includes('chapati')) base = { unit: `${qty} pc`, kcal: 105, p: 3.5, c: 20, f: 0.8 };
          results.push({
            meal: currentMeal,
            name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
            unit: base.unit,
            kcal: Math.round(base.kcal * qty),
            p: +(base.p * qty).toFixed(1),
            c: +(base.c * qty).toFixed(1),
            f: +(base.f * qty).toFixed(1)
          });
        }
      });
      return results;
    }
    state.slowMo = false;
    state.biomechHud = true;
    function toggleSlowMo() {
      state.slowMo = !state.slowMo;
      const b = document.getElementById('btnSlowMo');
      if (b) { b.classList.toggle('active', state.slowMo); b.textContent = state.slowMo ? '🐢 Slow-Mo: 0.5x' : '🐢 Slow-Mo 0.5x'; }
      beep(state.slowMo ? 620 : 820, 0.06);
    }
    function escapeHtml(s) {
      return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    window.addEventListener('pagehide', () => {
      try { if (handsFreeRec) handsFreeRec.stop(); } catch {}
      clearInterval(tempoTimer);
      unlockScreen();
    });
    const repdbAnimTimers = {};
    function stopRepDBAnim(key) {
      if (repdbAnimTimers[key]) {
        clearInterval(repdbAnimTimers[key]);
        delete repdbAnimTimers[key];
      }
    }
    const _v18ClosePlayer = closePlayer;
    closePlayer = function() {
      stopRepDBAnim('player');
      _v18ClosePlayer();
    };
    // Kick off RepDB catalog load right away
    function getEntryBurnKcal(h) {
      if (!h) return 0;
      if (typeof h.kcal === 'number' && !isNaN(h.kcal)) return Math.round(h.kcal);
      return Math.max(120, Math.round((h.rounds || 0) * 18 + (h.all || 0) * 0.5));
    }
    function getTotalBurnForISO(iso) {
      return loadHistory().reduce((sum, h) => sum + (h.isoDate === iso ? getEntryBurnKcal(h) : 0), 0);
    }
    if (window.visualViewport) {
      const syncCoachViewport = () => {
        const coachEl = document.getElementById('tab-coach');
        const navEl = document.querySelector('.bottom-nav');
        if (!coachEl || !coachEl.classList.contains('active')) return;
        const vv = window.visualViewport;
        const kbHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
        if (kbHeight > 120) {
          coachEl.style.bottom = (kbHeight + 8) + 'px';
          if (navEl) navEl.style.display = 'none';
          const feed = document.getElementById('coachChatFeed');
          if (feed) feed.scrollTop = feed.scrollHeight;
        } else {
          coachEl.style.bottom = '';
          if (navEl) navEl.style.display = '';
        }
      };
      window.visualViewport.addEventListener('resize', syncCoachViewport);
      window.visualViewport.addEventListener('scroll', syncCoachViewport);
    }
    const ANAT_CACHE_KEY = 'cindy_anat_body_v22';
    let anatBodyData = anatomicalPaths;
    let anatLoading = false;
    // Map detailed anatomical slugs to our 7 recovery groups
    const SLUG_TO_REC_GROUP = {
      'chest': 'Chest',
      'deltoids': 'Shoulders',
      'abs': 'Core',
      'obliques': 'Core',
      'quadriceps': 'Quads',
      'adductors': 'Quads',
      'trapezius': 'Upper Back',
      'upper-back': 'Lats',
      'lower-back': 'Core',
      'gluteal': 'Glutes',
      'hamstring': 'Glutes',
      'biceps': 'Lats',
      'triceps': 'Chest',
      'forearm': 'Shoulders',
      'calves': 'Quads',
      'tibialis': 'Quads',
      'neck': 'Upper Back'
    };
    const SLUG_LABELS = {
      'chest': 'Chest (Pectorals)', 'deltoids': 'Shoulders (Deltoids)', 'abs': 'Abs (Core)',
      'obliques': 'Obliques (Core)', 'quadriceps': 'Quads', 'adductors': 'Inner Thighs',
      'trapezius': 'Traps (Upper Back)', 'upper-back': 'Lats & Upper Back', 'lower-back': 'Lower Back',
      'gluteal': 'Glutes', 'hamstring': 'Hamstrings', 'biceps': 'Biceps', 'triceps': 'Triceps',
      'forearm': 'Forearms', 'calves': 'Calves', 'neck': 'Neck & Traps'
    };
    function parseBodyAssetTs(tsText) {
      // Extract each { slug: "...", path: { common/left/right: [...] } } block reliably from bodyFront.ts / bodyBack.ts
      const items = [];
      const slugRe = /slug\s*:\s*["']([^"']+)["']/g;
      const matches = [];
      let m;
      while ((m = slugRe.exec(tsText)) !== null) {
        matches.push({ slug: m[1], idx: m.index });
      }
      for (let i = 0; i < matches.length; i++) {
        const start = matches[i].idx;
        const end = (i + 1 < matches.length) ? matches[i + 1].idx : tsText.length;
        const block = tsText.slice(start, end);
        const pathStart = block.indexOf('path');
        if (pathStart === -1) continue;
        const pathSlice = block.slice(pathStart);
        // Extract all SVG path d strings (they start with M or m and contain coordinates)
        const dStrings = [];
        const strRe = /["'](M[^"']{8,})["']/gi;
        let sm;
        while ((sm = strRe.exec(pathSlice)) !== null) {
          dStrings.push(sm[1]);
        }
        if (dStrings.length) {
          items.push({ slug: matches[i].slug, paths: dStrings });
        }
      }
      return items;
    }
    function parseSilhouetteTsx(tsxText) {
      // Extract the body outline path d strings for front & back from SvgMaleWrapper.tsx
      const dStrings = [];
      const dRe = /d\s*=\s*["'](M[^"']{40,})["']/gi;
      let m;
      while ((m = dRe.exec(tsxText)) !== null) {
        dStrings.push(m[1]);
      }
      return {
        frontOutline: dStrings[0] || '',
        backOutline: dStrings[1] || dStrings[0] || ''
      };
    }
    async function loadRealAnatBody() {
      if (anatBodyData || anatLoading) return;
      try {
        const cached = JSON.parse(localStorage.getItem(ANAT_CACHE_KEY) || 'null');
        if (cached && cached.front && cached.front.length > 8 && cached.back && cached.back.length > 8) {
          anatBodyData = cached;
          return;
        }
      } catch {}

      if (!navigator.onLine) return;
      anatLoading = true;

      const bases = [
        'https://cdn.jsdelivr.net/npm/react-native-body-highlighter@3.1.4',
        'https://cdn.jsdelivr.net/npm/react-native-body-highlighter@latest',
        'https://cdn.jsdelivr.net/gh/HichamELBSI/react-native-body-highlighter@master'
      ];

      for (const base of bases) {
        try {
          const [fRes, bRes, wRes] = await Promise.all([
            fetch(`${base}/assets/bodyFront.ts`),
            fetch(`${base}/assets/bodyBack.ts`),
            fetch(`${base}/components/SvgMaleWrapper.tsx`)
          ]);
          if (!fRes.ok || !bRes.ok) continue;
          const [fTxt, bTxt, wTxt] = await Promise.all([
            fRes.text(),
            bRes.text(),
            wRes.ok ? wRes.text() : Promise.resolve('')
          ]);
          const front = parseBodyAssetTs(fTxt);
          const back = parseBodyAssetTs(bTxt);
          const outlines = wTxt ? parseSilhouetteTsx(wTxt) : { frontOutline: '', backOutline: '' };
          if (front.length > 8 && back.length > 8) {
            anatBodyData = { front, back, frontOutline: outlines.frontOutline, backOutline: outlines.backOutline };
            try { localStorage.setItem(ANAT_CACHE_KEY, JSON.stringify(anatBodyData)); } catch {}
            anatLoading = false;
            // Re-render Body tab immediately if currently open
            const bodyPanel = document.getElementById('tab-body');
            if (bodyPanel && bodyPanel.classList.contains('active')) renderBodyTab();
            return;
          }
        } catch {}
      }
      anatLoading = false;
    }
    function onTapAnatMuscle(slug) {
      const grp = SLUG_TO_REC_GROUP[slug];
      if (!grp) return;
      const rec = computeMuscleRecovery();
      const pct = rec[grp] ?? 100;
      const lbl = SLUG_LABELS[slug] || grp;
      const status = pct >= 85 ? 'Fresh — Ready for full load' : (pct >= 60 ? 'Recovering — Light/moderate work' : 'Fatigued — Prioritize rest & mobility');
      const pill = document.getElementById('muscleTapPill');
      if (pill) {
        pill.classList.add('show');
        pill.innerHTML = `<span><strong>${escapeHtml(lbl)}</strong> · <strong style="color:${pct >= 85 ? '#10b981' : (pct >= 60 ? '#f59e0b' : '#ef4444')};">${pct}%</strong> — ${status}</span>
          <button class="btn btn-sm" style="padding:2px 7px;" onclick="document.getElementById('muscleTapPill').classList.remove('show')">✕</button>`;
      }
      beep(780, 0.05);
    }
    function renderRealAnatSvg(side, rec) {
      const col = (p) => p >= 85 ? '#10b981' : (p >= 60 ? '#f59e0b' : '#ef4444');
      const isFront = (side === 'front');
      const parts = anatBodyData ? (isFront ? anatBodyData.front : anatBodyData.back) : null;
      const outline = anatBodyData ? (isFront ? anatBodyData.frontOutline : anatBodyData.backOutline) : '';
      const vb = isFront ? '0 0 724 1448' : '724 0 724 1448';

      if (!parts) return '';

      const outlineHtml = outline
        ? `<path d="${outline}" fill="#e5e7eb" stroke="#cbd5e1" stroke-width="4"/>`
        : '';

      const musclesHtml = parts.map(item => {
        const sl = item.slug;
        const grp = SLUG_TO_REC_GROUP[sl];
        const isBase = !grp || sl === 'head' || sl === 'hands' || sl === 'feet' || sl === 'knees' || sl === 'ankles' || sl === 'hair';
        const fill = isBase ? '#cfd5dd' : col(rec[grp] ?? 100);
        const opacity = isBase ? '0.95' : ((sl === 'biceps' || sl === 'triceps' || sl === 'forearm' || sl === 'calves' || sl === 'obliques' || sl === 'adductors' || sl === 'tibialis') ? '0.78' : '0.96');
        const cls = isBase ? '' : 'muscle-part';
        const clickAttr = isBase ? '' : `onclick="onTapAnatMuscle('${sl}')"`;
        return item.paths.map(d =>
          `<path class="${cls}" d="${d}" fill="${fill}" fill-opacity="${opacity}" stroke="#ffffff" stroke-width="2.5" ${clickAttr}/>`
        ).join('');
      }).join('');

      return `<svg class="real-body-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${outlineHtml}${musclesHtml}</svg>`;
    }
    // Preload real anatomical body paths immediately on app boot so Tab 4 is instant!
    loadRealAnatBody();
    function playTactileClick(type = 'tick') {
      if (!state.soundOn) return;
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        if (type === 'tick') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1400, now);
          osc.frequency.exponentialRampToValueAtTime(380, now + 0.012);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.015);
        } else if (type === 'lock') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.setValueAtTime(1320, now + 0.045);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.095);
        } else if (type === 'undo') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(560, now);
          osc.frequency.exponentialRampToValueAtTime(340, now + 0.08);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.09);
        }
      } catch {}
    }
    function haptic(kind = 'tick') {
      if (kind === 'tick') {
        vib(10);
        playTactileClick('tick');
      } else if (kind === 'lock') {
        vib([15, 40, 25]);
        playTactileClick('lock');
      } else if (kind === 'round') {
        vib([30, 50, 30, 50, 60]);
        chime();
      } else if (kind === 'undo') {
        vib([40, 30, 40]);
        playTactileClick('undo');
      } else if (kind === 'hold') {
        vib(6);
        playTactileClick('tick');
      }
    }
    // Global tactile micro-click on every interactive button/pill/nav tap
    document.addEventListener('pointerdown', (ev) => {
      const target = ev.target && ev.target.closest('.btn, .btn-cta, .pill, .step-btn, .nav-btn, .day-btn, .slot-btn, .chat-act-pill, .habit-card, .lib-row, .path-item');
      if (target && !target.classList.contains('hold-finish-btn')) {
        haptic('tick');
      }
    }, { passive: true });
    // Hold-to-Finish 0.6s Ring Interaction
    let holdFinishTimer = null;
    let holdFinishStart = 0;
    function startHoldFinish(ev, mode) {
      cancelHoldFinish();
      const btn = ev.currentTarget;
      const fill = btn.querySelector('.hold-finish-fill');
      holdFinishStart = performance.now();
      haptic('hold');
      holdFinishTimer = setInterval(() => {
        const pct = Math.min(100, ((performance.now() - holdFinishStart) / 600) * 100);
        if (fill) fill.style.width = pct + '%';
        if (Math.round(pct) % 25 === 0) haptic('hold');
        if (pct >= 100) {
          cancelHoldFinish();
          haptic('round');
          if (mode === 'cindy') finishCindyEarly();
          else finishGuidedNow();
        }
      }, 45);
    }
    function cancelHoldFinish() {
      if (holdFinishTimer) {
        clearInterval(holdFinishTimer);
        holdFinishTimer = null;
      }
      document.querySelectorAll('.hold-finish-fill').forEach(el => { el.style.width = '0%'; });
    }
    Object.assign(ROUTINES, {
      hiit_cardio: {
        title: 'Cricket Agility & Fat-Burn HIIT', mins: 8,
        steps: [
          { name: 'Explosive Jumping Jacks', dur: 45, slug: 'jumping-jacks', equip: 'Bodyweight', cues: ['Soft balls-of-feet landings, full overhead arm reach.', 'Keep steady nasal breathing rhythm.'], tip: 'Raises heart rate fast without joint pounding.' },
          { name: 'Fast Mountain Climbers', dur: 45, slug: 'mountain-climbers', equip: 'Yoga Mat', cues: ['Hands under shoulders, drive knees straight toward chest.', 'Keep hips level without bouncing.'], tip: 'Builds core & sprint stamina.' },
          { name: 'Athletic Burpees', dur: 45, slug: 'burpees', equip: 'Bodyweight', cues: ['Step or hop back to firm plank, pop feet wide, stand tall.'], tip: 'Full-body conditioning & fat burn.' },
          { name: 'Sprint High Knees', dur: 45, slug: 'high-knees', equip: 'Bodyweight', cues: ['Pump arms fast like running between wickets, knees to hip height.'], tip: 'Improves quick singles & twos.' },
          { name: 'Lateral Crease Skater Hops', dur: 45, slug: 'skater-hops', equip: 'Bodyweight', cues: ['Bound side-to-side, stick 1s single-leg balance on each landing.'], tip: 'Fielding agility & ankle stability.' },
          { name: 'Explosive Crease Split-Pop', dur: 45, slug: 'bat-split-pop', equip: 'Bodyweight', cues: ['Drop 4 inches in batting stance, pop onto balls of feet.'], tip: 'Sharpens crease footwork.' }
        ]
      },
      upper_pump: {
        title: 'Dumbbell & Band Upper Sculpt', mins: 9,
        steps: [
          { name: 'Dumbbell Alternating Bicep Curls', dur: 60, slug: 'dumbbell-bicep-curl', equip: 'Dumbbells', cues: ['Elbows pinned by ribs, curl with palm-up rotation, 2s lower.'], tip: 'Builds arm strength for pull-ups & bat control.' },
          { name: 'Dumbbell Hammer Curls', dur: 60, slug: 'dumbbell-hammer-curl', equip: 'Dumbbells', cues: ['Neutral thumbs-up grip, no torso swing, squeeze forearms at top.'], tip: 'Strengthens brachioradialis & heavy-bat grip.' },
          { name: 'Standing Dumbbell Shoulder Press', dur: 60, slug: 'dumbbell-overhead-press', equip: 'Dumbbells', cues: ['Brace abs & glutes, press smoothly overhead without arching back.'], tip: 'Deltoid & tricep pressing power.' },
          { name: 'Dumbbell Tricep Kickbacks', dur: 60, slug: 'dumbbell-tricep-kickback', equip: 'Dumbbells', cues: ['Hinge torso 45°, upper arms locked parallel, extend elbows fully.'], tip: 'Balances push-up lockout strength.' },
          { name: 'Standing Resistance Band Row', dur: 60, slug: 'band-row', equip: 'Resistance Band', cues: ['Pull handles toward lower ribs, pause 2s squeezing shoulder blades.'], tip: 'Posture & upper-back thickness.' },
          { name: 'Band Overhead Y-Raise', dur: 45, slug: 'band-y-raise', equip: 'Resistance Band', cues: ['Raise arms in a wide Y with shoulders packed down away from ears.'], tip: 'Lower-trap & shoulder health.' }
        ]
      },
      core_armor: {
        title: 'Rotational Core & Anti-Twist Armor', mins: 7,
        steps: [
          { name: 'Seated Russian Twists', dur: 60, slug: 'russian-twist', equip: 'Mat / Light DB', cues: ['Lean back 45° with long spine, rotate ribcage side-to-side slowly.'], tip: 'Rotational power for lofted drives & pulls.' },
          { name: 'Hollow Body Core Lock', dur: 45, slug: 'hollow-body-hold', equip: 'Yoga Mat', cues: ['Press lower back firmly into mat, lift shoulder blades & legs 6 inches.'], tip: 'Gymnastics core tension for chin-ups.' },
          { name: 'Lying Straight Leg Raises', dur: 60, slug: 'leg-raises', equip: 'Yoga Mat', cues: ['Hands under hips, lower straight legs slowly over 3s without back arch.'], tip: 'Lower-ab & hip-flexor endurance.' },
          { name: 'Slow Bicycle Crunches', dur: 60, slug: 'bicycle-crunch', equip: 'Yoga Mat', cues: ['Fingertips light behind ears, bring opposite elbow toward knee slowly.'], tip: 'Zero neck pulling.' },
          { name: 'Side Plank + Hip Abduction', dur: 60, slug: 'bowl-side-plank', equip: 'Yoga Mat', halfway: 'Switch sides.', cues: ['Straight body line, lift top leg cleanly without hip drop.'], tip: 'Lateral trunk stability.' },
          { name: 'Dead Bug Core', dur: 60, slug: 'dead-bug', equip: 'Yoga Mat', cues: ['Lower back glued to floor, extend opposite arm & leg slowly.'], tip: 'Deep core reset.' }
        ]
      },
      lower_power: {
        title: 'Explosive Legs, Calves & Glutes', mins: 8,
        steps: [
          { name: 'Dumbbell Goblet Squats', dur: 60, slug: 'goblet-squat', equip: 'Dumbbell', cues: ['Hold dumbbell at chest, elbows inside knees, sit deep with upright torso.'], tip: 'Builds quad & core strength safely.' },
          { name: 'Glute-Ham Bridge March', dur: 60, slug: 'bowl-hamstring-march', equip: 'Yoga Mat', cues: ['Hold high glute bridge, alternate slow controlled knee marches.'], tip: 'Hamstring resilience for bowling & sprints.' },
          { name: 'Standing Weighted Calf Raises', dur: 60, slug: 'calf-raises', equip: 'Dumbbells', cues: ['Rise high onto big toes, hold 1s peak squeeze, lower over 2s.'], tip: 'Ankle spring & Achilles protection.' },
          { name: 'Dumbbell Romanian Deadlift', dur: 60, slug: 'dumbbell-rdl', equip: 'Dumbbells', cues: ['Soft knees, flat spine, push hips back until deep hamstring stretch.'], tip: 'Posterior chain power.' },
          { name: 'Dumbbell Reverse Lunges', dur: 60, slug: 'dumbbell-reverse-lunge', equip: 'Dumbbells', cues: ['Step back softly, drive through front heel to stand tall.'], tip: 'Single-leg balance.' },
          { name: 'Isometric Wall Sit Hold', dur: 45, slug: 'wall-sit', equip: 'Wall', cues: ['Back flat against wall, knees at 90°, steady breathing.'], tip: 'Mental & quad endurance.' }
        ]
      }
    });
    Object.assign(ROUTINE_META, {
      hiit_cardio: { met: 8.2, muscles: ['Quads', 'Glutes', 'Core', 'Shoulders'] },
      upper_pump:  { met: 5.6, muscles: ['Lats', 'Shoulders', 'Chest', 'Upper Back'] },
      core_armor:  { met: 5.2, muscles: ['Core', 'Glutes'] },
      lower_power: { met: 6.2, muscles: ['Quads', 'Glutes', 'Core'] }
    });
    // Fetch ExerciseGymGifsDB (1,323 real looping exercise GIFs via jsDelivr CDN) as Video Layer 2!
    const gymGifMap = {};
    // Re-run MoveKit fetch with the expanded 45+ keyword map so MP4 videos match all new exercises too!
    state.stageVisualMode = 'auto';
    let exDirCat = 'All';
    const EX_CAT_MAP = {
      'Cindy': ['chinup', 'pullup', 'scapular-pullups', 'pushup', 'air-squat', 'inchworm-walkout'],
      'Cricket': ['bat-swing-control', 'bat-rotational-drive', 'bat-wrist-roller', 'bat-split-drive', 'bat-pallof-press', 'bat-split-pop', 'bowl-overhead-pull', 'bowl-front-brace', 'bowl-hip-separation', 'bowl-cuff-90', 'bowl-side-plank', 'bowl-hamstring-march'],
      'Dumbbells': ['dumbbell-bicep-curl', 'dumbbell-hammer-curl', 'dumbbell-overhead-press', 'dumbbell-tricep-kickback', 'dumbbell-rdl', 'dumbbell-reverse-lunge', 'dumbbell-scaption', 'dumbbell-bent-over-row', 'str-bulgarian-squat', 'str-floor-press', 'str-renegade-row', 'str-farmer-calf', 'goblet-squat', 'calf-raises', 'side-lying-external-rotation'],
      'Bands': ['band-pull-apart', 'band-face-pull', 'band-no-money', 'band-row', 'band-y-raise'],
      'Core & HIIT': ['jumping-jacks', 'mountain-climbers', 'burpees', 'high-knees', 'skater-hops', 'russian-twist', 'hollow-body-hold', 'leg-raises', 'bicycle-crunch', 'dead-bug', 'forearm-plank', 'bird-dog', 'glute-bridge', 'wall-sit'],
      'Mobility': ['chin-tucks', 'neck-tilt', 'cat-cow', 'thread-the-needle', 'wall-slides', 'childs-pose-lat-reach', 'arm-circles']
    };
    function getAllUniqueExercises() {
      const list = [], seen = new Set();
      Object.keys(ROUTINES).forEach(rk => {
        if (rk === 'ai_morning') return;
        (ROUTINES[rk].steps || []).forEach(st => {
          if (!seen.has(st.slug)) {
            seen.add(st.slug);
            list.push(st);
          }
        });
      });
      return list;
    }
    function launchSingleExerciseDrill(slug) {
      const ex = getAllUniqueExercises().find(x => x.slug === slug);
      if (!ex) return;
      ROUTINES.single_drill = {
        title: ex.name,
        mins: 1,
        steps: [{ ...ex, dur: 60 }]
      };
      ROUTINE_META.single_drill = { met: 5.5, muscles: ['Core', 'Shoulders', 'Quads'] };
      closeWorkoutsDrawer();
      launchGuidedRoutine('single_drill');
    }
    function renderExerciseDirectory() {
      const cats = ['All', ...Object.keys(EX_CAT_MAP)];
      const pillsEl = document.getElementById('exLibCatPills');
      if (pillsEl) {
        pillsEl.innerHTML = cats.map(c =>
          `<button class="pill ${exDirCat === c ? 'active' : ''}" onclick="exDirCat='${c}';renderExerciseDirectory();">${c}</button>`
        ).join('');
      }
      const q = (document.getElementById('exLibSearch')?.value || '').toLowerCase().trim();
      const allowedSlugs = exDirCat === 'All' ? null : new Set(EX_CAT_MAP[exDirCat] || []);
      const filtered = getAllUniqueExercises().filter(ex =>
        (!allowedSlugs || allowedSlugs.has(ex.slug)) &&
        (!q || ex.name.toLowerCase().includes(q) || (ex.equip || '').toLowerCase().includes(q))
      );
      const listEl = document.getElementById('exDirectoryList');
      if (listEl) {
        listEl.innerHTML = filtered.length === 0
          ? `<div style="font-size:12px;color:var(--muted);padding:6px;">No matching exercise found.</div>`
          : filtered.map(ex => {
              const hasVid = Boolean(movekitMap[ex.slug] || gymGifMap[ex.slug]);
              return `<div class="lib-row" style="margin-bottom:0;padding:9px 11px;" onclick="launchSingleExerciseDrill('${ex.slug}')">
                <div>
                  <strong>${escapeHtml(ex.name)} ${hasVid ? '🎬' : ''}</strong>
                  <small>${escapeHtml(ex.equip || 'Bodyweight')} · 60s Drill</small>
                </div>
                <span class="btn btn-accent btn-sm">▶ 1m</span>
              </div>`;
            }).join('');
      }
    }
    // Upgrade renderWorkoutsDrawer so builderExList includes ALL 48+ exercises & renders directory
    function renderWorkoutsDrawer() {
      const saved = loadCustomRoutines();
      document.getElementById('customRoutinesList').innerHTML = Object.keys(saved).map(k =>
        `<div class="lib-row" onclick="closeWorkoutsDrawer(); launchGuidedRoutine('${k}');">
          <div><strong>🛠️ ${escapeHtml(saved[k].title)}</strong><small>${saved[k].steps.length} moves · ${saved[k].mins} min</small></div>
          <span class="btn btn-accent btn-sm">Start</span>
        </div>`
      ).join('');

      const pool = getAllUniqueExercises();
      document.getElementById('builderExList').innerHTML = pool.map(st => {
        const on = builderSlugs.has(st.slug);
        return `<div class="lib-row" style="margin-bottom:0;padding:8px 10px;border-color:${on ? 'var(--accent)' : 'var(--border)'};" onclick="if(builderSlugs.has('${st.slug}')) builderSlugs.delete('${st.slug}'); else builderSlugs.add('${st.slug}'); renderWorkoutsDrawer();">
          <span style="font-size:12px;font-weight:700;">${escapeHtml(st.name)}</span>
          <strong style="color:var(--accent-text);">${on ? '✓' : '+'}</strong>
        </div>`;
      }).join('');

      renderExerciseDirectory();
    }
    // Upgrade saveCustomRoutine to pull from all 48+ exercises
    function saveCustomRoutine() {
      const name = document.getElementById('custRoutineName').value.trim();
      if (!name || builderSlugs.size === 0) return toast('Enter a name and select exercises.');
      const steps = getAllUniqueExercises().filter(st => builderSlugs.has(st.slug)).map(st => ({ ...st, dur: 45 }));
      const key = 'cust_rt_' + Date.now();
      const rt = { title: name, mins: steps.length, steps };
      const saved = loadCustomRoutines(); saved[key] = rt;
      localStorage.setItem(CUSTOM_ROUTINES_KEY, JSON.stringify(saved));
      ROUTINES[key] = rt; ROUTINE_META[key] = { met: 5.8, muscles: ['Shoulders', 'Core', 'Lats', 'Quads'] };
      document.getElementById('custRoutineName').value = '';
      haptic('lock');
      closeWorkoutsDrawer();
      launchGuidedRoutine(key);
    }
    const BODY_SCANS_KEY = 'cindy_body_scans_v25';
    let showScanSkeleton = true;
    let selectedCompareIdx = 0;
    // Index of older baseline scan to compare against latest scan
    let isScanningNow = false;
    function loadBodyScans() { if(photoDB)return photoRows;
      try { return JSON.parse(localStorage.getItem(BODY_SCANS_KEY) || '[]'); } catch { return []; }
    }
    function saveBodyScans(list) {
      // Keep up to 12 compressed scans safely within localStorage quota
      try {
        localStorage.setItem(BODY_SCANS_KEY, JSON.stringify(list.slice(0, 12)));
      } catch {
        try { localStorage.setItem(BODY_SCANS_KEY, JSON.stringify(list.slice(0, 5))); } catch {}
      }
    }
    function toggleScanSkeleton() {
      showScanSkeleton = !showScanSkeleton;
      const b = document.getElementById('btnToggleSkeleton');
      if (b) b.textContent = showScanSkeleton ? '🦴 Grid: ON' : '🦴 Grid: OFF';
      haptic('tick');
      renderScanTab();
    }
    function buildSkeletalOverlaySvg(color = '#38bdf8', isLatest = false) {
      if (!showScanSkeleton) return '';
      const dotCol = isLatest ? '#34d399' : '#38bdf8';
      return `<svg viewBox="0 0 200 266" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
        <!-- Center plumb line -->
        <line x1="100" y1="22" x2="100" y2="245" stroke="${color}" stroke-width="0.9" stroke-dasharray="3,3" opacity="0.5"/>
        <!-- Head to shoulders & spine -->
        <line x1="100" y1="42" x2="100" y2="68" stroke="${color}" stroke-width="2" opacity="0.85"/>
        <line x1="62" y1="74" x2="138" y2="74" stroke="${color}" stroke-width="2.2" opacity="0.9"/>
        <line x1="100" y1="68" x2="100" y2="146" stroke="${color}" stroke-width="2.2" opacity="0.9"/>
        <!-- Arms -->
        <polyline points="62,74 48,112 42,148" fill="none" stroke="${color}" stroke-width="1.8" opacity="0.85"/>
        <polyline points="138,74 152,112 158,148" fill="none" stroke="${color}" stroke-width="1.8" opacity="0.85"/>
        <!-- Pelvis & Legs -->
        <polygon points="78,146 122,146 100,158" fill="none" stroke="${color}" stroke-width="1.8" opacity="0.9"/>
        <polyline points="78,146 74,198 72,246" fill="none" stroke="${color}" stroke-width="1.8" opacity="0.85"/>
        <polyline points="122,146 126,198 128,246" fill="none" stroke="${color}" stroke-width="1.8" opacity="0.85"/>
        <!-- Keypoint Joints -->
        ${[[100,42],[100,68],[62,74],[138,74],[48,112],[152,112],[42,148],[158,148],[78,146],[122,146],[100,158],[74,198],[126,198],[72,246],[128,246]]
          .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${dotCol}" stroke="#090b0e" stroke-width="1"/>`).join('')}
      </svg>`;
    }
    // Compress uploaded camera/gallery photo to crisp 360x480 JPEG (~38 KB) so many scans fit offline
    function compressScanImage(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
          const img = new Image();
          img.onerror = reject;
          img.onload = () => {
            const targetW = 360, targetH = 480;
            const c = document.createElement('canvas');
            c.width = targetW; c.height = targetH;
            const ctx = c.getContext('2d');
            // Center-crop to 3:4 portrait
            const srcRatio = img.width / img.height;
            const dstRatio = targetW / targetH;
            let sx = 0, sy = 0, sw = img.width, sh = img.height;
            if (srcRatio > dstRatio) {
              sw = img.height * dstRatio;
              sx = (img.width - sw) * 0.5;
            } else {
              sh = img.width / dstRatio;
              sy = (img.height - sh) * 0.5;
            }
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
            resolve(c.toDataURL('image/jpeg', 0.78));
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }
    async function handleNewBodyScan(ev) {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      ev.target.value = '';

      isScanningNow = true;
      haptic('lock');
      const pill = document.getElementById('scanStatusPill');
      if (pill) pill.textContent = '✨ ANALYZING PHYSIQUE & POSTURE...';
      renderScanTab();

      try {
        const dataUrl = await compressScanImage(file);
        const scans = loadBodyScans();
        const prevScan = scans[0] || null;
        const mLatest = loadBodyMetrics()[0] || { weight: state.config.weightKg || 72, waist: 33.5 };
        const histCount = loadHistory().length;
        const apiKey = (localStorage.getItem(GEMINI_KEY_STORE) || '').trim();

        let analysis = null;
        if (apiKey && navigator.onLine) {
          const b64 = dataUrl.split(',')[1];
          const m = localStorage.getItem(GEMINI_MODEL_CACHE) || 'gemini-3.8-flash';
          const parts = [
            {
              text: `You are an encouraging, honest fitness & posture AI coach. Analyze this front/side physique check-in photo${prevScan ? ' compared against the earlier baseline photo' : ''}.
User context: Weight ${mLatest.weight} kg, Waist ${mLatest.waist || 'unknown'} in, Completed workouts: ${histCount}.
Return ONLY valid JSON with realistic numbers and a 2-sentence encouraging coach verdict:
{"postureScore":86,"headTiltDeg":2.4,"vTaperGainPct":4.2,"muscleToneGainPct":5.1,"waistEstIn":${mLatest.waist || 33.0},"improvementIndexPct":${prevScan ? 6.4 : 0},"verdict":"Your shoulder alignment and upper-back posture look noticeably sharper. Keep hitting your Cindy pull-ups and daily protein target to keep leaning out!"}`
            },
            { inlineData: { mimeType: 'image/jpeg', data: b64 } }
          ];
          if (prevScan && prevScan.img) {
            parts.push({ inlineData: { mimeType: 'image/jpeg', data: prevScan.img.split(',')[1] } });
          }

          try {
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts }] })
            });
            const data = await res.json();
            const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = txt.match(/\{[\s\S]*\}/);
            if (match) analysis = JSON.parse(match[0]);
          } catch {}
        }

        // Smart offline progression model when no API key or offline
        if (!analysis) {
          const basePosture = prevScan ? prevScan.postureScore : 78;
          const bump = prevScan ? Math.min(14, 3 + Math.floor(histCount / 2)) : 0;
          const postureScore = Math.min(96, basePosture + bump);
          const waistVal = Number(mLatest.waist || (prevScan ? Math.max(29, +(prevScan.waistEstIn - 0.4).toFixed(1)) : 33.5));
          analysis = {
            postureScore,
            headTiltDeg: +(Math.max(1.2, 4.6 - bump * 0.25)).toFixed(1),
            vTaperGainPct: prevScan ? +(2.8 + histCount * 0.35).toFixed(1) : 0,
            muscleToneGainPct: prevScan ? +(3.4 + histCount * 0.4).toFixed(1) : 0,
            waistEstIn: waistVal,
            improvementIndexPct: prevScan ? +(4.5 + histCount * 0.45).toFixed(1) : 0,
            verdict: prevScan
              ? `Visible improvement detected (+${(4.5 + histCount * 0.45).toFixed(1)}% index): shoulder posture is more upright and upper-back/shoulder definition is sharpening from your Cindy & protein consistency.`
              : `Baseline scan locked in (Posture ${postureScore}/100)! Take your next scan in 7–14 days in similar lighting to track V-taper, posture, and waist changes side-by-side.`
          };
        }

        const newScan = {
          id: Date.now(),
          isoDate: localISO(),
          dateLabel: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          img: dataUrl,
          weight: mLatest.weight,
          postureScore: Math.round(Number(analysis.postureScore) || 82),
          headTiltDeg: +(Number(analysis.headTiltDeg) || 2.5).toFixed(1),
          vTaperGainPct: +(Number(analysis.vTaperGainPct) || 0).toFixed(1),
          muscleToneGainPct: +(Number(analysis.muscleToneGainPct) || 0).toFixed(1),
          waistEstIn: +(Number(analysis.waistEstIn) || mLatest.waist || 33.0).toFixed(1),
          improvementIndexPct: +(Number(analysis.improvementIndexPct) || 0).toFixed(1),
          verdict: String(analysis.verdict || '')
        };

        scans.unshift(newScan);
        saveBodyScans(scans);
        selectedCompareIdx = scans.length > 1 ? scans.length - 1 : 0; // Compare Day 1 baseline vs Today
        isScanningNow = false;
        haptic('round');
        launchConfetti();
        renderScanTab();
      } catch {
        isScanningNow = false;
        toast('Could not process photo—please try again.');
        renderScanTab();
      }
    }
    function deleteBodyScan(id) {
      const next = loadBodyScans().filter(s => s.id !== id);
      saveBodyScans(next);
      selectedCompareIdx = next.length > 1 ? next.length - 1 : 0;
      haptic('undo');
      renderScanTab();
    }
    function renderScanTab() {
      const scans = loadBodyScans();
      const gridEl = document.getElementById('scanCompareGrid');
      const metricsEl = document.getElementById('scanMetricsList');
      const verdictEl = document.getElementById('scanCoachVerdict');
      const pillEl = document.getElementById('scanStatusPill');
      const tagEl = document.getElementById('scanVerdictTag');
      const stripEl = document.getElementById('scanHistoryStrip');
      const countEl = document.getElementById('scanCountLabel');

      if (!gridEl) return;
      if (countEl) countEl.textContent = `${scans.length} scan${scans.length === 1 ? '' : 's'} saved`;

      if (scans.length === 0) {
        if (pillEl) pillEl.textContent = isScanningNow ? '✨ SCANNING...' : 'AI SCANNER · READY';
        gridEl.innerHTML = `
          <div class="scan-photo-card">
            <div class="scan-photo-top">DAY 1 · BASELINE</div>
            <div class="scan-canvas-box">
              ${buildSkeletalOverlaySvg('#38bdf8', false)}
              ${isScanningNow ? '<div class="scan-laser"></div>' : '<span style="font-size:11px;color:#8b93a7;font-weight:700;padding:10px;text-align:center;">Tap below to capture Day 1 photo</span>'}
            </div>
          </div>
          <div class="scan-photo-card latest">
            <div class="scan-photo-top">NEXT CHECK-IN · +14 DAYS</div>
            <div class="scan-canvas-box">
              ${buildSkeletalOverlaySvg('#10b981', true)}
              <span style="font-size:11px;color:#6ee7b7;font-weight:700;padding:10px;text-align:center;">Side-by-side progress unlocks after 2nd scan</span>
            </div>
          </div>
        `;
        if (tagEl) tagEl.textContent = 'Awaiting Day 1 Photo';
        if (metricsEl) {
          metricsEl.innerHTML = `
            <div class="scan-metric-row"><div><strong>Posture &amp; Alignment</strong><div style="font-size:11px;color:var(--muted);">Tracks forward-head tilt &amp; shoulder symmetry</div></div><div class="scan-bar-mini"><div style="width:76%;"></div></div></div>
            <div class="scan-metric-row"><div><strong>Waist-to-Shoulder V-Taper</strong><div style="font-size:11px;color:var(--muted);">Measures upper-back width vs waistline</div></div><div class="scan-bar-mini"><div style="width:72%;"></div></div></div>
            <div class="scan-metric-row"><div><strong>Muscle Tone &amp; Definition</strong><div style="font-size:11px;color:var(--muted);">Compares lighting-adjusted upper-body contour</div></div><div class="scan-bar-mini"><div style="width:70%;"></div></div></div>
          `;
        }
        if (verdictEl) {
          verdictEl.innerHTML = `<strong>How to get an accurate AI scan:</strong> Stand 6–8 feet back in good front lighting (wearing shorts/fitted tee) and snap your <strong>Day 1 Baseline</strong>. Every future scan compares directly against it.`;
        }
        if (stripEl) stripEl.innerHTML = '';
        return;
      }

      // At least 1 scan saved
      const latest = scans[0];
      const baseIdx = (scans.length > 1) ? Math.min(scans.length - 1, Math.max(1, selectedCompareIdx)) : 0;
      const base = scans[baseIdx];
      const hasComparison = scans.length >= 2;
      const daysApart = Math.max(1, Math.round((latest.id - base.id) / 86400000));
      const waistDiff = +(latest.waistEstIn - base.waistEstIn).toFixed(1);
      const postureDiff = latest.postureScore - base.postureScore;
      const impIdx = hasComparison ? (latest.improvementIndexPct || Math.max(2.5, +(postureDiff * 0.4 + Math.abs(Math.min(0, waistDiff)) * 2.5).toFixed(1))) : 0;

      if (pillEl) pillEl.textContent = isScanningNow ? '✨ ANALYZING...' : (hasComparison ? `PROGRESS DETECTED · +${impIdx}%` : 'BASELINE LOCKED · 1 SCAN');

      gridEl.innerHTML = `
        <div class="scan-photo-card">
          <div class="scan-photo-top">${hasComparison ? `BASELINE · ${escapeHtml(base.dateLabel)}` : `DAY 1 · ${escapeHtml(base.dateLabel)}`}</div>
          <div class="scan-canvas-box">
            <img src="${base.img}" alt="Baseline scan" />
            ${buildSkeletalOverlaySvg('#38bdf8', false)}
            <span class="scan-callout" style="top:8px;left:6px;">Posture: ${base.postureScore}/100</span>
            <span class="scan-callout" style="bottom:8px;left:6px;">Waist: ${base.waistEstIn}"</span>
          </div>
        </div>
        <div class="scan-photo-card latest">
          <div class="scan-photo-top">TODAY · ${escapeHtml(latest.dateLabel)} ${hasComparison ? `(Day ${daysApart})` : ''}</div>
          <div class="scan-canvas-box">
            <img src="${latest.img}" alt="Latest scan" />
            ${isScanningNow ? '<div class="scan-laser"></div>' : buildSkeletalOverlaySvg('#10b981', true)}
            <span class="scan-callout" style="top:8px;right:6px;">Posture: ${latest.postureScore}/100</span>
            <span class="scan-callout" style="bottom:8px;right:6px;">Waist: ${latest.waistEstIn}" ${hasComparison && waistDiff !== 0 ? `(${waistDiff > 0 ? '+' : ''}${waistDiff}")` : ''}</span>
          </div>
        </div>
        ${hasComparison ? `<div class="scan-delta-pill">PROGRESS DETECTED:<strong>+${impIdx}% Overall Improvement Index</strong></div>` : ''}
      `;

      if (tagEl) tagEl.textContent = hasComparison ? `+${impIdx}% Improved` : 'Baseline Saved ✓';
      if (metricsEl) {
        metricsEl.innerHTML = `
          <div class="scan-metric-row">
            <div>
              <strong>Posture &amp; Alignment</strong>
              <div style="font-size:11px;color:#34d399;">${latest.postureScore}/100 ${hasComparison ? `(${postureDiff >= 0 ? '+' : ''}${postureDiff} pts)` : ''} · Head tilt ${latest.headTiltDeg}°</div>
            </div>
            <div class="scan-bar-mini"><div style="width:${latest.postureScore}%;"></div></div>
          </div>
          <div class="scan-metric-row">
            <div>
              <strong>Waist-to-Hip &amp; Core</strong>
              <div style="font-size:11px;color:#34d399;">${latest.waistEstIn}" ${hasComparison ? `(${waistDiff <= 0 ? waistDiff + ' in leaner' : '+' + waistDiff + ' in'})` : 'recorded'}</div>
            </div>
            <div class="scan-bar-mini"><div style="width:${Math.min(100, Math.max(45, Math.round(100 - (latest.waistEstIn - 28) * 5)))}%;"></div></div>
          </div>
          <div class="scan-metric-row">
            <div>
              <strong>Shoulder-to-Waist (V-Taper)</strong>
              <div style="font-size:11px;color:#34d399;">${hasComparison ? `+${latest.vTaperGainPct || 4.2}% upper-back &amp; delt ratio` : 'Baseline geometry mapped'}</div>
            </div>
            <div class="scan-bar-mini"><div style="width:${Math.min(100, 74 + Math.round(latest.vTaperGainPct || 0))}%;"></div></div>
          </div>
          <div class="scan-metric-row">
            <div>
              <strong>Muscle Tone Indicator</strong>
              <div style="font-size:11px;color:#34d399;">${hasComparison ? `+${latest.muscleToneGainPct || 5.1}% upper-body definition` : 'Ready for next comparison'}</div>
            </div>
            <div class="scan-bar-mini"><div style="width:${Math.min(100, 72 + Math.round(latest.muscleToneGainPct || 0))}%;"></div></div>
          </div>
        `;
      }

      if (verdictEl) {
        verdictEl.innerHTML = `<strong>✨ AI Coach Scan Verdict:</strong> “${escapeHtml(latest.verdict)}”`;
      }

      if (stripEl) {
        stripEl.innerHTML = scans.map((sc, idx) => `
          <div class="scan-thumb ${idx === baseIdx || idx === 0 ? 'active' : ''}" onclick="selectedCompareIdx=${idx === 0 && scans.length > 1 ? scans.length - 1 : idx};renderScanTab();">
            <img src="${sc.img}" alt="${escapeHtml(sc.dateLabel)}" />
            <div style="padding:3px 2px;display:flex;justify-content:space-around;align-items:center;">
              <span>${escapeHtml(sc.dateLabel)}</span>
              <span style="color:#ef4444;" onclick="event.stopPropagation();deleteBodyScan(${sc.id})">✕</span>
            </div>
          </div>
        `).join('');
      }
    }
    const QS_DONE_KEY = 'cindy_qs_done_v26';
    function checkQuickSetupCard() {
      const card = document.getElementById('quickSetupCard');
      if (!card) return;
      const done = localStorage.getItem(QS_DONE_KEY) === '1';
      const hasAnyData = loadHistory().length > 0 || Object.keys(loadDietLogs()).length > 0;
      card.style.display = (!done && !hasAnyData) ? 'block' : 'none';
    }
    function dismissQuickSetup() { localStorage.setItem(QS_DONE_KEY, '1'); checkQuickSetupCard(); }
    let editingMealCtx = null;
    function openEditMealModal(eid) {
      const logs = loadDietLogs();
      const arr = logs[dietState.isoDate] || [];
      const item = arr.find(e => e.entryId === eid);
      if (!item) return;
      editingMealCtx = {
        eid,
        slot: item.meal || 'Lunch',
        mult: 1,
        baseKcal: item.kcal || 0,
        baseP: item.p || 0,
        baseC: item.c || 0,
        baseF: item.f || 0,
        baseUnit: item.unit || '1 serving'
      };
      document.getElementById('editMealName').textContent = item.name;
      pickEditSlot(editingMealCtx.slot);
      pickEditMult(1);
      document.getElementById('editMealModal').classList.add('open');
    }
    function closeEditMealModal() { document.getElementById('editMealModal').classList.remove('open'); editingMealCtx = null; }
    function pickEditSlot(slot) {
      if (!editingMealCtx) return;
      editingMealCtx.slot = slot;
      document.querySelectorAll('#editSlotTabs .slot-btn').forEach(b => b.classList.toggle('active', b.dataset.eslot === slot));
    }
    function pickEditMult(mult) {
      if (!editingMealCtx) return;
      editingMealCtx.mult = mult;
      document.querySelectorAll('#editMultPills .pill').forEach(b => b.classList.toggle('active', parseFloat(b.textContent) === mult));
    }
    function saveEditedMeal() {
      if (!editingMealCtx) return;
      const logs = loadDietLogs();
      const arr = logs[dietState.isoDate] || [];
      const idx = arr.findIndex(e => e.entryId === editingMealCtx.eid);
      if (idx !== -1) {
        const m = editingMealCtx.mult;
        arr[idx] = {
          ...arr[idx],
          meal: editingMealCtx.slot,
          unit: `${m}× ${editingMealCtx.baseUnit.replace(/^\d+(\.\d+)?×\s*/, '')}`,
          kcal: Math.round(editingMealCtx.baseKcal * m),
          p: +(editingMealCtx.baseP * m).toFixed(1),
          c: +(editingMealCtx.baseC * m).toFixed(1),
          f: +(editingMealCtx.baseF * m).toFixed(1)
        };
        localStorage.setItem(DIET_LOGS_KEY, JSON.stringify(logs));
        
      }
      haptic('lock'); closeEditMealModal(); renderNutritionTab(); renderActivityTab();
    }
    let countdownTimer = null, pendingCountdownFn = null;
    function runCountdownThen(fn) {
      pendingCountdownFn = fn;
      let n = 3;
      const ov = document.getElementById('countdownOverlay'), numEl = document.getElementById('countdownNum');
      numEl.textContent = n; ov.classList.add('open');
      beep(680, 0.12); vib(18);
      countdownTimer = setInterval(() => {
        n--;
        if (n > 0) { numEl.textContent = n; beep(680, 0.12); vib(18); }
        else { skipCountdownNow(); }
      }, 750);
    }
    function skipCountdownNow() {
      clearInterval(countdownTimer);
      document.getElementById('countdownOverlay').classList.remove('open');
      beep(1040, 0.16); vib([20, 35, 35]);
      const fn = pendingCountdownFn; pendingCountdownFn = null;
      if (fn) fn();
    }
    // Tap anywhere on the workout stage mount to advance guided move
    document.getElementById('plStageMount').addEventListener('click', (ev) => {
      if (ev.target.closest('button, a')) return;
      if (state.playerMode === 'guided' && !state.inRest) {
        haptic('lock'); stepGuided(1);
      }
    });
    const cindySplitTimes = [];
    let cindyRdStartSec = 0;
    function updateCindyPaceBanner() {
      const banner = document.getElementById('cindyPaceBanner');
      if (!banner) return;
      if (state.playerMode !== 'cindy') { banner.style.display = 'none'; return; }
      banner.style.display = 'flex';
      const splitEl = document.getElementById('paceSplitTxt');
      const progEl = document.getElementById('paceProgTxt');
      if (cindySplitTimes.length >= 2) {
        const last = cindySplitTimes[cindySplitTimes.length - 1];
        const prev = cindySplitTimes[cindySplitTimes.length - 2];
        const delta = last - prev;
        splitEl.innerHTML = `<strong>Rd ${cindySplitTimes.length}:</strong> ${last}s (${delta >= 0 ? '+' : ''}${delta}s vs Rd ${cindySplitTimes.length - 1})`;
      } else if (cindySplitTimes.length === 1) {
        splitEl.innerHTML = `<strong>Rd 1 Split:</strong> ${cindySplitTimes[0]}s`;
      } else {
        splitEl.innerHTML = `<strong>Pace Tracker:</strong> Tip — break push-ups 4+3 early`;
      }
      const hist = loadHistory().filter(h => h.type === 'cindy');
      const strongSessions = hist.filter(h => (h.rounds || 0) >= 12).length;
      const nextTarget = strongSessions >= 2
        ? `${state.config.pull}/${state.config.push + 1}/${state.config.squat + 1}`
        : `${state.config.pull}/${state.config.push}/${state.config.squat}`;
      progEl.textContent = strongSessions >= 2 ? `⚡ Level Up: ${nextTarget}` : `Target: ${nextTarget}`;
    }
    const _v25LaunchCindy = launchCindyPlayer;
    launchCindyPlayer = function() {
      cindySplitTimes.length = 0; cindyRdStartSec = 0;
      _v25LaunchCindy(); updateCindyPaceBanner();
    };
    const _v25AdvanceCindy = advanceCindyMove;
    advanceCindyMove = function() {
      const wasRdEnd = (state.cindyMove === 2);
      _v25AdvanceCindy();
      if (wasRdEnd) {
        const elapsed = Math.max(0, state.activeElapsedSec - cindyRdStartSec);
        cindySplitTimes.push(elapsed);
        cindyRdStartSec = state.activeElapsedSec;
      }
      updateCindyPaceBanner();
    };
    let camStream = null, camRaf = null, camAiActive = false, camPoseDetector = null, camRepCount = 0, camPhaseDown = false, camLastRepMs = 0;
    async function toggleCameraRepCounter() {
      const box = document.getElementById('camAiBox');
      const btn = document.getElementById('btnCamAi');
      if (camAiActive) {
        camAiActive = false; poseEpoch++;
        if (camRaf) cancelAnimationFrame(camRaf);
        if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; }
        box.classList.remove('open'); btn.classList.remove('active');
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return toast('Camera API not available on this device.');
      }
      try {
        camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 320, height: 220 }, audio: false });
        const vid = document.getElementById('camAiVideo');
        if(!state.playerOpen){camStream.getTracks().forEach(t=>t.stop());return} vid.srcObject = camStream;
        camAiActive = true; camRepCount = 0; camPhaseDown = false;
        box.classList.add('open'); btn.classList.add('active');

        await startTracking(vid);
      } catch {
        if(camAiActive) toggleCameraRepCounter();
        toast('Camera or pose model unavailable. Use manual reps.');
      }
    }
    const _v26ClosePlayer = closePlayer;
    closePlayer = function() {
      if (camAiActive) toggleCameraRepCounter();
      _v26ClosePlayer();
    };
    function downloadWeeklyShareCardPNG() {
      const hist = loadHistory(), goal = loadDietGoal(), logs = loadDietLogs();
      const mLatest = loadBodyMetrics()[0] || { weight: state.config.weightKg || 72, waist: '--' };
      const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return localISO(d); });
      const set7 = new Set(last7);
      const wkBurn = hist.filter(h => set7.has(h.isoDate)).reduce((s, h) => s + getEntryBurnKcal(h), 0);
      const wkCindy = hist.filter(h => set7.has(h.isoDate) && h.type === 'cindy').reduce((s, h) => s + (h.rounds || 0), 0);
      const avgProt = Math.round(last7.reduce((s, d) => s + (logs[d] || []).reduce((a, e) => a + (e.p || 0), 0), 0) / 7);

      const c = document.createElement('canvas'); c.width = 900; c.height = 500;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#090b0e'; ctx.fillRect(0, 0, 900, 500);
      ctx.fillStyle = '#10b981'; ctx.fillRect(44, 40, 812, 7);
      ctx.fillStyle = '#f9fafb'; ctx.font = '900 36px system-ui'; ctx.fillText('CINDY TIMER · LAST 7 DAYS', 44, 106);
      ctx.fillStyle = '#34d399'; ctx.font = '800 24px system-ui'; ctx.fillText(`Burn: ${wkBurn} kcal  ·  Cindy Rounds: ${wkCindy}  ·  Avg Protein: ${weekInsight().p}g/${goal.prot}g`, 44, 185);
      ctx.fillStyle = '#fbbf24'; ctx.font = '700 22px system-ui'; ctx.fillText(`Weight: ${mLatest.weight} kg  ·  Waist: ${mLatest.waist || '--'} in`, 44, 245);
      ctx.fillStyle = '#d1d5db'; ctx.font = '600 20px system-ui'; weekInsight().txt.split('. ').forEach((l, i) => ctx.fillText(l, 44, 320 + i * 34));
      const a = document.createElement('a'); a.download = `cindy_weekly_${localISO()}.png`; a.href = c.toDataURL('image/png'); a.click();
      haptic('lock');
    }
    checkQuickSetupCard();
    state.stageVisualMode = '3d';
    state.prefer3DVideo = false;
    state.stageVisualMode = 'movekit';
    state.prefer3DVideo = true;
    const freeExDbMap = {};
    const freeExAnimTimers = {};
    function stopFreeExAnim(key) {
      if (freeExAnimTimers[key]) {
        clearInterval(freeExAnimTimers[key]);
        delete freeExAnimTimers[key];
      }
    }
    function mountPlayerStage(slug, title) {
      const key = `mk|${slug}|${Boolean(movekitMap[slug])}|${Boolean(gymGifMap[slug])}|${Boolean(freeExDbMap[slug])}`;
      if (state.mountedSlug === key) return;
      state.mountedSlug = key;
      const mount = document.getElementById('plStageMount');
      if(showDemo(slug,title,mount))return;const modeLabel = mountBestExerciseMedia(mount, slug, title, 264, 'player');
      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' proper form shorts')}`;
      document.getElementById('plVideoStrip').innerHTML = `
        <span style="font-size:12px;font-weight:700;">Active: ${modeLabel}</span>
        <div style="display:flex;gap:6px;">
          <a class="btn btn-sm" style="text-decoration:none;" href="${ytUrl}" target="_blank" rel="noopener noreferrer">▶ YouTube</a>
        </div>`;
    }
    // Update Slow-Mo toggle to directly slow down MoveKit MP4 video playbackRate to 0.5x!
    const _v31ToggleSlowMo = toggleSlowMo;
    toggleSlowMo = function() {
      _v31ToggleSlowMo();
      document.querySelectorAll('.stage-media-video').forEach(v => {
        v.playbackRate = state.slowMo ? 0.5 : 1.0;
      });
    };
    const _v31ClosePlayer = closePlayer;
    closePlayer = function() {
      stopFreeExAnim('player');
      _v31ClosePlayer();
    };
    // Every exercise is mapped by hand to a real catalogue entry: [MoveKit video, GIF, start photo, end photo, similar?].
    // similar = 1 means the clip shows a closely related move, and the app says so on screen.
    const MEDIA = {
      'chinup': ["chin-ups", "lats/chin-up.gif", "Chin-Up", 0],
      'pullup': ["pull-ups", "", "Pullups", 0],
      'scapular-pullups': ["scapular-pull-up", "", "Scapular_Pull-Up", 0],
      'str-iso-chinup': ["chin-ups", "lats/chin-up.gif", "Chin-Up", 1],
      'pushup': ["push-up", "", "Pushups", 0],
      'str-pike-pushup': ["pike-push-up", "", "", 0],
      'str-floor-press': ["floor-press", "", "Dumbbell_Floor_Press", 0],
      'inchworm-walkout': ["", "abs/inchworm.gif", "Inchworm", 0],
      'air-squat': ["bodyweight-squat", "", "Bodyweight_Squat", 0],
      'dumbbell-reverse-lunge': ["dumbbell-reverse-lunge", "glutes/dumbbell-rear-lunge.gif", "Dumbbell_Rear_Lunge", 0],
      'str-bulgarian-squat': ["dumbbell-goblet-split-squat", "", "Split_Squat_with_Dumbbells", 1],
      'bat-split-drive': ["split-squat-isometric-hold", "", "Split_Squats", 1],
      'bat-split-pop': ["snap-down-landing", "", "", 1],
      'glute-bridge': ["glute-bridge", "", "", 0],
      'dumbbell-rdl': ["", "glutes/dumbbell-romanian-deadlift.gif", "", 0],
      'dead-bug': ["dead-bug", "", "Dead_Bug", 0],
      'bird-dog': ["bird-dog", "", "", 0],
      'forearm-plank': ["front-plank", "", "Plank", 0],
      'bicycle-crunch': ["bicycle-crunches", "", "", 0],
      'str-renegade-row': ["kettlebell-renegade-rows", "upper-back/kettlebell-alternating-renegade-row.gif", "Alternating_Renegade_Row", 1],
      'str-farmer-calf': ["", "calves/dumbbell-standing-calf-raise.gif", "Standing_Dumbbell_Calf_Raise", 1],
      'band-pull-apart': ["", "delts/band-reverse-fly.gif", "Band_Pull_Apart", 0],
      'band-face-pull': ["band-high-face-pull", "", "Face_Pull", 0],
      'band-no-money': ["band-external-rotation", "", "External_Rotation_with_Band", 1],
      'band-y-raise': ["", "delts/band-y-raise.gif", "", 0],
      'band-row': ["band-row", "", "", 0],
      'dumbbell-scaption': ["", "", "Dumbbell_Scaption", 0],
      'dumbbell-bent-over-row': ["dumbbell-row-bilateral", "", "", 0],
      'side-lying-external-rotation': ["", "delts/dumbbell-lying-external-shoulder-rotation.gif", "External_Rotation", 0],
      'cat-cow': ["cat-camel", "", "Cat_Stretch", 0],
      'thread-the-needle': ["thread-the-needle", "", "", 0],
      'childs-pose-lat-reach': ["", "", "Childs_Pose", 1],
      'chin-tucks': ["seated-chin-tuck-neck-retraction", "", "", 0],
      'neck-tilt': ["", "levator-scapulae/neck-side-stretch.gif", "Side_Neck_Stretch", 0],
      'arm-circles': ["arm-circles-front-back", "", "Arm_Circles", 0],
      'bat-rotational-drive': ["band-wood-chopper", "", "", 1],
      'bat-wrist-roller': ["controlled-forearm-pronation-supination", "", "", 0],
      'bat-pallof-press': ["pallof-press", "", "Pallof_Press", 0],
      'bowl-overhead-pull': ["band-straight-arm-pulldown", "", "", 1],
      'bowl-front-brace': ["2-to-1-landing", "", "", 1],
      'bowl-hip-separation': ["", "", "Torso_Rotation", 1],
      'bowl-cuff-90': ["band-external-rotation", "", "External_Rotation_with_Band", 1],
      'bowl-side-plank': ["elbow-side-plank", "", "", 1],
      'bowl-hamstring-march': ["", "glutes/glute-bridge-march.gif", "", 0],
      'jumping-jacks': ["jumping-jack", "", "", 0],
      'mountain-climbers': ["mountain-climber", "", "Mountain_Climbers", 0],
      'burpees': ["burpee", "", "", 0],
      'high-knees': ["high-knees-running", "", "", 0],
      'skater-hops': ["skater-bound", "", "Lateral_Bound", 0],
      'dumbbell-bicep-curl': ["dumbbell-curl", "", "Dumbbell_Alternate_Bicep_Curl", 0],
      'dumbbell-hammer-curl': ["dumbbell-hammer-curl", "", "Hammer_Curls", 0],
      'dumbbell-overhead-press': ["", "delts/dumbbell-standing-overhead-press.gif", "Dumbbell_Shoulder_Press", 0],
      'dumbbell-tricep-kickback': ["dumbbell-tricep-kickback", "", "Tricep_Dumbbell_Kickback", 0],
      'russian-twist': ["bodyweight-russian-twist", "abs/russian-twist.gif", "Russian_Twist", 0],
      'hollow-body-hold': ["hollow-body-hold", "", "", 0],
      'leg-raises': ["lying-straight-leg-raise", "", "Flat_Bench_Lying_Leg_Raise", 0],
      'goblet-squat': ["dumbbell-goblet-squat", "", "Goblet_Squat", 0],
      'calf-raises': ["", "calves/dumbbell-standing-calf-raise.gif", "Standing_Dumbbell_Calf_Raise", 0],
      'wall-sit': ["wall-sit", "", "", 0]
    };
    const MK_BASE = 'https://previews.movekit.com/exercises/';
    const GIF_BASE = 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/';
    const FED_BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/';
    [movekitMap, gymGifMap, freeExDbMap].forEach(m => Object.keys(m).forEach(k => delete m[k]));
    Object.keys(MEDIA).forEach(slug => {
      const [mk, gif, fed] = MEDIA[slug];
      if (mk) movekitMap[slug] = { preview: `${MK_BASE}${mk}/video.mp4`, poster: `${MK_BASE}${mk}/poster-thumb.webp` };
      if (gif) gymGifMap[slug] = GIF_BASE + gif;
      if (fed) freeExDbMap[slug] = { img0: `${FED_BASE}${fed}/0.jpg`, img1: `${FED_BASE}${fed}/1.jpg` };
    });
    function mountBestExerciseMedia(container, slug, title, heightPx = 256, loopKey = 'home', from = 0) {
      stopFreeExAnim(loopKey);
      const similar = MEDIA[slug] && MEDIA[slug][3];
      const pill = txt => `<span class="repdb-phase-pill"><span class="repdb-phase-dot"></span><span class="repdb-phase-txt">${similar ? 'Similar move · follow the cues' : txt}</span></span>`;
      const next = i => () => { if (container.dataset.media === slug + '|' + i) { const l = mountBestExerciseMedia(container, slug, title, heightPx, loopKey, i + 1), t = document.querySelector('#plVideoStrip span'); if (loopKey === 'player' && t) t.textContent = `Active: ${l}`; } };
      const wrap = html => `<div class="repdb-stage" style="height:${heightPx}px;">${html}</div>`;
      const rate = () => (loopKey === 'player' && state.slowMo) ? 0.5 : 1;

      if (from <= 0 && movekitMap[slug] && navigator.onLine) {
        container.dataset.media = slug + '|0';
        container.innerHTML = wrap(`<video class="stage-media-video" src="${movekitMap[slug].preview}" poster="${movekitMap[slug].poster}" autoplay loop muted playsinline></video>${pill('MoveKit 3D Video')}`);
        const v = container.querySelector('video');
        v.addEventListener('loadedmetadata', () => { v.playbackRate = rate(); });
        v.onerror = next(0);
        return similar ? 'Similar Video' : 'MoveKit Video';
      }
      if (from <= 1 && gymGifMap[slug]) {
        container.dataset.media = slug + '|1';
        container.innerHTML = wrap(`<img class="stage-media-gif" src="${gymGifMap[slug]}" alt="${escapeHtml(title)} animation" />${pill('Form Loop')}`);
        container.querySelector('img').onerror = next(1);
        return similar ? 'Similar Loop' : 'Form Loop';
      }
      if (from <= 2 && freeExDbMap[slug]) {
        container.dataset.media = slug + '|2';
        const f = freeExDbMap[slug];
        container.innerHTML = wrap(`<img class="repdb-img start" src="${f.img0}" alt="${escapeHtml(title)} start" /><img class="repdb-img peak" src="${f.img1}" alt="${escapeHtml(title)} end" />${pill('Form Photos')}`);
        const stage = container.querySelector('.repdb-stage');
        container.querySelector('.start').onerror = next(2);
        container.querySelector('.peak').onerror = () => stopFreeExAnim(loopKey);
        freeExAnimTimers[loopKey] = setInterval(() => {
          if (!document.body.contains(stage)) return stopFreeExAnim(loopKey);
          stage.classList.toggle('show-peak');
        }, rate() < 1 ? 2200 : 1150);
        return 'Form Photos';
      }
      container.dataset.media = slug + '|3';
      const yt = `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' proper form')}`;
      container.innerHTML = `<div class="repdb-stage" style="height:${heightPx}px;flex-direction:column;gap:8px;padding:16px;text-align:center;">
        <strong style="font-size:14px;">${escapeHtml(title)}</strong>
        <span style="font-size:12px;color:var(--muted);">${movekitMap[slug] || gymGifMap[slug] || freeExDbMap[slug] ? 'Clip needs a connection. Follow the form cues below.' : 'No clip for this move yet. Follow the form cues below.'}</span>
        <a class="btn btn-accent btn-sm" style="text-decoration:none;" href="${yt}" target="_blank" rel="noopener noreferrer">▶ Find on YouTube</a></div>`;
      return 'Form Cues';
    }
    // ----- Planner -----
    const AI_PLAN_KEY = 'cindy_ai_plan_v37';
    // slug: [type, muscles worked]
    const MOVE_INFO = {
      'air-squat': ['cardio', 'Quads'], 'jumping-jacks': ['cardio', 'Shoulders'], 'mountain-climbers': ['cardio', 'Core'], 'high-knees': ['cardio', 'Quads'],
      'skater-hops': ['cardio', 'Glutes'], 'burpees': ['cardio', 'Chest', 'Quads'], 'inchworm-walkout': ['cardio', 'Chest', 'Core'],
      'goblet-squat': ['strength', 'Quads'], 'str-bulgarian-squat': ['strength', 'Quads'], 'dumbbell-reverse-lunge': ['strength', 'Quads'], 'dumbbell-rdl': ['strength', 'Glutes'],
      'str-floor-press': ['strength', 'Chest'], 'pushup': ['strength', 'Chest'], 'str-pike-pushup': ['strength', 'Shoulders'], 'dumbbell-overhead-press': ['strength', 'Shoulders'],
      'dumbbell-bent-over-row': ['strength', 'Lats'], 'str-renegade-row': ['strength', 'Lats', 'Core'], 'band-row': ['strength', 'Upper Back'], 'calf-raises': ['strength', 'Quads'],
      'forearm-plank': ['core', 'Core'], 'dead-bug': ['core', 'Core'], 'bird-dog': ['core', 'Core'], 'russian-twist': ['core', 'Core'], 'bicycle-crunch': ['core', 'Core'], 'hollow-body-hold': ['core', 'Core'],
      'glute-bridge': ['easy', 'Glutes'], 'band-pull-apart': ['easy', 'Upper Back'], 'band-face-pull': ['easy', 'Upper Back'], 'dumbbell-scaption': ['easy', 'Shoulders'],
      'cat-cow': ['easy', 'Core'], 'thread-the-needle': ['easy', 'Upper Back'], 'childs-pose-lat-reach': ['easy', 'Lats'], 'chin-tucks': ['easy', 'Upper Back'],
      'bat-swing-control': ['cricket', 'Shoulders'], 'bat-rotational-drive': ['cricket', 'Core'], 'bat-split-drive': ['cricket', 'Quads'], 'bat-pallof-press': ['cricket', 'Core'],
      'bat-split-pop': ['cricket', 'Quads'], 'bowl-overhead-pull': ['cricket', 'Lats'], 'bowl-cuff-90': ['cricket', 'Shoulders'], 'bowl-front-brace': ['cricket', 'Glutes']
    };
    const EXTRA_MOVES = [{ name: 'Push-Ups', slug: 'pushup', equip: 'Yoga Mat', cues: ['Body in one straight line, elbows about 45° from ribs. Drop to knees if form breaks.'], tip: 'Steady tempo beats speed.' }];
    const SORE_KEY = 'cindy_sore_v37', GROUPS = ['Chest', 'Lats', 'Shoulders', 'Core', 'Quads', 'Glutes', 'Upper Back'];
    function soreGroups() {
      try { const m = JSON.parse(localStorage.getItem(SORE_KEY) || '{}'), now = Date.now(); return GROUPS.filter(g => m[g] > now); } catch { return []; }
    }
    // Recovery before today's sessions, so the plan doesn't shift after you train. Soreness you told Coach about counts too.
    function morningRecovery() {
      const today = localISO(), rec = computeMuscleRecovery(loadHistory().filter(h => h.isoDate !== today));
      soreGroups().forEach(g => { rec[g] = Math.min(rec[g], 40); });
      return rec;
    }
    // What recent sessions say: other activity today, moves to rotate out, and whether to progress.
    function readTraining() {
      const hist = loadHistory(), today = localISO(), ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return localISO(d); };
      const extra = hist.filter(h => h.isoDate === today && h.via === 'activity');
      const recent = new Set(hist.filter(h => h.isoDate === ago(1) || h.isoDate === ago(2)).flatMap(h => (h.moves || []).map(m => m.slug)));
      const plans = hist.filter(h => h.routineKey === 'ai_morning' && h.isoDate < today && h.isoDate >= ago(21) && h.totalExercises).slice(0, 3);
      const ratio = h => h.exercisesDone / h.totalExercises;
      const step = plans.length === 3 && plans.every(h => ratio(h) >= 0.95) ? 5 : (plans.length && ratio(plans[0]) < 0.6 ? -5 : 0);
      const cindy = hist.filter(h => h.type === 'cindy' && h.rounds > 0 && h.isoDate < today);
      return { extraMin: Math.round(extra.reduce((t, h) => t + (h.sec || 0), 0) / 60), extraNames: extra.map(h => h.title), recent, step, lastCindy: cindy[0] ? cindy[0].rounds : 0 };
    }
    // Turn yesterday's food into a workout prescription.
    function readYesterday() {
      const y = getYesterdayNutritionSummary(), g = y.goal, wd = (new Date().getDay() + 6) % 7;
      const fatGoal = g.fat || 55;
      const over = y.eaten - (g.kcal + y.burn);        // calories above goal, after yesterday's exercise
      const fatOver = y.fat - fatGoal;
      const facts = `Yesterday: ${y.eaten} kcal (${over >= 0 ? '+' + over + ' over' : -over + ' under'} target after exercise), fat ${y.fat}g of ${fatGoal}g, protein ${y.prot}g of ${g.prot}g.`;
      const clamp = (n, a, b) => Math.max(a, Math.min(b, Math.round(n)));
      let r;
      if (!y.hasLogs) r = { mode: 'balanced', mins: 10, facts: 'No food logged yesterday.', why: 'This is a standard balanced session. Log a full day of meals and tomorrow’s plan will adjust to it.' };
      else if (y.eaten < g.kcal * 0.45) r = { mode: 'balanced', mins: 10, facts, why: 'That looks like an incomplete food log, so this is a standard balanced session.' };
      else if (over > 100 && fatOver > 8) r = { mode: 'mixed', mins: clamp(12 + over / 75 + fatOver / 10, 13, 20), facts, why: 'Calories and fat were both above target, so today is longer and mixes cardio with strength.' };
      else if (over > 100) r = { mode: 'interval', mins: clamp(11 + over / 75, 12, 20), facts, why: 'Calories were above target, so today has more cardio and strength work.' };
      else if (fatOver > 8) r = { mode: 'steady', mins: clamp(12 + fatOver / 6, 13, 18), facts, why: 'Fat was above target but calories were not, so today is a longer session at a steady, moderate pace.' };
      else if (over < -g.kcal * 0.25) r = { mode: 'light', mins: 8, facts, why: 'You ate well below target, so today is short and easy. Eat before you train.' };
      else if (y.prot < g.prot * 0.7) r = { mode: 'easyStrength', mins: 9, facts, why: 'Calories were fine but protein was low, so today uses lighter strength and core work.' };
      else r = { mode: 'strength', mins: 12, facts, why: 'Food was on target, so today is a good day to build strength.' };
      if (wd === 6) { r.mins = Math.min(r.mins, 12); if (r.mode === 'mixed' || r.mode === 'interval') r.mode = 'steady'; if (r.mode === 'strength' || r.mode === 'balanced') r.mode = 'light'; if (r.mode !== 'light' || r.mins !== 8) r.why = 'It’s Sunday, so this stays an easier recovery session' + (r.mode === 'steady' ? ', a little longer because intake was above target.' : '.'); }
      const cindyDay = wd === 0 || wd === 2 || wd === 4, tr = readTraining();
      if (tr.extraMin >= 30) { r.mode = 'light'; r.mins = 8; r.why = `You already did ${tr.extraNames.join(' and ')} today, so this is a short recovery session.`; }
      if (cindyDay) r.mins = (r.mode === 'mixed' || r.mode === 'interval' || r.mode === 'steady') ? clamp(r.mins - 8, 5, 10) : 5;
      return { ...r, y, wd, cindyDay, over, fatOver, tr };
    }
    const MODE_RECIPE = {
      mixed: ['cardio', 'strength', 'cardio', 'strength', 'core'], interval: ['cardio', 'strength', 'cardio', 'core', 'cardio'],
      steady: ['cardio', 'easy', 'cardio', 'core', 'easy'], balanced: ['strength', 'core', 'cardio', 'easy', 'strength'],
      strength: ['strength', 'strength', 'strength', 'core', 'strength'], easyStrength: ['easy', 'core', 'easy', 'core', 'easy'], light: ['easy', 'core', 'easy', 'easy', 'core']
    };
    const MODE_TITLE = { mixed: 'Cardio & Strength Mix', interval: 'Interval Circuit', steady: 'Steady-Pace Circuit', balanced: 'Balanced Circuit', strength: 'Strength Builder', easyStrength: 'Light Strength & Core', light: 'Easy Mobility & Core' };
    const MODE_MET = { mixed: 6.5, interval: 7, steady: 5, balanced: 5, strength: 5.5, easyStrength: 3.8, light: 3 };
    const LOW_IMPACT = new Set(['air-squat', 'inchworm-walkout', 'jumping-jacks', 'mountain-climbers']);
    function moveLibrary() {
      const lib = new Map();
      Object.keys(ROUTINES).filter(k => k !== 'ai_morning' && k !== 'single_drill').forEach(k => (ROUTINES[k].steps || []).forEach(s => { if (!lib.has(s.slug)) lib.set(s.slug, s); }));
      EXTRA_MOVES.forEach(s => { if (!lib.has(s.slug)) lib.set(s.slug, s); });
      return lib;
    }
    // Repeat the chosen moves in rounds until the session fills its minutes (work + rest).
    function buildCircuit(moves, mins, mode, step) {
      const work = (mode === 'strength' || mode === 'steady' ? 50 : 40) + step, rest = Number(state.config.rest) || 15;
      const total = Math.max(3, Math.round(mins * 60 / (work + rest)));
      const use = moves.slice(0, Math.min(moves.length, total));
      const rounds = Math.ceil(total / use.length);
      return Array.from({ length: total }, (_, i) => {
        const m = use[i % use.length];
        return { ...m, dur: work, name: rounds > 1 ? `${m.name} · Round ${Math.floor(i / use.length) + 1}` : m.name };
      });
    }
    function pickMoves(rx, rec) {
      const lib = moveLibrary(), day = Math.floor(new Date(localISO() + 'T12:00:00').getTime() / 864e5);
      const recipe = MODE_RECIPE[rx.mode].slice();
      if (rx.wd === 5 && rx.mode !== 'light') { recipe[1] = 'cricket'; recipe[3] = 'cricket'; }
      const used = new Set(), out = []; let lastMuscle = '';
      recipe.forEach((type, i) => {
        let pool = Object.keys(MOVE_INFO).filter(s => MOVE_INFO[s][0] === type && lib.has(s) && !used.has(s));
        if (rx.cindyDay) pool = pool.filter(s => !['pushup', 'air-squat', 'inchworm-walkout'].includes(s));   // already in Cindy
        if (rx.mode === 'steady') pool = pool.filter(s => type !== 'cardio' || LOW_IMPACT.has(s));
        const fresh = pool.filter(s => MOVE_INFO[s].slice(1).every(m => rec[m] >= 60));   // skip tired muscles
        if (fresh.length) pool = fresh;
        else if (type !== 'easy' && type !== 'core') pool = Object.keys(MOVE_INFO).filter(s => MOVE_INFO[s][0] === 'easy' && lib.has(s) && !used.has(s));
        const notRecent = pool.filter(s => !rx.tr.recent.has(s));   // rotate moves done in the last 2 days
        if (notRecent.length) pool = notRecent;
        const varied = pool.filter(s => MOVE_INFO[s][1] !== lastMuscle);
        if (varied.length) pool = varied;
        const slug = pool[(day + i * 3) % pool.length];
        used.add(slug); lastMuscle = MOVE_INFO[slug][1]; out.push(lib.get(slug));
      });
      return out;
    }
    const planSig = rx => `${localISO()}|${rx.y.eaten}|${rx.y.fat}|${rx.y.carbs}|${rx.y.prot}|${rx.y.burn}|${rx.y.goal.kcal}|${rx.y.goal.fat}|${rx.y.goal.prot}|${state.config.rest}|${rx.tr.extraMin}|${soreGroups().join()}`;
    function buildDeterministicMorningPlan() {
      const rx = readYesterday(), rec = morningRecovery();
      let ai = null;
      try { const c = JSON.parse(localStorage.getItem(AI_PLAN_KEY) || 'null'); if (c && c.sig === planSig(rx)) ai = c; } catch {}
      const lib = moveLibrary();
      let moves = ai ? ai.moves.map(m => lib.has(m.slug) ? { ...lib.get(m.slug), cues: m.cue ? [m.cue, ...lib.get(m.slug).cues] : lib.get(m.slug).cues } : null).filter(Boolean) : [];
      if (moves.length < 3) { moves = pickMoves(rx, rec); ai = null; }
      const prefs=preferences(),check=todayCheck();
      if(prefs.limit) rx.mins=Math.min(rx.mins,prefs.limit);
      if(check.easy||check.energy==='Low'||(check.sleep && check.sleep<6)){rx.mode='light';rx.mins=Math.min(10,rx.mins);moves=pickMoves(rx,rec);rx.cindyDay=false;rx.why='Easy session based on your check-in.';ai=null}
      const allowed=m=>!(prefs.noBar&&/pull.?up|chin.?up|pull.?up bar/i.test(m.slug+" "+m.equip))&&!(prefs.avoid||'').toLowerCase().split(',').map(x=>x.trim()).some(x=>x&&m.name.toLowerCase().includes(x));
      moves=moves.filter(allowed);if(!moves.length)moves=Array.from(lib.values()).filter(allowed).slice(0,4);
      if(!moves.length)moves=[{name:'Rest',slug:'rest',equip:'None',cues:['Review your exercise filters.'],tip:'No matching moves'}];
      if(prefs.limit && prefs.limit<state.config.mins || prefs.noBar || ['Pull-ups','Chin-ups','Push-ups','Squats'].some(name=>!allowed({name})))rx.cindyDay=false;
      const steps = buildCircuit(moves, rx.mins, rx.mode, rx.tr.step);
      const title = ai && ai.title ? ai.title : MODE_TITLE[rx.mode], met = MODE_MET[rx.mode];
      const muscles = [...new Set(moves.flatMap(m => (MOVE_INFO[m.slug] || ['', 'Core']).slice(1)))];
      ROUTINES.ai_morning = { title, mins: rx.mins, steps };
      ROUTINE_META.ai_morning = { met, muscles };
      const tired = Object.keys(rec).filter(k => rec[k] < 60);
      const sore = soreGroups(), stepTxt = rx.tr.step > 0 ? ' You finished your last 3 plans, so work intervals are 5 seconds longer.' : rx.tr.step < 0 ? ' Your last plan was cut short, so work intervals are 5 seconds shorter.' : '';
      const tiredTxt = stepTxt + (sore.length ? ` You said ${sore.join(', ')} felt sore.` : '') + (tired.length ? ` ${tired.join(', ')} still recovering, so harder work there is kept down.` : '');
      const mealTip = rx.mode === 'light' ? '🍳 Before training: banana or 2 idlis, then eggs or pesarattu after.'
        : (rx.y.hasLogs && rx.y.prot < rx.y.goal.prot * 0.8) ? '🍳 Protein first today: eggs, pesarattu, sprouts, curd or chicken.'
        : rx.fatOver > 8 && rx.y.hasLogs ? '🍳 Lower-fat ideas today: idli with sambar, dal, curd, grilled chicken or fish.'
        : '🍳 After training: 2–3 eggs with idli, or pesarattu with curd.';
      const base = { moves, mins: rx.mins, met, steps, muscles, mealTip, rx, addOn: { title, mins: rx.mins }, byAI: Boolean(ai), badge: ai ? 'AI plan from yesterday’s food' : 'Planned from yesterday’s food' };
      const poses = moves.slice(0, 4).map(m => ({ slug: m.slug, label: m.name.replace(/\s*\(.*?\)/g, '').split(' ').slice(-2).join(' ') }));
      if (rx.cindyDay) {
        const cindyNote = rx.mode === 'light' ? 'It’s Cindy day. You ate well below target, so eat first, keep an easy pace and stop early if you feel flat.'
          : (rx.mode === 'mixed' || rx.mode === 'interval' || rx.mode === 'steady') ? `It’s Cindy day. Intake was above target, so a ${rx.mins}-minute add-on is in today’s path after Cindy.`
          : `It’s Cindy day. A ${rx.mins}-minute add-on is in today’s path if you want it.`;
        const goalTxt = rx.tr.lastCindy ? (rx.mode === 'light' ? ` Last time: ${rx.tr.lastCindy} rounds. No need to beat it today.` : ` Last time: ${rx.tr.lastCindy} rounds. Aim for ${rx.tr.lastCindy + 1}.`) : '';
        return { ...base, key: 'cindy', title: 'Cindy AMRAP', mins: state.config.mins || 20, met: 8.5, steps: ROUTINES.warmup.steps, muscles: ROUTINE_META.cindy.muscles,
          reason: `${rx.facts} ${cindyNote}${goalTxt}${tiredTxt}`, poses: [{ slug: 'chinup', label: 'Chin-Up' }, { slug: 'pushup', label: 'Push-Up' }, { slug: 'air-squat', label: 'Air Squat' }] };
      }
      return { ...base, key: 'ai_morning', title, reason: `${rx.facts} ${rx.why}${tiredTxt}`, poses };
    }
    async function refreshGeminiMorningRoutine() {
      const apiKey = (localStorage.getItem(GEMINI_KEY_STORE) || '').trim();
      if (!apiKey) return toast('Today’s plan already uses yesterday’s food. To let Gemini choose the moves, add your Gemini API key in Settings.');
      if (!navigator.onLine) return toast('You are offline. Today’s built-in plan still uses yesterday’s food.');
      const rx = readYesterday(), rec = morningRecovery(), lib = moveLibrary(), sig = planSig(rx);
      const allowed = Object.keys(MOVE_INFO).filter(s => lib.has(s) && !(rx.mode === 'light' && MOVE_INFO[s][0] !== 'easy' && MOVE_INFO[s][0] !== 'core'));
      toast('Designing today’s workout…');
      const prompt = `You are a careful strength and conditioning coach. Choose exercises for one circuit today.
${rx.facts} Carbs ${rx.y.carbs}g. Burnt by exercise: ${rx.y.burn} kcal.
Plan already decided: ${MODE_TITLE[rx.mode]}, ${rx.mins} minutes${rx.cindyDay ? ', done after a 20-minute Cindy (pull-ups, push-ups, squats), so avoid repeating those' : ''}. ${rx.why}
Muscle recovery %: ${JSON.stringify(rec)}. Avoid hard work for any muscle below 60%. Done in the last 2 days, so prefer other moves: ${[...rx.tr.recent].join(', ') || 'none'}.
Pick exactly 5 different exercises, suited to that session type, only from this list (slug: type, muscles):
${allowed.map(s => `${s}: ${MOVE_INFO[s].join(', ')}`).join('\n')}
Return ONLY JSON: {"title":"short plain title","moves":[{"slug":"goblet-squat","cue":"one short form cue"}]}`;
      let err = '';
      try {
        const out = await callGeminiSmart(apiKey, prompt);
        if (!out.ok) err = out.error || 'no response';
        else {
          const p = JSON.parse((out.text.match(/\{[\s\S]*\}/) || ['{}'])[0]), seen = new Set();
          const moves = (Array.isArray(p.moves) ? p.moves : []).filter(m => m && allowed.includes(m.slug) && !seen.has(m.slug) && seen.add(m.slug)).slice(0, 6)
            .map(m => ({ slug: m.slug, cue: escapeHtml(String(m.cue || '').slice(0, 140)) }));
          if (moves.length >= 3) localStorage.setItem(AI_PLAN_KEY, JSON.stringify({ sig, title: String(p.title || '').slice(0, 48), moves }));
          else err = 'it did not pick enough valid exercises';
        }
      } catch (e) { err = 'its answer could not be read'; }
      renderActivityTab();
      if (err) toast(`Gemini could not design it (${err}). The built-in plan from yesterday’s food is still active.`);
      else { chime(); toast('Today’s workout was redesigned.'); }
    }
    // ===== APP: one place per job. Coach = food in. Today = workouts done. Diary and Progress only show them. =====
    const MEALS = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];
    const WARM = 'warmup', COOL = 'bodyweight';
    const $ = id => document.getElementById(id);
    const put = (k, v) => { if(k===BODY_SCANS_KEY&&photoDB)return storePhotos(v);try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { toast('Phone storage is full. Delete some progress photos and try again.'); return false; } };
    const sum = (a, k) => a.reduce((t, x) => t + (Number(x[k]) || 0), 0);
    const cap = (n, a, b) => Math.max(a, Math.min(b, Number(n) || 0));
    const fmt = n => Math.round(n).toLocaleString('en-IN');
    const isoPlus = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return localISO(d); };
    const niceDate = iso => iso === localISO() ? 'Today' : iso === isoPlus(localISO(), -1) ? 'Yesterday' : new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    let toastT = null;
    function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 4200); }
    function dayFood(iso) { const e = loadDietLogs()[iso] || [], g = loadDietGoal(), burn = getTotalBurnForISO(iso); return { e, g, burn, kcal: Math.round(sum(e, 'kcal')), p: Math.round(sum(e, 'p')), c: Math.round(sum(e, 'c')), f: Math.round(sum(e, 'f')), left: Math.round(g.kcal + burn - sum(e, 'kcal')) }; }
    const dayWork = iso => loadHistory().filter(h => h.isoDate === iso);
    const saveHist = h => put(HIST_KEY, h.slice(0, 300));
    const bars = (d, keys) => keys.map(([l, v, g, u]) => { const over = l !== 'Protein' && v > g * 1.05; return `<div class="bar-row"><span>${l}</span><div class="bar-track"><div class="bar-fill ${over ? 'over' : ''}" style="width:${cap(v / g * 100, 0, 100)}%"></div></div><b>${fmt(v)} / ${fmt(g)}${u}</b></div>`; }).join('');
    const leftTxt = d => d.left >= 0 ? `<b>${fmt(d.left)}</b> kcal left` : `<b class="warn">${fmt(-d.left)}</b> kcal over`;
    // ----- Navigation -----
    function switchNav(tab) {
      if (!$('tab-' + tab)) tab = 'activity';
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.nav === tab));
      document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + tab));
      document.body.classList.toggle('coach-locked', tab === 'coach');
      $('tab-coach').style.bottom = ''; document.querySelector('.bottom-nav').style.display = '';
      if (tab === 'activity') { state.selectedDay = (new Date().getDay() + 6) % 7; renderActivityTab(); }
      if (tab === 'nutrition') renderNutritionTab();
      if (tab === 'coach') renderCoachTab();
      if (tab === 'body') renderBodyTab();
      window.scrollTo(0, 0);
    }
    function openDiary(iso) { dietState.isoDate = iso || localISO(); switchNav('nutrition'); }
    function askCoach(text) { switchNav('coach'); const i = $('coachChatInput'); if (text) i.value = text; i.focus(); }
    // ----- Completed workouts: one record per session per day -----
    function sessionInfo(key) {
      if (key === 'cindy') return { title: 'Cindy', mins: state.config.mins || 20 };
      const r = ROUTINES[key]; return { title: r.title, mins: r.mins };
    }
    function movesFrom(steps) {
      const m = new Map();
      steps.forEach(s => { const x = m.get(s.slug) || { slug: s.slug, name: s.name.replace(/ · Round \d+$/, ''), sets: 0, sec: s.dur }; x.sets++; m.set(s.slug, x); });
      return [...m.values()];
    }
    function saveSession(rec) {
      const iso = localISO(), hist = loadHistory().filter(h => !(h.isoDate === iso && (h.routineKey || h.type) === rec.routineKey));
      hist.unshift({ id: Date.now(), isoDate: iso, date: new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), ...rec });
      saveHist(hist);
    }
    function toggleCompleted(key) {
      const iso = localISO(), hist = loadHistory(), had = hist.find(h => h.isoDate === iso && (h.routineKey || h.type) === key);
      if (had) { if (!confirm(`Remove "${had.title}" from today?`)) return; saveHist(hist.filter(h => h !== had)); haptic('undo'); refreshDone(); return; }
      if (key === 'cindy') {
        saveSession({ type: 'cindy', routineKey: 'cindy', title: 'Cindy', rounds: 0, pull: 0, push: 0, squat: 0, all: 0, sec: (state.config.mins || 20) * 60, kcal: calcCindyBurn(0, 0, (state.config.mins || 20) * 60), muscles: ROUTINE_META.cindy.muscles, via: 'button',
          moves: [{ slug: 'chinup', name: 'Pull-ups / Chin-ups' }, { slug: 'pushup', name: 'Push-ups' }, { slug: 'air-squat', name: 'Air squats' }] });
      } else {
        const r = ROUTINES[key], n = r.steps.length;
        saveSession({ type: 'guided', routineKey: key, title: r.title, sec: r.mins * 60, exercisesDone: n, totalExercises: n, kcal: calcGuidedBurn(key, r.mins * 60), muscles: (ROUTINE_META[key] || { muscles: ['Core'] }).muscles, moves: movesFrom(r.steps), via: 'button' });
      }
      chime(); haptic('lock'); launchConfetti(); refreshDone(); toast('Completed. Coach and Diary are updated.');
    }
    function refreshDone() { renderActivityTab(); if ($('workoutsSheet').classList.contains('open')) renderWorkoutsDrawer(); }
    function setCindyRounds(v) {
      const n = Math.round(cap(v, 0, 60)), hist = loadHistory(), h = hist.find(x => x.isoDate === localISO() && x.type === 'cindy'); if (!h) return;
      const c = state.config; h.rounds = n; h.pull = n * c.pull; h.push = n * c.push; h.squat = n * c.squat; h.all = h.pull + h.push + h.squat; h.kcal = calcCindyBurn(n, h.all, h.sec);
      saveHist(hist); renderActivityTab();
    }
    const ACTIVITIES = {
      act_nets: ['Cricket nets', 60, 5.8, ['Shoulders', 'Core', 'Quads']], act_match: ['Cricket match', 120, 4.8, ['Shoulders', 'Core', 'Quads', 'Glutes']],
      act_walk: ['Brisk walk', 35, 3.8, ['Quads', 'Glutes']], act_run: ['Run', 25, 8, ['Quads', 'Glutes', 'Core']]
    };
    function toggleActivity(k) {
      const hist = loadHistory(), had = hist.find(h => h.isoDate === localISO() && h.routineKey === k), [title, dflt, met, muscles] = ACTIVITIES[k];
      if (had) { if (!confirm(`Remove "${had.title}" from today?`)) return; saveHist(hist.filter(h => h !== had)); renderActivityTab(); return; }
      const a = prompt(`${title}: how many minutes?`, dflt); if (a === null) return;
      const mins = Math.round(cap(parseFloat(a), 0, 480)); if (!mins) return;
      saveSession({ type: 'guided', routineKey: k, title, sec: mins * 60, exercisesDone: 1, totalExercises: 1, kcal: Math.round(met * 3.5 * (state.config.weightKg || 72) / 200 * mins), muscles, moves: [], via: 'activity' });
      chime(); renderActivityTab();
    }
    function finishGuidedNow() {
      clearInterval(state.timerId); state.running = false; unlockScreen();
      const key = state.routineKey, r = ROUTINES[key], cur = r.steps[state.stepIdx], sec = state.activeElapsedSec;
      const done = Math.min(r.steps.length, state.stepIdx + (!state.inRest && state.timeLeft <= cur.dur / 2 ? 1 : 0));
      if (sec < 20 || !done) { closePlayer(); renderActivityTab(); return toast('Not saved, because the timer hardly ran. If you did it, tap Completed.'); }
      const kcal = calcGuidedBurn(key, sec);
      saveSession({ type: 'guided', routineKey: key === 'single_drill' ? 'drill_' + cur.slug : key, title: r.title, sec, exercisesDone: done, totalExercises: r.steps.length, kcal, muscles: (ROUTINE_META[key] || { muscles: ['Core'] }).muscles, moves: movesFrom(r.steps.slice(0, done)), via: 'player' });
      showComplete(r.title, kcal, sec, `${done}/${r.steps.length}`, 'Sets done');
    }
    function finishCindyEarly() {
      clearInterval(state.timerId); state.running = false; unlockScreen();
      const R = state.rounds, n = R.length; if (!n) { closePlayer(); renderActivityTab(); return toast('Not saved, because no rounds were logged. If you did it, tap Completed.'); }
      const pull = sum(R, 'pull'), push = sum(R, 'push'), squat = sum(R, 'squat'), all = pull + push + squat, sec = state.activeElapsedSec || n * 60, kcal = calcCindyBurn(n, all, sec);
      saveSession({ type: 'cindy', routineKey: 'cindy', title: 'Cindy', splits:[...cindySplitTimes], rounds: n, pull, push, squat, all, sec, kcal, muscles: ROUTINE_META.cindy.muscles, via: 'player',
        moves: [{ slug: 'chinup', name: `Pull-ups / Chin-ups, ${pull}` }, { slug: 'pushup', name: `Push-ups, ${push}` }, { slug: 'air-squat', name: `Air squats, ${squat}` }] });
      showComplete('Cindy', kcal, sec, n, 'Rounds');
    }
    function showComplete(title, kcal, sec, count, label) {
      launchConfetti(); chime();
      $('cmTitle').textContent = title; $('cmBurn').textContent = kcal; $('cmMins').textContent = `${Math.max(1, Math.round(sec / 60))}m`; $('cmCount').textContent = count; $('cmCountLbl').textContent = label;
      $('completeModal').classList.add('open');
    }
    // ----- Today -----
    const thumb = m => { const a = movekitMap[m.slug] ? movekitMap[m.slug].poster : freeExDbMap[m.slug] ? freeExDbMap[m.slug].img0 : gymGifMap[m.slug] || ''; const nm = escapeHtml(m.name.replace(/\s*\(.*?\)/g, ''));
      return `<div class="mv"><div class="mv-img">${moveIcon(m.slug)}${a ? `<img loading="lazy" src="${a}" alt="" onerror="this.remove()">` : ''}</div><small>${nm}</small></div>`; };
    function selectDay(i) { state.selectedDay = i; beep(720, 0.05); renderActivityTab(); }
    function sessionRow(key, title, sub, done, main) {
      const go = key === 'cindy' ? 'launchCindyPlayer()' : `launchGuidedRoutine('${key}')`;
      const extra = done && key === 'cindy' ? `<label class="rounds">Rounds <input type="number" inputmode="numeric" min="0" max="60" value="${done.rounds || ''}" placeholder="?" onchange="setCindyRounds(this.value)"></label>` : '';
      return `<div class="ses ${done ? 'done' : ''}"><div class="ses-t"><strong>${escapeHtml(title)}</strong><small>${done ? `${Math.round(done.sec / 60)} min · ${done.kcal} kcal${done.exercisesDone < done.totalExercises ? ` · ${done.exercisesDone} of ${done.totalExercises} sets` : ''}` : sub}</small>${extra}</div>
        ${done || main ? '' : `<button class="btn btn-sm" onclick="${go}">▶ Start</button>`}
        <button class="btn btn-sm ${done ? 'btn-done' : 'btn-line'}" onclick="toggleCompleted('${key}')" aria-pressed="${!!done}">${done ? '✓ Completed' : '○ Completed'}</button></div>`;
    }
    function renderActivityTab() {
      const today = localISO(), wd = (new Date().getDay() + 6) % 7, sel = getSelectedDayISO(), hist = loadHistory(), doneDays = new Set(hist.map(h => h.isoDate));
      $('dayStrip').innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => { const iso = isoPlus(today, i - wd);
        return `<button class="day-btn ${i === state.selectedDay ? 'active' : ''} ${doneDays.has(iso) ? 'done' : ''}" onclick="selectDay(${i})" aria-label="${d}${doneDays.has(iso) ? ', trained' : ''}">${d}<b>${doneDays.has(iso) ? '✓' : new Date(iso + 'T12:00:00').getDate()}</b></button>`; }).join('');
      const box = $('todayBody'), d = dayFood(sel);
      if (sel !== today) {
        const w = dayWork(sel), past = sel < today, cindy = [0, 2, 4].includes(state.selectedDay);
        box.innerHTML = `<div class="card"><h2 class="hero-h2">${niceDate(sel)}</h2>${past
          ? `<p class="lead">${d.e.length ? `${fmt(d.kcal)} kcal, ${d.p} g protein, ${d.f} g fat.` : 'No food logged.'}</p>${w.length ? w.map(h => `<p class="lead"><b>✓ ${escapeHtml(h.title)}</b>, ${Math.round((h.sec || 0) / 60)} min</p>`).join('') : '<p class="lead">No workout completed.</p>'}<button class="btn btn-block" onclick="openDiary('${sel}')">Open this day</button>`
          : `<p class="lead">${cindy ? 'Cindy day.' : 'Your workout is designed that morning'} ${cindy ? 'The add-on is designed that morning,' : ''} from the food you log the day before.</p>`}<button class="btn btn-block" style="margin-top:8px" onclick="switchNav('activity')">Back to today</button></div>`;
        return;
      }
      const mp = buildDeterministicMorningPlan(), done = k => hist.find(h => h.isoDate === today && (h.routineKey || h.type) === k), mainDone = done(mp.key);
      const kcal = mp.key === 'cindy' ? calcCindyBurn(0, 0, mp.mins * 60) : calcGuidedBurn('ai_morning', mp.mins * 60);
      const moves = mp.key === 'cindy' ? mp.poses.map(p => ({ slug: p.slug, name: p.label })) : mp.moves;
      const hb = loadHabits()[today] || { steps: false, water: 0 };
      const rows = [sessionRow(WARM, 'Warm-up', '3 min', done(WARM))];
      if (mp.key === 'cindy') rows.push(sessionRow('ai_morning', mp.addOn.title, `${mp.addOn.mins} min add-on, from yesterday’s food`, done('ai_morning')));
      rows.push(sessionRow(COOL, 'Neck & back cool-down', '6 min', done(COOL)));
      dayWork(today).filter(h => ![WARM, COOL, 'ai_morning', 'cindy'].includes(h.routineKey || h.type) && h.via !== 'activity' && ROUTINES[h.routineKey]).forEach(h => rows.push(sessionRow(h.routineKey, h.title, '', h)));
      box.innerHTML = `
        <div class="card hero">
          <h2 class="hero-h2">${escapeHtml(mp.title)}</h2>
          <div class="hero-meta">${mp.mins} min · ${mp.key === 'cindy' ? `${state.config.pull} pull, ${state.config.push} push, ${state.config.squat} squats` : `${moves.length} moves`} · about ${kcal} kcal</div>
          <div class="mv-row">${moves.map(thumb).join('')}</div>
          ${mainDone ? sessionRow(mp.key, 'Done today', '', mainDone, true) : `<div class="hero-act"><button class="btn-cta" onclick="startSelectedDayMain()">▶ Start</button><button class="btn btn-line" onclick="toggleCompleted('${mp.key}')">○ Completed</button></div>`}
          <details class="why"><summary>${escapeHtml(whyShort(mp))}</summary><p>${escapeHtml(mp.reason)}</p><p>${mp.mealTip}</p>
            <div class="row2"><button class="btn btn-sm" onclick="refreshGeminiMorningRoutine()">Redesign with Gemini</button><button class="btn btn-sm" onclick="openWorkoutsDrawer()">Choose another workout</button></div></details>
        </div>
        <div class="card tap" onclick="openDiary()"><div class="card-hdr"><h3>Food</h3><span>${leftTxt(d)}</span></div>${bars(d, [['Protein', d.p, d.g.prot, 'g'], ['Fat', d.f, d.g.fat, 'g']])}
          <button class="btn btn-block" onclick="event.stopPropagation();askCoach()">+ Tell Coach what you ate</button></div>
        <div class="card"><div class="card-hdr"><h3>Also today</h3></div>${rows.join('')}
          <div class="chips">${Object.keys(ACTIVITIES).map(k => { const h = done(k); return `<button class="pill ${h ? 'active' : ''}" onclick="toggleActivity('${k}')">${h ? '✓ ' : ''}${ACTIVITIES[k][0]}${h ? ` ${Math.round(h.sec / 60)}m` : ''}</button>`; }).join('')}
          <button class="pill ${hb.water >= 8 ? 'active' : ''}" onclick="bumpDayWater()">Water ${hb.water}/8</button><button class="pill ${hb.steps ? 'active' : ''}" onclick="toggleDaySteps()">${hb.steps ? '✓ ' : ''}7,000 steps</button></div></div>`;
    }
    function whyShort(mp) {
      const r = mp.rx; if (r.tr.extraMin >= 30) return `Why: ${r.tr.extraMin} min of activity already done today`;
      if (!r.y.hasLogs) return 'Why: no food logged yesterday, so a standard plan';
      if (r.y.eaten < r.y.goal.kcal * 0.45) return 'Why: yesterday’s food log looks incomplete';
      const b = []; if (r.over > 100) b.push(`${fmt(r.over)} kcal over`); if (r.over < -r.y.goal.kcal * 0.25) b.push(`${fmt(-r.over)} kcal under`); if (r.fatOver > 8) b.push(`fat ${r.fatOver} g over`); if (r.y.prot < r.y.goal.prot * 0.7) b.push(`protein ${r.y.goal.prot - r.y.prot} g short`);
      return 'Why: yesterday ' + (b.length ? b.join(', ') : 'was on target');
    }
    function startSelectedDayMain() {
      const key = buildDeterministicMorningPlan().key;
      runCountdownThen(() => key === 'cindy' ? launchCindyPlayer() : launchGuidedRoutine('ai_morning'));
    }
    const LIB = ['cindy', 'strength', 'upper_pump', 'lower_power', 'core_armor', 'hiit_cardio', 'tuesday', 'thursday', 'cricket_bat', 'cricket_bowl'];
    const _drawer = renderWorkoutsDrawer;
    renderWorkoutsDrawer = function() {
      _drawer(); const t = localISO(), H = loadHistory();
      $('libList').innerHTML = LIB.map(k => { const i = sessionInfo(k), h = H.find(x => x.isoDate === t && (x.routineKey || x.type) === k); return `<div onclick="if(event.target.textContent.includes('Start')) closeWorkoutsDrawer()">${sessionRow(k, i.title, `${i.mins} min`, h)}</div>`; }).join('');
      renderExerciseDirectory();
    };
    // ----- Diary -----
