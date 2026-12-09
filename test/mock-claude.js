// Test double for the Claude API: answers plan_document, write_document and write_section calls with canned tool input,
// streamed the way the real API streams it. Load with: node --import ./test/mock-claude.js
import { SPEC } from './fixture.js';

const real = globalThis.fetch;
export const calls = [];
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith('https://api.anthropic.com/')) return real(url, init);
  const body = JSON.parse(init.body);
  calls.push(body);
  const tool = body.tool_choice.name;
  const input = tool === 'plan_document'
    ? { doc_type: 'Technical guideline', title: 'Captions on a room screen with OBS', language: 'English', audience: 'Venue AV technicians', client_facing: true, formats: ['docx', 'pdf'], search_queries: ['OBS captions', 'Mobile Link QR code'], questions: process.env.MOCK_NO_QUESTIONS ? [] : [{ id: 'q1', question: 'How many screens in the room?', options: ['One', 'Two', 'Three or more'] }], outline: ['Purpose', 'Setup'] }
    : tool === 'write_document' ? SPEC
      : { heading: 'Purpose and scope', markdown: 'Rewritten section. Never put the ingest link on the screen [S1].' };
  const json = JSON.stringify(input);
  const events = [
    { type: 'message_start', message: {} },
    { type: 'content_block_start', index: 0, content_block: { type: 'tool_use', name: tool, input: {} } },
    ...json.match(/.{1,200}/gs).map((p) => ({ type: 'content_block_delta', index: 0, delta: { type: 'input_json_delta', partial_json: p } })),
    { type: 'content_block_stop', index: 0 },
    { type: 'message_delta', delta: { stop_reason: 'tool_use' } },
    { type: 'message_stop' },
  ];
  const text = events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('');
  return new Response(new Blob([text]).stream(), { status: 200, headers: { 'content-type': 'text/event-stream' } });
};
