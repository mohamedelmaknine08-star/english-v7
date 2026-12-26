const G = () => Object.assign(S, { best: S.best || {}, day: S.day && S.day.date === today() ? S.day : { date: today(), start: S.xp, lessons: 0, games: 0, points: 0, claimed: [] } }).day
const QUESTS = [['lessons', 1, 20, 'أكمل درساً واحداً', '📘'], ['games', 3, 30, 'العب 3 ألعاب', '🎮'], ['points', 25, 40, 'اجمع 25 نقطة في الألعاب', '🎯']]
let clock
const words = () => { const open = LESSONS.filter((_, i) => i <= S.done.length); return open.flatMap(x => x.words).map(item) }
const sentences = () => LESSONS.filter((_, i) => i <= S.done.length).flatMap(x => x.sentences).map(item)
function gamesPage() {
  const d = G()
  return `<h2>تحديات اليوم</h2>${QUESTS.map(([k, goal, xp, name, icon], i) => `<div class="card"><div class="row"><span>${icon} ${name}</span><b>+${xp} XP</b></div><progress max="${goal}" value="${Math.min(d[k], goal)}"></progress>${d.claimed.includes(i) ? '✅' : d[k] >= goal ? `<button class="main" data-q="${i}">استلم الجائزة 🎁</button>` : ''}</div>`).join('')}
  <h2>الألعاب</h2>${[['speed', '⚡', 'سباق 60 ثانية'], ['match', '🧩', 'وصّل الأزواج'], ['spell', '🔤', 'رتّب الحروف'], ['build', '🏗️', 'ركّب الجملة']].map(([k, i, n]) => `<button class="lesson" data-g="${k}"><span>${i}</span>${n}<small> 🏅 ${S.best[k] || 0}</small></button>`).join('')}`
}
function bindGames() {
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => play(b.dataset.g))
  document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const i = +b.dataset.q; G().claimed.push(i); S.xp += QUESTS[i][2]; save(); page('games') })
}
function play(kind) {
  let score = 0, round = 0, time = 60
  const screen = html => { app.innerHTML = `<div class="top"><button id="quit">✕</button><b>${kind === 'speed' ? `⏱ <span id="time">${time}</span>` : `${round} / 5`}</b><b>🎯 ${score}</b></div>${html}`; $('#quit').onclick = () => { clearInterval(clock); page('games') } }
  const end = () => {
    clearInterval(clock)
    const d = G(); d.games++; d.points += score; S.xp += score * 10; S.best[kind] = Math.max(S.best[kind] || 0, score); save()
    app.innerHTML = `<div class="card"><div class="big">🎉</div><h2>${t('good')}</h2><p>🎯 ${score} · +${score * 10} XP</p><p>🏅 ${S.best[kind]}</p></div>${btn('العب مرة أخرى', 'again')}${btn(t('next'), 'go', 'ghost')}`
    $('#again').onclick = () => play(kind); $('#go').onclick = () => page('games')
  }
  const next = () => {
    if (kind !== 'speed' && ++round > 5) return end()
    if (kind === 'speed') {
      const all = words(), x = shuffle(all)[0], opts = shuffle([x, ...shuffle(all.filter(o => o.ar !== x.ar)).slice(0, 3)])
      screen(`<p class="en">${x.en}</p>${opts.map((o, i) => `<button class="option" data-k="${i}">${o.ar}</button>`).join('')}`)
      document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const ok = opts[b.dataset.k] === x; fx(ok); if (ok) score++; else time = Math.max(1, time - 3); next() })
    } else if (kind === 'match') {
      const set = shuffle(words()).slice(0, 4), tiles = shuffle(set.flatMap(x => [[x, x.en], [x, x.icon + ' ' + x.ar]]))
      let first = null, left = 4
      screen(`<div class="tiles">${tiles.map((c, i) => `<button data-k="${i}">${c[1]}</button>`).join('')}</div>`)
      document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        if (!first) { first = b; return b.classList.add('pick') }
        if (first === b) return
        const a = first; first = null; a.classList.remove('pick')
        if (tiles[a.dataset.k][0] === tiles[b.dataset.k][0]) { a.disabled = b.disabled = true; a.classList.add('yes'); b.classList.add('yes'); score++; if (!--left) setTimeout(() => $('#quit') && next(), 600) }
        else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400) }
      })
    } else {
      const spell = kind === 'spell', x = shuffle(spell ? words().filter(w => /^[A-Za-z]+$/.test(w.en)) : sentences())[0]
      const parts = spell ? x.en.split('') : x.en.split(' '), pool = shuffle(parts)
      let chosen = []
      screen(`<div class="big">${x.icon}</div><p>${x.ar}</p><p class="en answer" id="ans">…</p><div class="chips">${pool.map((p, i) => `<button data-k="${i}">${p}</button>`).join('')}</div><button id="undo">⌫</button><p id="msg"></p>`)
      const draw = () => $('#ans').textContent = chosen.map(i => pool[i]).join(spell ? '' : ' ') || '…'
      $('#undo').onclick = () => { const i = chosen.pop(); if (i !== undefined) document.querySelector(`[data-k="${i}"]`).disabled = false; draw() }
      document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        chosen.push(+b.dataset.k); b.disabled = true; draw()
        if (chosen.length < pool.length) return
        const ok = chosen.map(i => pool[i]).join(spell ? '' : ' ') === x.en
        if (ok) score += 1
        fx(ok); $('#ans').classList.add(ok ? 'yes' : 'no')
        $('#msg').innerHTML = ok ? t('good') : `${t('bad')} <span class="en">${x.en}</span>`; speak(x.en)
        $('#undo').disabled = true
        app.insertAdjacentHTML('beforeend', btn(t('next'))); $('#go').onclick = next
      })
    }
  }
  clearInterval(clock)
  if (kind === 'speed') clock = setInterval(() => { time--; if (time <= 0) return end(); $('#time').textContent = time }, 1000)
  next()
}
