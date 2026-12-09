// DS Journey OS — Supabase Edge Function: ai-assistant
// POST { question, level, context } -> { answer, source: 'ai' }
// The API key lives ONLY in server secrets:  supabase secrets set OPENAI_API_KEY=sk-...
// (or ANTHROPIC_API_KEY). It is NEVER sent to, or stored in, the browser.
// If no key is configured the function returns 503 and the frontend falls back
// to clearly-labelled local suggestions — it never fabricates an AI answer.
// Deploy:  supabase functions deploy ai-assistant
// Requires: supabase-js v2 (Deno) — see import below.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { question, level, context } = await req.json() as {
      question: string; level?: string; context?: Record<string, unknown>
    }
    if (!question || typeof question !== 'string') {
      return new Response(JSON.stringify({ error: 'question is required' }), { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } })
    }
    const openaiKey = Deno.env.get('OPENAI_API_KEY')
    const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY')
    if (!openaiKey && !anthropicKey) {
      return new Response(JSON.stringify({ error: 'AI not configured: no server-side API key set. Set OPENAI_API_KEY (or ANTHROPIC_API_KEY) as an Edge Function secret.' }), { status: 503, headers: { ...cors, 'Content-Type': 'application/json' } })
    }
    const system = `You are a Data Science / AI Engineering tutor for a BSc CS (Data Science) student at Galgotias University. Strategy: Data Science is the foundation, AI Engineering is the specialization. Explain at ${level ?? 'beginner'} level. Give examples and practice problems, explain step by step, and help with projects WITHOUT doing all the work. Never claim the student has mastered something. Use this real learning context: ${JSON.stringify(context ?? {})}.`
    let answer = ''
    if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'system', content: system }, { role: 'user', content: question }], temperature: 0.4, max_tokens: 1200 }),
      })
      if (!res.ok) throw new Error(`OpenAI error: ${res.status}`)
      const data = await res.json() as { choices?: { message?: { content?: string } }[] }
      answer = data.choices?.[0]?.message?.content ?? ''
    } else if (anthropicKey) {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': anthropicKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'claude-3-5-haiku-latest', max_tokens: 1200, system, messages: [{ role: 'user', content: question }] }),
      })
      if (!res.ok) throw new Error(`Anthropic error: ${res.status}`)
      const data = await res.json() as { content?: { text?: string }[] }
      answer = data.content?.map((c) => c.text ?? '').join('') ?? ''
    }
    if (!answer) throw new Error('Empty answer from provider')
    return new Response(JSON.stringify({ answer, source: 'ai' }), { headers: { ...cors, 'Content-Type': 'application/json' } })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error'
    return new Response(JSON.stringify({ error: message }), { status: 500, headers: { ...cors, 'Content-Type': 'application/json' } })
  }
})
