// responseEngine.js - creates bot replies from detected intents

const { detectIntent } = require("./intentDetector");
const responses = require("./responses.json");

function getTime() {
  return new Date().toISOString();
}

function buildText(response) {
  if (!response) {
    response = responses.unknown;
  }

  return response.reply + " " + response.followUpQuestion;
}

function handleUserMessage(message, sessionId) {
  const result = detectIntent(message);
  let intentName = result.intent;

  // use unknown response if no response exists
  if (!responses[intentName]) {
    intentName = "unknown";
  }

  const response = responses[intentName];

  const botMessage = {
    sender: "bot",
    text: buildText(response),
    timestamp: getTime(),
    intent: intentName,
    sessionId: sessionId
  };

  return botMessage;
}

module.exports = { handleUserMessage };