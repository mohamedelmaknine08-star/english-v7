const $ = q => document.querySelector(q), app = $('#app')
const S = Object.assign({ xp: 0, done: [], streak: 0, last: '', dialect: 'fus', remind: false, goal: 50, rate: 'normal', sound: true, vibe: true, hour: 19, name: '', font: 18, dark: false }, JSON.parse(localStorage.getItem('s') || '{}'))
const save = () => localStorage.setItem('s', JSON.stringify(S))
const T = { fus: { home: 'الدروس', games: 'الألعاب', daily: 'كلمة اليوم', cups: 'جوائزي', set: 'الإعدادات', next: 'متابعة', pick: 'اسمع واختر الصحيح', say: 'تكلم بالإنجليزية', mean: 'ما معنى', good: 'أحسنت! 🎉', bad: 'الصحيح:', words: 'كلمة جديدة', sent: 'جملة للتدريب' },
  dar: { home: 'الدروس', games: 'اللعب', daily: 'كلمة النهار', cups: 'الجوائز ديالي', set: 'الإعدادات', next: 'زيد', pick: 'سمع وختار الصحيح', say: 'هضر بالنكليزية', mean: 'شنو معنى', good: 'برافو عليك! 🎉', bad: 'الصحيح هو:', words: 'كلمة جديدة', sent: 'جملة باش تدرب' } }
const t = k => (T[S.dialect] || T.fus)[k]
const item = s => { const [en, icon, fus, dar] = s.split('|'); let ar = S.dialect === 'dar' && dar ? dar : fus
  if (TR[S.dialect]) LESSONS.some((l, i) => ['words', 'sentences'].some((k, j) => { const n = l[k].indexOf(s); if (n >= 0) ar = TR[S.dialect][i][j].split(';')[n]; return n >= 0 }))
  return { en, icon, ar } }
