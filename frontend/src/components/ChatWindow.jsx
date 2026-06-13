import React, { useState, useEffect, useRef } from 'react'
import { chatAPI } from '../services/api'
import { useChatStore } from '../utils/store'
import '../styles/ChatWindow.css'

export function ChatWindow() {
  const {
    sessionId,
    messages,
    status,
    isLoading,
    setSessionId,
    addMessage,
    setMessages,
    setStatus,
    setIsLoading,
    setError,
    clearChat
  } = useChatStore()
  
  const [inputValue, setInputValue] = useState('')
  const [initialized, setInitialized] = useState(false)
  const messagesEndRef = useRef(null)
  
  // Initialize session on mount
  useEffect(() => {
    if (!initialized) {
      initializeSession()
      setInitialized(true)
    }
  }, [])
  
  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])
  
  const initializeSession = async () => {
    try {
      setIsLoading(true)
      const response = await chatAPI.startSession()
      setSessionId(response.data.sessionId)
      addMessage('assistant', response.data.message)
      setStatus('IN_PROGRESS')
    } catch (err) {
      setError('Failed to start session')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleSendMessage = async (e) => {
    e.preventDefault()
    
    if (!inputValue.trim() || !sessionId) return
    
    // Add user message to UI
    addMessage('user', inputValue)
    setInputValue('')
    setIsLoading(true)
    
    try {
      const response = await chatAPI.sendMessage(sessionId, inputValue)
      addMessage('assistant', response.data.message)
      setStatus(response.data.status)
      
      // If status is pending confirmation, show the confirmation UI
      if (response.data.status === 'PENDING_CONFIRMATION') {
        // This will be handled by the parent component
      }
    } catch (err) {
      setError('Failed to send message')
      console.error(err)
      addMessage('assistant', '❌ Xin lỗi, có lỗi xảy ra. Vui lòng thử lại.')
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleConfirm = async () => {
    if (!sessionId) return
    
    try {
      setIsLoading(true)
      const response = await chatAPI.confirmRequest(sessionId)
      addMessage('assistant', response.data.message)
      setStatus('CONFIRMED')
    } catch (err) {
      setError('Failed to confirm request')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }
  
  return (
    <div className="chat-window">
      <div className="chat-header">
        <h2>🎓 Trợ Lý Tư Vấn Gia Sư</h2>
        <p className="status-badge">{getStatusText(status)}</p>
      </div>
      
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message message-${msg.role}`}>
            <div className="message-content">
              {msg.role === 'assistant' ? '🤖' : '👤'} {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message message-loading">
            <div className="loading-spinner">...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {status === 'PENDING_CONFIRMATION' && (
        <div className="confirmation-box">
          <button className="btn-confirm" onClick={handleConfirm} disabled={isLoading}>
            ✅ Xác nhận thông tin
          </button>
          <button className="btn-edit" onClick={() => setInputValue('Tôi muốn sửa lại thông tin')}>
            ✏️ Sửa lại
          </button>
        </div>
      )}
      
      <form onSubmit={handleSendMessage} className="chat-input-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Nhập câu trả lời của bạn..."
          disabled={isLoading || status === 'CONFIRMED'}
          className="chat-input"
        />
        <button 
          type="submit" 
          disabled={isLoading || status === 'CONFIRMED' || !inputValue.trim()}
          className="send-btn"
        >
          📤 Gửi
        </button>
      </form>
      
      {status === 'CONFIRMED' && (
        <div className="success-message">
          <h3>✅ Yêu cầu của bạn đã được xác nhận!</h3>
          <p>Chúng tôi sẽ liên hệ với bạn sớm nhất để tìm gia sư phù hợp.</p>
          <button onClick={() => { clearChat(); window.location.reload() }} className="btn-new-request">
            + Tạo yêu cầu mới
          </button>
        </div>
      )}
    </div>
  )
}

function getStatusText(status) {
  const statusMap = {
    'IN_PROGRESS': '⏳ Đang thu thập thông tin',
    'PENDING_CONFIRMATION': '⏸️ Chờ xác nhận',
    'CONFIRMED': '✅ Đã xác nhận'
  }
  return statusMap[status] || status
}
