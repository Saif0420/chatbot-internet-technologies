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

function isFollowUp(message) {
  if (!message) return false;

  const text = message.trim().toLowerCase();

  if (text.length <= 25) {
    return true;
  }

  const followUpWords = [
    "yes",
    "no",
    "maybe",
    "sometimes",
    "always",
    "never",
    "grinding",
    "squeaking",
    "clicking",
    "slow",
    "weak",
    "old",
    "low",
    "high",
    "last year",
    "today",
    "yesterday",
    "not sure"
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

function buildText(response, intentName, session) {
  if (!response) {
    response = responses.unknown;
  }

  const nextQuestion = getNextQuestion(intentName, session);

  if (session.askedQuestions.length > 1) {
    return nextQuestion;
  }
  
  return response.reply + " " +  nextQuestion;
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

  // if user gives a short answer, continue the current topic
  if (session.currentIntent && isFollowUp(message)) {
    intentName = session.currentIntent;
  }

  // if no new intent is found, continue the current topic
  if (intentName === "unknown" && session.currentIntent) {
    intentName = session.currentIntent;
  }

  // real fallback only happens when there is no active topic
  if (intentName === "unknown" && !session.currentIntent) {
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

  // use unknown response if no response exists
  if (!responses[intentName]) {
    intentName = "unknown";
  }

  updateSession(sessionId, {
    currentIntent: intentName,
    fallbackCount: 0
  });

  const updatedSession = getSession(sessionId);
  const response = responses[intentName];

  const botMessage = {
    sender: "bot",
    text: buildText(response, intentName, updatedSession),
    timestamp: getTime(),
    intent: intentName,
    sessionId: sessionId
  };

  addMessage(sessionId, "bot", botMessage.text);

  return botMessage;
}

module.exports = { handleUserMessage };