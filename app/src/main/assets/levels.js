// مستويات لا نهائية + XP + الحماس + الدوري
const DAY = 864e5
function lessonAt(i) {
  if (i < LESSONS.length) return LESSONS[i]
  // مستوى مولّد من الكلمات الموجودة: نفس الرقم يعطي نفس المستوى
  let seed = i * 9973
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  const pick = (list, n) => { const c = [...list]; return Array.from({ length: n }, () => c.splice(Math.floor(rnd() * c.length), 1)[0]) }
  return { gen: true, level: 9 + Math.floor((i - LESSONS.length) / 4), title: 'المستوى ' + (i + 1), icon: ['⭐', '🚀', '💎', '🔥', '🎯', '👑'][i % 6],
    words: pick(LESSONS.flatMap(l => l.words), 10), sentences: pick(LESSONS.flatMap(l => l.sentences), 5) }
}
const LEAGUES = [['🥉', 'البرونزي', 0], ['🥈', 'الفضي', 200], ['🥇', 'الذهبي', 500], ['💎', 'الماسي', 1000]]
const weekly = () => S.xp - (S.week?.base ?? S.xp)
function leagueCard() {
  const w = weekly(), i = LEAGUES.filter(l => w >= l[2]).length - 1, next = LEAGUES[i + 1]
  return `<div class="card"><div class="big">${LEAGUES[i][0]}</div><h3>الدوري ${LEAGUES[i][1]}</h3><p>XP هذا الأسبوع: <b>${w}</b></p>${next ? `<progress max="${next[2]}" value="${w}"></progress><p>${next[0]} ${next[2]} XP</p>` : ''}</div>`
}
// تُنادى عند فتح التطبيق وعند الرجوع إليه
function daily() {
  const week = Math.floor((Date.now() / DAY + 3) / 7)
  if (S.week?.id !== week) S.week = { id: week, base: S.xp }
  const seen = S.seen || S.last
  if (S.seen !== today()) {
    if (seen !== today()) S.streak = seen === today(new Date(Date.now() - DAY)) ? S.streak + 1 : 1
    S.streak = S.streak || 1; S.seen = today(); S.xp += 20
  }
  if (!S.reminderInit) S.remind = S.reminderInit = true
  save()
}
