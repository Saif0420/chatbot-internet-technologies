// intentDetector.js - matches user messages to intents using keywords

const intents = require("./data/intents.json");

function detectIntent(message) {
  // handling empty or missing input
  if (!message || message.trim() === "") {
    return { intent: "unknown", score: 0, matchedKeywords: [] };
  }

  const lower = message.toLowerCase().trim();

  let bestIntent = "unknown";
  let bestScore = 0;
  let bestPriority = 0;
  let bestKeywords = [];

  for (const intent of intents) {
    if (intent.name === "unknown") continue;

    // checking which keywords appear in the message
    const matched = [];
    for (const keyword of intent.keywords) {
      if (lower.includes(keyword)) {
        matched.push(keyword);
      }
    }

    if (matched.length === 0) continue;

    // picking this intent if more matches, or same matches but higher priority
    if (
      matched.length > bestScore ||
      (matched.length === bestScore && intent.priority > bestPriority)
    ) {
      bestIntent = intent.name;
      bestScore = matched.length;
      bestPriority = intent.priority;
      bestKeywords = matched;
    }
  }

  return {
    intent: bestIntent,
    score: bestScore,
    matchedKeywords: bestKeywords,
  };
}

module.exports = { detectIntent };
