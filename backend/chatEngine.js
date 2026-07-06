const OpenAI = require("openai");

const client = new OpenAI({
  baseURL: "https://models.inference.ai.azure.com",
  apiKey: process.env.GITHUB_TOKEN
});

const sessions = new Map();

const systemPrompt = `You are a helpful car maintenance assistant called FATE Bot.
Help users diagnose and understand car problems.
Keep responses concise, friendly and practical.
Only answer questions about cars, car maintenance, and vehicle issues.
If asked something unrelated to cars, politely redirect the conversation back to car topics.
Never use markdown formatting, bullet points, asterisks, bold, or headers. Write in plain conversational text only.`;

async function chat(sessionId, userMessage) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, []);
  }

  const history = sessions.get(sessionId);
  history.push({ role: "user", content: userMessage });

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: systemPrompt }, ...history],
    temperature: 0.7
  });

  const reply = response.choices[0].message.content;
  history.push({ role: "assistant", content: reply });

  return reply;
}

function resetChat(sessionId) {
  sessions.delete(sessionId);
}

module.exports = { chat, resetChat };
