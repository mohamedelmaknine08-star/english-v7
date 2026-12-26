const LANGS = { fus: 'العربية الفصحى', dar: 'الدارجة المغربية', fr: '🇫🇷 Français', es: '🇪🇸 Español' }
const col = () => ({ fr: 1, es: 2 })[S.dialect]
const tx = s => col() ? UI.reduce((v, r) => v.split(r[0]).join(r[col()]), s) : s
function localize(node) {
  if (!col()) return
  const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
  while (w.nextNode()) { const n = w.currentNode, v = tx(n.data); if (v !== n.data && !n.parentElement.closest('.keep')) n.data = v }
}
new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => localize(n.nodeType === 3 ? n.parentNode : n)))).observe(document.getElementById('app'), { childList: true, subtree: true })
const sw = (k, icon, name) => `<label class="set"><span>${icon} ${name}</span><input type="checkbox" class="sw" data-s2="${k}" ${S[k] ? 'checked' : ''}></label>`
const sel = (k, icon, name, opts) => `<label class="set"><span>${icon} ${name}</span><select data-s2="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(S[k]) === String(v) ? 'selected' : ''}>${tx(l)}</option>`).join('')}</select></label>`
const settingsPage = () => `<div class="card profile"><div class="big">🧑‍🎓</div><input data-s2="name" placeholder="${tx('اسمك')}" value="${(S.name || '').replace(/[<>"&]/g, '')}"><div class="row"><b>⭐ ${S.xp}</b><b>🔥 ${S.streak}</b><b>📘 ${S.done.length}</b></div></div>
<h3>التعلم</h3><div class="group">${`<label class="set"><span>🌍 لغة الشرح</span><select data-s2="dialect" class="keep">${Object.entries(LANGS).map(([v, l]) => `<option value="${v}" ${S.dialect === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`}${sel('goal', '🎯', 'الهدف اليومي', [20, 50, 100].map(v => [v, v + ' XP']))}</div>
<h3>الصوت والتنبيهات</h3><div class="group">${sel('rate', '🗣️', 'سرعة النطق', [['normal', 'عادية'], ['slow', 'بطيئة']])}${sw('sound', '🔊', 'المؤثرات الصوتية')}${sw('vibe', '📳', 'الاهتزاز')}${sw('remind', '🔔', 'تنبيه يومي')}${sel('hour', '⏰', 'وقت التنبيه', [8, 12, 18, 19, 21].map(v => [v, v + ':00']))}</div>
<h3>المظهر</h3><div class="group">${sw('dark', '🌙', 'الوضع الليلي')}<label class="set"><span>🔠 حجم الخط</span><input type="range" min="15" max="22" value="${S.font}" data-s2="font"></label></div>
<h3>الحساب</h3><div class="group"><button class="set" id="share">📤 شارك التطبيق</button><details class="set"><summary>🔒 سياسة الخصوصية</summary><p>يحفظ تقدمك على هاتفك. إعلانات Google AdMob تجمع بيانات مثل معرف الإعلانات، ورسائل المحادثة تُرسل إلى خادم AI عند ربطه.</p></details><button class="set danger" id="reset">🗑️ إعادة التقدم من البداية</button></div><p><small>الإصدار 7.0</small></p>`
const remind = () => window.Android?.remind(S.remind, +S.hour, tx('ما تنساش الحماس ديالك اليوم!'))
function bindSettings() {
  document.querySelectorAll('[data-s2]').forEach(e => e.onchange = () => {
    const k = e.dataset.s2
    S[k] = e.type === 'checkbox' ? e.checked : ['font', 'goal', 'hour'].includes(k) ? +e.value : e.value
    save(); apply(); if (['remind', 'hour', 'dialect'].includes(k)) remind(); if (k !== 'name') page('set')
  })
  if ($('#share')) $('#share').onclick = () => window.Android?.share('English بالعربي 📚')
  if ($('#reset')) $('#reset').onclick = e => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = tx('اضغط مرة أخرى للتأكيد'); return }
    localStorage.removeItem('s'); location.reload()
  }
}
let audio
// نغمة صاعدة للصحيح ونازلة للخطأ، مع وميض ملون
function fx(ok) {
  if (S.vibe) navigator.vibrate?.(ok ? 40 : [80, 50, 80])
  document.querySelector('.flash')?.remove()
  const f = document.createElement('div'); f.className = 'flash ' + (ok ? 'good' : 'bad'); f.innerHTML = `<b>${ok ? '✅' : '❌'}</b>`
  document.body.append(f); setTimeout(() => f.remove(), 700)
  if (!S.sound) return
  audio ??= new AudioContext(); audio.resume()
  ;(ok ? [523, 659, 784, 1047] : [220, 165]).forEach((hz, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * (ok ? .09 : .18)
    o.type = ok ? 'triangle' : 'sawtooth'; o.frequency.value = hz
    g.gain.setValueAtTime(.25, at); g.gain.exponentialRampToValueAtTime(.001, at + (ok ? .22 : .25))
    o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + .3)
  })
}
document.addEventListener('click', e => { const b = e.target.closest('.option,.tiles button'); if (b?.classList.contains('no')) fx(false); else if (b?.classList.contains('yes')) fx(true) })
