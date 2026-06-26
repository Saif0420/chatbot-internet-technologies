export default function TypingIndicator() {
  return (
    <div className="typing-row" aria-label="Assistant is typing" role="status">
      <div className="typing-avatar" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"
            fill="currentColor"
          />
        </svg>
      </div>
      <div className="typing-bubble">
        <span className="typing-dot" style={{ '--delay': '0ms' }} />
        <span className="typing-dot" style={{ '--delay': '140ms' }} />
        <span className="typing-dot" style={{ '--delay': '280ms' }} />
      </div>
    </div>
  )
}