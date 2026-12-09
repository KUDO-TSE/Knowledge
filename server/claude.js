// Calls to the Claude API. The key lives only in the ANTHROPIC_API_KEY Railway variable, added by a person.
// Answers come back through a forced tool call, so they are always valid JSON. Streaming keeps long documents
// (several minutes of writing) from hitting request timeouts.

const fail = (msg) => Object.assign(new Error(msg), { expose: true, status: 502 });

export const claudeOn = () => !!process.env.ANTHROPIC_API_KEY;
export const MODEL = () => process.env.KNOWLEDGE_MODEL || 'claude-opus-5-5';
export const FAST_MODEL = () => process.env.KNOWLEDGE_FAST_MODEL || 'claude-sonnet-5-5';

/**
 * Ask Claude to answer through one tool. `content` is the user message content (string or content blocks).
 * Returns the tool input object. Throws a readable error on failure.
 */
export async function callTool({ model, system, content, tool, maxTokens = 16000, timeoutMs = 9 * 60 * 1000 }) {
  if (!claudeOn()) throw Object.assign(fail('Document generation is off: an admin needs to add the Claude API key in Railway.'), { status: 503 });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model, max_tokens: maxTokens, stream: true, system,
      // Recent models refuse a forced tool_choice, so the tool is offered and the message asks for it.
      tools: [tool], tool_choice: { type: 'auto' },
      messages: [{ role: 'user', content: [...(typeof content === 'string' ? [{ type: 'text', text: content }] : content), { type: 'text', text: `Answer with one call to the ${tool.name} tool and nothing else.` }] }],
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) {
    const body = await r.text().catch(() => '');
    console.error(`Claude API ${r.status}: ${body.slice(0, 400)}`);
    if (r.status === 401) throw fail('The Claude API key in Railway is not valid.');
    throw fail(r.status === 429 || r.status === 529 ? 'Claude is busy right now. Try again in a minute.' : `Claude could not write this (error ${r.status}).`);
  }
  let json = ''; let text = ''; let stop = null; let buf = '';
  const dec = new TextDecoder();
  for await (const chunk of r.body) {
    buf += dec.decode(chunk, { stream: true });
    let i;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const event = buf.slice(0, i); buf = buf.slice(i + 2);
      const data = event.split('\n').find((l) => l.startsWith('data: '));
      if (!data) continue;
      let ev; try { ev = JSON.parse(data.slice(6)); } catch { continue; }
      if (ev.type === 'content_block_delta' && ev.delta?.type === 'input_json_delta') json += ev.delta.partial_json;
      else if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') text += ev.delta.text;
      else if (ev.type === 'message_delta' && ev.delta?.stop_reason) stop = ev.delta.stop_reason;
      else if (ev.type === 'error') throw fail(`Claude stopped: ${ev.error?.message || 'unknown error'}`);
    }
  }
  if (stop === 'max_tokens') throw fail('The document was too long to finish in one go. Ask for a shorter document or split it.');
  // Normally the tool input; if the model answered in plain text instead, take the JSON object it wrote.
  const raw = json || (text.match(/\{[\s\S]*\}/) || [''])[0];
  try { return JSON.parse(raw); } catch { console.error(`Unreadable answer (stop: ${stop}): ${text.slice(0, 300)}`); throw fail('Claude returned an answer that could not be read. Try again.'); }
}
