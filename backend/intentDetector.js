const OpenAI = require("openai");
const intents = require("../ai-logic/intents.json");

const client = new OpenAI({
  baseURL: "https://models.inference.ai.azure.com",
  apiKey: process.env.GITHUB_TOKEN
});

const intentNames = intents
  .map((i) => i.name)
  .filter((n) => n !== "unknown")
  .join(", ");

async function detectIntent(message) {
  if (!message || message.trim() === "") {
    return { intent: "unknown" };
  }

  const systemPrompt = `You are an intent classifier for a car maintenance chatbot.
The available intents are: ${intentNames}.
Given the user message, reply with only the single most matching intent name from the list above.
If nothing matches, reply with: unknown`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ],
    temperature: 0
  });

  const intent = response.choices[0].message.content.trim().toLowerCase();
  const valid = intents.find((i) => i.name === intent);
  return { intent: valid ? intent : "unknown" };
}

module.exports = { detectIntent };
