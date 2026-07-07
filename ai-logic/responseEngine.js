// responseEngine.js - creates bot replies from detected intents

const { detectIntent } = require("./intentDetector");
const responses = require("./responses.json");
const questionFlows = require("./questionflows.json");
const { getFallbackText } = require("./fallbackmanager");

const {
  getSession,
  updateSession,
  addMessage,
  resetSession
} = require("./convmemory");

function getTime() {
  return new Date().toISOString();
}

// true for short vague answers that should keep the current topic going
function isFollowUp(message) {
  if (!message) return false;

  const text = message.trim().toLowerCase();

  if (text.length <= 25) {
    return true;
  }

  const followUpWords = [
    "yes", "no", "maybe", "sometimes", "always", "never",
    "grinding", "squeaking", "clicking", "slow", "weak", "old",
    "low", "high", "last year", "today", "yesterday", "not sure"
  ];

  for (const word of followUpWords) {
    if (text.includes(word)) {
      return true;
    }
  }

  return false;
}

function getNextQuestion(intentName, session) {
  const questions = questionFlows[intentName];

  if (!questions || questions.length === 0) {
    return responses[intentName].followUpQuestion;
  }

  for (const question of questions) {
    if (!session.askedQuestions.includes(question)) {
      session.askedQuestions.push(question);
      return question;
    }
  }

  return "We covered the main questions for this topic. Do you want to check another car issue?";
}

// isNewTopic decides if we say the base reply again or just ask the next question
function buildText(response, intentName, session, isNewTopic) {
  if (!response) {
    response = responses.unknown;
  }

  const nextQuestion = getNextQuestion(intentName, session);

  if (isNewTopic) {
    return response.reply + " " + nextQuestion;
  }

  return nextQuestion;
}

function handleUserMessage(message, sessionId) {
  const session = getSession(sessionId);

  addMessage(sessionId, "user", message);

  const result = detectIntent(message);
  let intentName = result.intent;

  // reset the current session
  if (intentName === "reset_conversation") {
    resetSession(sessionId);

    const text =
      responses.reset_conversation.reply +
      " " +
      responses.reset_conversation.followUpQuestion;

    addMessage(sessionId, "bot", text);

    return {
      sender: "bot",
      text: text,
      timestamp: getTime(),
      intent: "reset_conversation",
      sessionId: sessionId
    };
  }

  // did the detector actually find real keywords, or is this just "unknown"?
  const hasRealMatch = result.score > 0;

  if (!hasRealMatch) {
    if (session.currentIntent) {
      // no clear new topic in this message, keep the active topic going covers followup answers
      intentName = session.currentIntent;
    } else {
      // real fallback only happens when there is no active topic
      const newFallbackCount = session.fallbackCount + 1;

      updateSession(sessionId, {
        fallbackCount: newFallbackCount
      });

      const fallback = getFallbackText(newFallbackCount);

      if (fallback.hardReset) {
        resetSession(sessionId);
      }

      addMessage(sessionId, "bot", fallback.text);

      return {
        sender: "bot",
        text: fallback.text,
        timestamp: getTime(),
        intent: "unknown",
        sessionId: sessionId
      };
    }
  }
  // if hasRealMatch is true, intentName from the detector is used directly,
  // this lets the bot switch topics mid flow

  // use unknown response if no response exists
  if (!responses[intentName]) {
    intentName = "unknown";
  }

  const isNewTopic = intentName !== session.currentIntent;

  updateSession(sessionId, {
    currentIntent: intentName,
    fallbackCount: 0
  });

  const updatedSession = getSession(sessionId);
  const response = responses[intentName];

  const botMessage = {
    sender: "bot",
    text: buildText(response, intentName, updatedSession, isNewTopic),
    timestamp: getTime(),
    intent: intentName,
    sessionId: sessionId
  };

  addMessage(sessionId, "bot", botMessage.text);

  return botMessage;
}

module.exports = { handleUserMessage };