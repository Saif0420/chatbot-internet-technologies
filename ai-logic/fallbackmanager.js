// fallbackManager.js: handles unclear user messages

function getFallbackText(fallbackCount) {
    if (fallbackCount >= 3) {
      return {
        hardReset: true,
        text: "I am still not able to understand the issue, so I will restart the conversation. What car problem or car related information do you want help with first?"
      };
    }
  
    return {
      hardReset: false,
      text: "Sorry, I did not understand that clearly. Can you rephrase it using words like brakes, oil, battery, tires, overheating, engine light, or service?"
    };
  }
  
  module.exports = {
    getFallbackText
  };