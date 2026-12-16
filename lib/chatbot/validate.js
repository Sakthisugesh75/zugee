// lib/chatbot/validate.js
// Checks a chat request from the browser before anything is sent to the model.
// No JSX and relative imports only, so `node --test` can load this file.

export const CHAT_LIMITS = {
  maxMessages: 20, // the whole conversation, user and assistant turns together
  userChars: 2000, // one message from a signed-in user (guests: GUEST_LIMITS.maxChars, passed in)
  assistantChars: 4000, // one earlier assistant reply, sent back as history
  totalChars: 20000 // everything sent in one request
};

/**
 * @param {unknown} body  the parsed JSON body: { messages: [{ role: "user"|"assistant", content: string }] }
 * @param {{ userChars?: number }} [options]  userChars: the cap on one visitor message (guests are lower)
 * @returns {{ ok: true, messages: { role: "user"|"assistant", content: string }[] } | { ok: false, error: string }}
 */
export function validateChatRequest(body, { userChars = CHAT_LIMITS.userChars } = {}) {
  const messages = body && typeof body === "object" && !Array.isArray(body) ? body.messages : undefined;
  if (!Array.isArray(messages) || messages.length === 0) return { ok: false, error: "No messages." };
  if (messages.length > CHAT_LIMITS.maxMessages) {
    return { ok: false, error: "This conversation is long. Please start a new chat, or book a demo to talk to our team." };
  }

  const clean = [];
  let total = 0;
  for (const message of messages) {
    if (!message || (message.role !== "user" && message.role !== "assistant") || typeof message.content !== "string") {
      return { ok: false, error: "Invalid message." };
    }
    let content = message.content.trim();
    if (!content) return { ok: false, error: "Empty message." };
    if (message.role === "assistant") {
      // An earlier reply of ours sent back as history: shorten it rather than reject the request,
      // or one long answer would block every follow-up with an error blaming the visitor.
      if (content.length > CHAT_LIMITS.assistantChars) content = content.slice(0, CHAT_LIMITS.assistantChars);
    } else if (content.length > userChars) {
      return { ok: false, error: `Please keep each message to ${userChars.toLocaleString("en-IN")} characters or fewer.` };
    }
    total += content.length;
    clean.push({ role: message.role, content });
  }
  if (total > CHAT_LIMITS.totalChars) {
    return { ok: false, error: "This conversation is long. Please start a new chat, or book a demo to talk to our team." };
  }
  if (clean[0].role !== "user" || clean[clean.length - 1].role !== "user") {
    return { ok: false, error: "Invalid conversation." };
  }
  return { ok: true, messages: clean };
}
