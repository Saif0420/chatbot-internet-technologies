// testResponseengine.js, quick manual test, 

const { handleUserMessage } = require("./responseEngine");

const sessionId = "test session 1";

const messages = [
  "hello my car is not starting",       // should switch to battery_issue
  "yes",                                 // follow up, next battery question
  "weak",                                // follow up, next battery question
  "1 year",                              // follow up, next battery question
  "no brake issue i think it is oil issue", // should switch to oil_change, not brake
  "no i think its oil issue",            // follow up, next oil question, no repeated reply
  "sometimes",                           // follow up, next oil question
  "not sure",                            // follow up, next oil question
  "brakes",                              // should switch to brake_issue
  "grinding",                            // follow up, next brake question
  "no brake issue, oil",                 // should switch to oil_change again
  "asdkjasdkj",                          // unclear but has active topic -> soft continue oil
  "qwqwqwqw",                            // still unclear, active topic continues
  "battery",                             // switch to battery_issue
  "clicking",                            // follow up
  "reset",                               // reset conversation
  "xkxkxkxk",                            // unknown, no topic -> soft fallback 1
  "zzzzzzzz",                            // soft fallback 2
  "mmmmmmmm",                            // soft fallback 3 -> hard reset
  "overheating",                         // fresh topic after reset
  "steam",                               // follow up
  "engine light",                        // switch topic
  "flashing"                             // follo  up
];

for (const msg of messages) {
  const res = handleUserMessage(msg, sessionId);
  console.log("User:", msg);
  console.log("Bot :", res.text, " [intent:", res.intent + "]");
  console.log("---");
}