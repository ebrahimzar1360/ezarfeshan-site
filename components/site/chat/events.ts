/**
 * The window event that opens the chat widget from elsewhere on the page,
 * optionally asking a question at once: detail `{ text?: string }`. Kept in its
 * own module so a caller does not import the widget itself.
 */
export const CHAT_EVENT = 'ez:chat-ask'

export function askAssistant(text?: string) {
  window.dispatchEvent(new CustomEvent(CHAT_EVENT, { detail: { text } }))
}
