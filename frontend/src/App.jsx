import { useState, useEffect } from 'react'
import { socket } from './socket.js'
import ControlBar from './Components/ControlBar.jsx'
import ChatWindow from './Components/chatWindow.jsx'
import MessageInput from './Components/MessageInput.jsx'

const userId = '5f50c31e938927001712a52d'

function generateId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString() + Math.random().toString(36).substring(2)
}

function getSessionId() {
  let id = localStorage.getItem('sessionId')
  if (!id) {
    id = generateId()
    localStorage.setItem('sessionId', id)
  }
  return id
}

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
  const [sessionId] = useState(getSessionId)

  useEffect(() => {
    socket.emit("join_session", sessionId)

    const fetchHistory = async () => {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"
        const res = await fetch(`${backendUrl}/api/chats/${userId}/sessions/${sessionId}`)
        if (res.status === 404) return
        if (res.ok) {
          const data = await res.json()
          if (data.data && data.data.length > 0) {
            setMessages([...INITIAL_MESSAGES, ...data.data.map(msg => ({
              id: msg._id || Date.now() + Math.random(),
              role: msg.role,
              text: msg.content,
              timestamp: new Date(msg.timestamp)
            }))])
          }
        }
      } catch (err) {
        console.error("Failed to load chat history:", err)
      }
    }

    fetchHistory()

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
  }, [sessionId])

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
    const newSessionId = generateId()
    localStorage.setItem('sessionId', newSessionId)
    setMessages(INITIAL_MESSAGES)
    setIsTyping(false)
    socket.emit("clear_chat", sessionId)
    window.location.reload()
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
    <div className="app-wrapper">
      <div className="app">
        <ControlBar onClear={handleClear} onExportJson={handleExportJson} />
        <ChatWindow messages={messages} isTyping={isTyping} />
        <MessageInput onSend={handleSend} disabled={isTyping} />
      </div>
    </div>
  )
}