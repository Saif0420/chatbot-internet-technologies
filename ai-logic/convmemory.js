// conversationMemory.js:  stores simple chat sessions in memory

const sessions = {};

function getSession(sessionId) {
  if (!sessions[sessionId]) {
    sessions[sessionId] = {
      sessionId: sessionId,
      currentIntent: null,
      fallbackCount: 0,
      askedQuestions: [],
      messages: [],
      details: {}
    };
  }

  return sessions[sessionId];
}

function updateSession(sessionId, updates) {
  const session = getSession(sessionId);

  for (const key in updates) {
    session[key] = updates[key];
  }

  return session;
}

function addMessage(sessionId, sender, text) {
  const session = getSession(sessionId);

  const message = {
    sender: sender,
    text: text,
    timestamp: new Date().toISOString()
  };

  session.messages.push(message);

  return message;
}

function resetSession(sessionId) {
  sessions[sessionId] = {
    sessionId: sessionId,
    currentIntent: null,
    fallbackCount: 0,
    askedQuestions: [],
    messages: [],
    details: {}
  };

  return sessions[sessionId];
}

function getMessages(sessionId) {
  const session = getSession(sessionId);
  return session.messages;
}

module.exports = {
  getSession,
  updateSession,
  addMessage,
  resetSession,
  getMessages
};