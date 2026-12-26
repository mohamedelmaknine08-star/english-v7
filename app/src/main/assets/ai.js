// المحادثة: مع خادم AI إن وُجد رابطه، وإلا تدريب جاهز بدون ذكاء اصطناعي
const AI_URL = '' // حط هنا رابط الخادم (server/worker.js) أو من صفحة المحادثة
const TOPICS = {
  meet: ['👋 التعارف', [['Hi! What is your name?', 'My name is Sara.'], ['Nice to meet you. Where are you from?', 'I am from Morocco.'], ['How old are you?', 'I am twenty years old.'], ['What do you do?', 'I am a student.'], ['What do you like?', 'I like reading and football.']]],
  travel: ['✈️ السفر', [['Welcome to the airport! May I see your passport?', 'Here is my passport.'], ['Where are you going?', 'I am going to London.'], ['How many bags do you have?', 'I have two bags.'], ['Window seat or aisle seat?', 'A window seat, please.'], ['How long will you stay?', 'I will stay for one week.']]],
  food: ['🍽️ المطعم', [['Good evening! A table for how many?', 'A table for two, please.'], ['What would you like to drink?', 'I would like some water.'], ['Are you ready to order?', 'I would like chicken and rice.'], ['Would you like dessert?', 'No, thank you.'], ['Here is your bill.', 'Can I pay by card?']]] }
const server = () => localStorage.getItem('ai') || AI_URL
function chat(topic = 'meet') {
  S.chat ??= {}
  const log = S.chat[topic] ??= [], script = TOPICS[topic][1]
  if (!log.length) log.push({ role: 'assistant', content: script[0][0] })
  document.body.classList.remove('map')
  app.innerHTML = `<div class="wa"><div class="wahead"><button id="close">→</button><b>🤖 محادثة مع AI</b><button id="cfg">⚙️</button></div>
  <div class="chips">${Object.entries(TOPICS).map(([k, v]) => `<button data-topic="${k}" class="${k === topic ? 'sel' : ''}">${v[0]}</button>`).join('')}</div>
  ${server() ? '' : '<p class="note">وضع التدريب: الذكاء الاصطناعي غير مربوط، ولا يوجد تصحيح.</p>'}
  <div id="msgs" class="keep"></div><div class="wabar"><input id="text" dir="ltr" placeholder="Type in English..." maxlength="300"><button id="send" class="main">➤</button></div></div>`
  const box = $('#msgs')
  const bubble = m => { const d = document.createElement('div'); d.className = 'bubble ' + m.role; d.dir = 'auto'; d.textContent = m.content; if (m.role === 'assistant' && !m.note) d.onclick = () => speak(m.content); box.append(d); d.scrollIntoView() }
  log.forEach(bubble)
  const add = m => { log.push(m); if (log.length > 30) log.splice(0, log.length - 30); save(); if (box.isConnected) bubble(m) }
  let busy = false
  const send = async () => {
    const text = $('#text').value.trim(); if (!text || busy) return
    $('#text').value = ''; busy = true; add({ role: 'user', content: text })
    if (!server()) {
      const n = log.filter(m => m.role === 'user').length
      add({ role: 'assistant', note: true, content: 'مثال لجواب: ' + script[(n - 1) % script.length][1] })
      add({ role: 'assistant', content: script[n % script.length][0] })
    } else try {
      const res = await fetch(server(), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic, lang: S.dialect, messages: log.filter(m => !m.note).slice(-10) }) })
      if (!res.ok) throw new Error(res.status)
      const data = await res.json()
      if (data.correction) add({ role: 'assistant', note: true, content: '✏️ ' + data.correction })
      add({ role: 'assistant', content: data.reply })
    } catch { if (box.isConnected) bubble({ role: 'assistant', note: true, content: 'تعذر الاتصال بالخادم. تأكد من الإنترنت ومن الرابط.' }) }
    busy = false
  }
  $('#send').onclick = send; $('#text').onkeydown = e => e.key === 'Enter' && send()
  $('#close').onclick = () => page('home')
  $('#cfg').onclick = () => { box.insertAdjacentHTML('afterbegin', `<div class="card">رابط خادم AI<input id="url" dir="ltr" class="urlbox" value="${server().replace(/[<>"&]/g, '')}" placeholder="https://..."><button id="ok" class="main">حفظ</button></div>`); $('#ok').onclick = () => { localStorage.setItem('ai', $('#url').value.trim()); chat(topic) }; box.scrollTop = 0; scrollTo(0, 0) }
  document.querySelectorAll('[data-topic]').forEach(b => b.onclick = () => chat(b.dataset.topic))
}
