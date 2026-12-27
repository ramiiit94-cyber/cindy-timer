    function renderNutritionTab() {
      const iso = dietState.isoDate, d = dayFood(iso), w = dayWork(iso), today = localISO();
      $('diaryBody').innerHTML = `
        <div class="card"><div class="card-hdr"><button class="btn btn-sm" onclick="shiftDietDate(-1)" aria-label="Previous day">◀</button><h3 style="font-size:16px">${niceDate(iso)}</h3><button class="btn btn-sm" ${iso >= today ? 'disabled' : ''} onclick="shiftDietDate(1)" aria-label="Next day">▶</button></div>
          <div class="big">${leftTxt(d)}</div><p class="lead" style="text-align:center">${fmt(d.kcal)} eaten · ${fmt(d.burn)} burnt · goal ${fmt(d.g.kcal)}</p>
          ${bars(d, [['Protein', d.p, d.g.prot, 'g'], ['Carbs', d.c, d.g.carb, 'g'], ['Fat', d.f, d.g.fat, 'g']])}</div>
        <div class="card"><div class="card-hdr"><h3>Food</h3>${iso === today ? `<button class="btn btn-accent btn-sm" onclick="askCoach()">+ Add in Coach</button>` : ''}</div>
          ${d.e.length ? MEALS.map(m => { const L = d.e.filter(x => x.meal === m); return L.length ? `<div class="grp">${m}<span>${fmt(sum(L, 'kcal'))} kcal</span></div>` + L.map(x => `<div class="li" onclick="openEditMealModal(${x.entryId})"><div><strong>${escapeHtml(x.name)}</strong><small>${escapeHtml(x.unit)} · P ${x.p} · C ${x.c} · F ${x.f} g</small></div><b>${x.kcal}</b><button class="x" aria-label="Delete" onclick="event.stopPropagation();deleteDietEntry(${x.entryId})">✕</button></div>`).join('') : ''; }).join('') : '<p class="lead">Nothing logged.</p>'}</div>
        <div class="card"><div class="card-hdr"><h3>Exercise</h3><span>${fmt(d.burn)} kcal</span></div>${w.length ? w.map(workRow).join('') : '<p class="lead">Nothing completed.</p>'}</div>`;
    }
    function workRow(h) {
      const m = (h.moves || []).map(x => x.name + (x.sets > 1 ? ` ×${x.sets}` : '')).join(', ');
      return `<div class="li"><div><strong>${escapeHtml(h.title || 'Cindy')}${h.rounds ? `, ${h.rounds} rounds` : ''}</strong><small>${Math.round((h.sec || 0) / 60)} min${m ? ' · ' + escapeHtml(m) : ''}</small></div><b>${getEntryBurnKcal(h)}</b><button class="x" aria-label="Delete" onclick="removeWork(${h.id})">✕</button></div>`;
    }
    function removeWork(id) { if (!confirm('Delete this workout?')) return; saveHist(loadHistory().filter(h => h.id !== id)); renderNutritionTab(); renderBodyTab(); }
    function shiftDietDate(n) { const next = isoPlus(dietState.isoDate, n); if (next > localISO()) return; dietState.isoDate = next; renderNutritionTab(); }
    // ----- Coach -----
