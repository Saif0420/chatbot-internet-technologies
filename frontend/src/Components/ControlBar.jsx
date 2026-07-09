import diagnosticLogo from '../assets/diagnostic-advisor-logo.png'
export default function ControlBar({ onClear, onExportJson, onLoginClick, user, onLogout }) {
  return (
    <header className="control-bar">
      <div className="control-bar__identity">
        <div className="control-bar__avatar" aria-hidden="true">
          <span className="control-bar__avatar-ring" />
          <img
            src={diagnosticLogo}
           alt="Diagnostic Advisor"
            className="control-bar__avatar-img"
/>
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
        {user ? (
          <button
            className="control-bar__btn"
            onClick={onLogout}
            title="Logout"
            aria-label="Logout"
          >
            Logout ({user.email})
          </button>
        ) : (
          <button
            className="control-bar__btn"
            onClick={onLoginClick}
            title="Login / Sign Up"
            aria-label="Login / Sign Up"
          >
            Login / Sign Up
          </button>
        )}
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