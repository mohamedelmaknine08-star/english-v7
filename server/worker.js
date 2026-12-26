// Cloudflare Worker: المفتاح كيبقى فالخادم وماشي فالتطبيق
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST' }
export default {
  async fetch(req, env) {
    if (req.method !== 'POST') return new Response(null, { headers: cors })
    try {
      const { topic, lang, messages } = await req.json()
      const explain = { dar: 'Moroccan Darija', fr: 'French', es: 'Spanish' }[lang] || 'simple Modern Standard Arabic'
      const scene = { meet: 'getting to know each other', travel: 'travelling at an airport', food: 'ordering at a restaurant' }[topic] || 'daily life'
      const list = messages.slice(-10).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content).slice(0, 300) }))
      while (list[0]?.role === 'assistant') list.shift()
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 400, messages: list,
          system: `You are a friendly English tutor in a role-play about ${scene}. Reply in short simple English and end with a question. If the learner's last message has mistakes, explain the correction briefly in ${explain}. Keep it suitable for all ages. Answer only with JSON: {"reply":"...","correction":"... or empty"}` })
      })
      if (!res.ok) throw new Error(res.status)
      const text = (await res.json()).content.filter(b => b.type === 'text').map(b => b.text).join('')
      let out
      try { out = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) } catch { out = { reply: text } }
      return Response.json(out, { headers: cors })
    } catch { return new Response('error', { status: 500, headers: cors }) }
  }
}
