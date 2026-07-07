// intentDetector.js - matches user messages to intents using keywords

const intents = require("./intents.json");

// words that flip a nearby keyword match into "not this topic"
const NEGATION_WORDS = [
  "no", "not", "isnt", "isn't", "arent", "aren't",
  "dont", "don't", "doesnt", "doesn't", "wasnt", "wasn't",
  "aint", "ain't"
];

// checks if a negation word appears in the 2 words right before the keyword
function isNegated(lower, keywordIndex) {
  const before = lower.slice(0, keywordIndex).trim();
  if (!before) return false;

  const words = before.split(/\s+/);
  const window = words.slice(-2);

  return window.some(function (w) {
    const clean = w.replace(/[.,!?]/g, "");
    return NEGATION_WORDS.indexOf(clean) !== -1;
  });
}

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

    // checking which keywords appear in the message, skipping negated ones
    const matched = [];
    for (const keyword of intent.keywords) {
      const idx = lower.indexOf(keyword);
      if (idx === -1) continue;
      if (isNegated(lower, idx)) continue;
      matched.push(keyword);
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