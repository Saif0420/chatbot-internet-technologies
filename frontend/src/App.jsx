import { useState, useEffect } from 'react'
import { socket } from './socket.js'
import ControlBar from './Components/ControlBar.jsx'
import ChatWindow from './Components/ChatWindow.jsx'
import MessageInput from './Components/MessageInput.jsx'

const sessionId = 'demo-session'
const userId = '5f50c31e938927001712a52d'

const INITIAL_MESSAGES = [
  {
    id:1,
    role: 'bot',
    text: 'Hey there! How may I help you today?',
    timestamp: new Date(),
  }
]

export default function App() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [isTyping, setIsTyping] = useState(false)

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

  return (
    <div className="app">
      <ControlBar onClear={handleClear} />
      <ChatWindow messages={messages} isTyping={isTyping} />
      <MessageInput onSend={handleSend} disabled={isTyping} />
    </div>
  )
}