const speak = (x, slow) => window.Android?.speak(x, !!slow || S.rate === 'slow')
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1])
const today = (d = new Date()) => d.toDateString()
const apply = () => { document.body.classList.toggle('dark', S.dark); document.documentElement.style.fontSize = S.font + 'px'; document.documentElement.dir = TR[S.dialect] ? 'ltr' : 'rtl' }
const btn = (label, id = 'go', cls = 'main') => `<button id="${id}" class="${cls}">${label}</button>`
const nav = on => `<nav>${[['home', '🏠'], ['games', '🎮'], ['daily', '🔥'], ['cups', '🏆'], ['set', '⚙️']].map(([k, i]) => `<button data-p="${k}" class="${k === on ? 'on' : ''}">${i}<small>${t(k)}</small></button>`).join('')}</nav>`
const stats = () => `<header><span>🔥 ${S.streak}</span><b>English بالعربي</b><span>⭐ ${S.xp} <button id="moon">${S.dark ? '☀️' : '🌙'}</button></span></header>`
function page(p) {
  let h = ''
  if (p === 'home') h = roadPage()
  if (p === 'daily') { const d = Math.floor(Date.now() / 864e5), w = LESSONS.flatMap(x => x.words), s = LESSONS.flatMap(x => x.sentences)
    h = [['كلمة اليوم', w[d % w.length]], ['جملة اليوم', s[d % s.length]]].map(([n, r]) => { const x = item(r); return `<div class="card"><h3>${n}</h3><div class="big">${x.icon}</div><p class="en">${x.en}</p><p>${x.ar}</p><button class="say" data-s="${x.en}">🔊</button></div>` }).join('') }
  if (p === 'cups') h = leagueCard() + [['🥉', 'أول درس', S.done.length >= 1], ['🥈', '100 نقطة', S.xp >= 100], ['🥇', 'أربعة دروس', S.done.length >= 4], ['🔥', 'سلسلة 7 أيام', S.streak >= 7], ['🏆', 'أنهيت كل الدروس', S.done.length >= LESSONS.length]].map(([i, n, ok]) => `<div class="card row ${ok ? '' : 'locked'}"><span class="big">${i}</span>${n} ${ok ? '✅' : ''}</div>`).join('')
  if (p === 'set') h = settingsPage()
  if (p === 'games') h = gamesPage()
  app.innerHTML = stats() + h + nav(p)
  bindGames()
  document.body.classList.toggle('map', p === 'home')
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => page(b.dataset.p))
  document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => lesson(+b.dataset.l))
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => speak(b.dataset.s))
  bindSettings()
  if (p === 'home') { $('header').insertAdjacentHTML('afterend', `<button id="ai" class="main">💬 محادثة مع AI</button>`); $('#ai').onclick = () => chat() }
  $('#moon').onclick = () => { S.dark = !S.dark; save(); apply(); page(p) }
  if (p === 'home') { const d = G(); $('header').insertAdjacentHTML('afterend', `<div class="goal"><span>🎯 الهدف اليومي</span><progress max="${S.goal}" value="${Math.min(S.xp - (d.start ?? S.xp), S.goal)}"></progress></div>`) }
  scrollTo(0, 0)
  if (p === 'home') drive()
}
function lesson(i) {
  document.body.classList.remove('map')
  const L = lessonAt(i), W = L.words.map(item), P = L.sentences.map(item)
  const quiz = (kind, x, pool) => ({ kind, x, options: shuffle([x, ...shuffle(pool.filter(o => o !== x)).slice(0, 3)]) })
  // 10 تمارين فكل مستوى، والدروس الأولى فيها بطاقات الكلمات قبلها
  const cards = L.gen ? [] : [...W, ...P].map(x => ({ kind: 'card', x }))
  const steps = [...cards, ...shuffle(W).slice(0, 4).map(x => quiz('listen', x, W)), ...shuffle(P).slice(0, 2).map(x => ({ kind: 'talk', x })), ...shuffle(W).slice(0, 3).map(x => quiz('mean', x, W)), quiz('mean', shuffle(P)[0], P)]
  let n = 0, right = 0
  const show = () => {
    const s = steps[n]; if (!s) return finish()
    const x = s.x, head = `<div class="top"><button id="exit">✕</button><progress max="${steps.length}" value="${n}"></progress></div>`
    if (s.kind === 'card') app.innerHTML = head + `<div class="card"><div class="big">${x.icon}</div><p class="en">${x.en}</p><p>${x.ar}</p><button id="play">🔊</button> <button id="slow">🐢</button></div>` + btn(t('next'))
    else if (s.kind === 'talk') app.innerHTML = head + `<h2>🎤 ${t('say')}</h2><div class="card"><p class="en">${x.en}</p><p>${x.ar}</p><button id="play">🔊</button></div><p id="msg"></p>` + btn('🎤', 'mic') + btn(t('next'), 'go', 'ghost')
    else app.innerHTML = head + `<h2>${s.kind === 'listen' ? t('pick') : `${t('mean')}: <span class="en">${x.en}</span>`}</h2>${s.kind === 'listen' ? '<button id="play" class="big">🔊</button>' : ''}${s.options.map((o, k) => `<button class="option" data-k="${k}">${s.kind === 'listen' ? o.icon + ' ' + o.en : o.ar}</button>`).join('')}<p id="msg"></p>`
    $('#exit').onclick = () => page('home')
    if ($('#play')) { $('#play').onclick = () => speak(x.en); speak(x.en) }
    if ($('#slow')) $('#slow').onclick = () => speak(x.en, true)
    if ($('#go')) $('#go').onclick = () => { n++; show() }
    if ($('#mic')) $('#mic').onclick = () => window.Android ? window.Android.listen() : ($('#msg').textContent = 'النطق يعمل في التطبيق فقط')
    window.heard = said => {
      const clean = v => v.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(Boolean), want = clean(x.en), got = clean(said)
      const score = Math.round(100 * want.filter(w => got.includes(w)).length / want.length)
      if (said && $('#msg')) { if (score >= 70 && !s.scored) { s.scored = true; right++; S.xp += 10; save() } fx(score >= 70); $('#msg').className = score >= 70 ? 'yes' : 'no' }
      if ($('#msg')) $('#msg').textContent = said ? `سمعت: "${said}" · ${score}% ${score >= 70 ? t('good') : '🔁'}` : 'لم أسمعك، حاول مرة أخرى'
    }
    document.querySelectorAll('.option').forEach(b => b.onclick = () => {
      const ok = s.options[b.dataset.k] === x; if (ok) { right++; S.xp += 10; save() }
      document.querySelectorAll('.option').forEach(o => { o.disabled = true; if (s.options[o.dataset.k] === x) o.classList.add('yes') })
      if (!ok) b.classList.add('no')
      $('#msg').innerHTML = ok ? t('good') : `${t('bad')} <span class="en">${x.en}</span> = ${x.ar}`
      app.insertAdjacentHTML('beforeend', btn(t('next'))); $('#go').onclick = () => { n++; show() }
    })
    scrollTo(0, 0)
  }
  const finish = () => {
    const gain = 50
    S.xp += gain; if (!S.done.includes(i)) S.done.push(i); G().lessons++; save()
    app.innerHTML = `<div class="card"><div class="big">🏆</div><h2>${t('good')}</h2><p>+${right * 10 + gain} XP</p><p>${right} / 10</p><p>🔥 ${S.streak}</p></div>` + btn(t('next'))
    $('#go').onclick = () => {
      $('#go').disabled = true
      window.afterAd = () => { window.afterAd = null; page('home') }
      if (window.Android?.levelDone) window.Android.levelDone(); else window.afterAd()
    }
  }
  show()
}
daily(); apply(); page('home'); remind()
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.seen !== today()) { daily(); page('home') } })
