export default function MessageBubble({ message }) {
  const { role, text, timestamp } = message
  const isUser = role === 'user'

  const formattedTime = timestamp
    ? new Intl.DateTimeFormat('default', { hour: '2-digit', minute: '2-digit' }).format(
        timestamp instanceof Date ? timestamp : new Date(timestamp)
      )
    : null

  return (
    <article className={`bubble-row bubble-row--${role}`} aria-label={`${role} message`}>
      {!isUser && (
        <div className="bubble-avatar" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"
              fill="currentColor"
            />
          </svg>
        </div>
      )}

      <div className="bubble-content">
        <div className={`bubble bubble--${role}`}>
          <p className="bubble__text">{text}</p>
        </div>
        {formattedTime && (
          <time className="bubble__time" dateTime={timestamp?.toISOString?.()}>
            {formattedTime}
          </time>
        )}
      </div>
    </article>
  )
}