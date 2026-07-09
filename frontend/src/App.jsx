import { useState, useEffect } from 'react'
import { socket } from './socket.js'
import ChatWindow from './Components/chatWindow.jsx'
import MessageInput from './Components/MessageInput.jsx'
import Auth from './Components/Auth.jsx'
import ControlBar from './components/ControlBar.jsx'

const sessionId = 'demo-session'
const userId = '5f50c31e938927001712a52d'

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: 'bot',
    text: 'Hey there! How may I help you today?',
    timestamp: new Date(),
  }
]

export default function App() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [isTyping, setIsTyping] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    socket.emit("join_session", sessionId)

    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, {
        id: Date.now() + Math.random(),
        role: data.role,
        text: data.content,
        timestamp: new Date(),
      }])
      if (data.role === 'bot') setIsTyping(false)
    })

    return () => {
      socket.off("receive_message")
    }
  }, [])

  const handleSend = (text) => {
    if (!text.trim()) return

    const userMessage = {
      id: Date.now(),
      role: 'user',
      text: text.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsTyping(true)
    socket.emit("send_message", { userId, sessionId, content: text.trim() })
  }

  const handleClear = () => {
    setMessages(INITIAL_MESSAGES)
    setIsTyping(false)
    socket.emit("clear_chat", sessionId)
  }
  const handleExportJson = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      messages: messages,
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'chat-export.json'
    link.click()

    URL.revokeObjectURL(url)
  }
  return (
    <div className="page-shell">
      <div className="blueprint-panels blueprint-panels--left">
        <div className="blueprint-card blueprint-card--enginecomp"></div>
        <div className="blueprint-card blueprint-card--turbo"></div>
        <div className="blueprint-card blueprint-card--engine"></div>
      </div>

      <div className="app-wrapper">
        <div className="app">
          <ControlBar
            onClear={handleClear}
            onExportJson={handleExportJson}
            onLoginClick={() => setShowAuth(true)}
            user={user}
            onLogout={() => setUser(null)}
          />
          <ChatWindow messages={messages} isTyping={isTyping} />
          <MessageInput onSend={handleSend} disabled={isTyping} />
        </div>
      </div>

      <div className="blueprint-panels blueprint-panels--right">
        <div className="blueprint-card blueprint-card--block"></div>
        <div className="blueprint-card blueprint-card--ecu"></div>
        <div className="blueprint-card blueprint-card--piston"></div>
      </div>
      {showAuth && <Auth onClose={() => setShowAuth(false)} onLogin={(u) => setUser(u)} />}
    </div>
  )
}