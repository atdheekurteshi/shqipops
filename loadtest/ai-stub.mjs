// Stands in for Google Gemini during load tests: a fixed answer after a realistic wait, at no cost.
const wait = () => new Promise(done => setTimeout(done, Number(process.env.AI_STUB_DELAY_MS) || 1500));
const text = 'This is a fixed load test answer. '.repeat(30);
export class GoogleGenAI {
  models = { generateContent: async () => { await wait(); return { text }; } };
  chats = { create: () => ({ sendMessage: async () => { await wait(); return { text }; } }) };
}
