export default function ControlBar({ onClear, onExportJson }) {
  return (
    <header className="control-bar">
      <div className="control-bar__identity">
        <div className="control-bar__avatar" aria-hidden="true">
          <span className="control-bar__avatar-ring" />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="control-bar__meta">
          <span className="control-bar__name">Diagnostic Advisor</span>
          <span className="control-bar__status">
            <span className="control-bar__status-dot" />
            Vehicle Analysis Ready
          </span>
        </div>
      </div>

      <nav className="control-bar__actions" aria-label="Chat actions">
        <button
          className="control-bar__btn"
          onClick={onExportJson}
          title="Export conversation as JSON"
          aria-label="Export conversation as JSON"
        >
          Export JSON
        </button>

        <button
          className="control-bar__btn"
          onClick={onClear}
          title="Clear conversation"
          aria-label="Clear conversation"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M19 6H5M8 6V4h8v2M10 11v6M14 11v6M5 6l1 14h12L19 6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Clear
        </button>
      </nav>
    </header>
  )
}