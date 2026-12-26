const LEVELS = ['المبتدئ', 'الأساسي', 'المتوسط', 'المتقدم', 'الحياة اليومية', 'المدينة والطبيعة', 'العصر والمشاعر', 'الاحتراف']
let spots = []
const CAR = '<svg viewBox="0 0 100 60"><path d="M8 40V30q0-5 8-6l12-2 10-12q3-4 9-4h18q6 0 10 5l9 12q11 2 11 10v7q0 4-4 4H12q-4 0-4-4z" fill="#ff4b4b" stroke="#b71c1c" stroke-width="3"/><path d="M36 23l8-11h10v11zm22-11h7l8 11H58z" fill="#cdeeff"/><circle cx="27" cy="46" r="10" fill="#333"/><circle cx="27" cy="46" r="4" fill="#ddd"/><circle cx="74" cy="46" r="10" fill="#333"/><circle cx="74" cy="46" r="4" fill="#ddd"/><circle cx="91" cy="34" r="4" fill="#ffe066"/></svg>'
const current = () => { let i = 0; while (S.done.includes(i)) i++; return i }
function roadPage() {
  let y = 20, level = 0, signs = ''
  const list = Array.from({ length: Math.max(LESSONS.length, current() + 6) }, (_, i) => lessonAt(i))
  spots = list.map((l, i) => {
    if (l.level !== level) { level = l.level; signs += `<div class="sign" style="top:${y + 25}px">القسم ${level}: ${LEVELS[level - 1] || 'تحدي'}</div>`; y += 100 }
    const p = { x: 50 + 28 * Math.sin(i * 1.25), y: y + 45 }; y += 140; return p
  })
  const d = spots.map((p, i) => { if (!i) return `M${p.x} ${p.y}`; const a = spots[i - 1], m = (a.y + p.y) / 2; return `C${a.x} ${m} ${p.x} ${m} ${p.x} ${p.y}` }).join('')
  const line = (color, width, dash = '') => `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" vector-effect="non-scaling-stroke"/>`
  const deco = spots.map((p, i) => `<span class="deco" style="left:${p.x > 50 ? 12 : 88}%;top:${p.y}px">${['🌳', '🏡', '🌷', '🐑', '🌲', '⛲', '🎈', '🦋'][i % 8]}</span>`).join('')
  const now = current()
  return `<div class="road" style="height:${y + 40}px"><svg class="path" viewBox="0 0 100 ${y + 40}" preserveAspectRatio="none">${line('#fff', 46)}${line('#59616e', 38)}${line('#ffd83b', 3, '12 12')}</svg>${deco}${signs}
  ${list.map((l, i) => { const locked = i && !S.done.includes(i - 1); return `<button class="node ${S.done.includes(i) ? 'done' : i === now ? 'now' : ''}" data-l="${i}" style="left:${spots[i].x}%;top:${spots[i].y}px" ${locked ? 'disabled' : ''}>${locked ? '🔒' : l.icon}<small>${l.title}</small></button>` }).join('')}<div id="car">${CAR}</div></div>`
}
// السيارة تنتقل من آخر مكان إلى الدرس المفتوح
function drive() {
  const car = document.getElementById('car'), to = current(), from = Math.min(S.car ?? to, spots.length - 1)
  const put = i => { car.style.left = spots[i].x + '%'; car.style.top = spots[i].y - 62 + 'px' }
  car.style.transition = 'none'; put(from); car.getBoundingClientRect(); car.style.transition = ''
  setTimeout(() => { put(to); S.car = to; save() }, 500)
  scrollTo(0, Math.max(0, spots[to].y - innerHeight / 2))
}
