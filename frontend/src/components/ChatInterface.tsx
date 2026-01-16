import React, { useState, useRef, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../store'
import { addUserMessage, sendMessage, clearChat } from '../store/chatSlice'
import { setMode } from '../store/uiSlice'

function ChatInterface() {
  const dispatch = useDispatch<AppDispatch>()
  const { messages, isLoading, error } = useSelector((state: RootState) => state.chat)
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const query = input.trim()
    setInput('')
    dispatch(addUserMessage(query))
    dispatch(sendMessage(query))
  }

  const handleBackToBuild = () => {
    dispatch(setMode('build'))
  }

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear the chat history?')) {
      dispatch(clearChat())
    }
  }

  return (
    <div className="flex flex-col w-full max-w-4xl h-full bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-gray-200">
        <button
          className="px-3 py-2 text-sm text-gray-600 bg-gray-100 border border-gray-200 rounded-lg transition-colors hover:bg-gray-200"
          onClick={handleBackToBuild}
        >
          ← Back to Builder
        </button>
        <h2 className="text-base font-semibold text-gray-900">Chat with Your Workflow</h2>
        <button
          className="px-3 py-2 text-sm text-gray-600 bg-gray-100 border border-gray-200 rounded-lg transition-colors hover:bg-gray-200"
          onClick={handleClearChat}
        >
          Clear Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
            <span className="text-5xl mb-4 opacity-50">💬</span>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Start a Conversation</h3>
            <p className="text-sm">Ask a question to run it through your workflow</p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 max-w-[80%] ${
              message.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">
              {message.role === 'user' ? '👤' : '🤖'}
            </div>
            <div
              className={`px-4 py-3 rounded-xl max-w-full ${
                message.role === 'user'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                {message.content}
              </div>
              {message.sources && message.sources.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2.5 border-t border-gray-200">
                  <span className="text-xs text-gray-500 font-semibold">Sources:</span>
                  {message.sources.map((source, index) => (
                    <span
                      key={index}
                      className="text-[10px] px-2 py-0.5 bg-white border border-gray-200 rounded text-gray-500"
                    >
                      {source.name}
                    </span>
                  ))}
                </div>
              )}
              <div
                className={`text-[10px] mt-1.5 opacity-70 ${
                  message.role === 'user' ? 'text-white/70' : 'text-gray-500'
                }`}
              >
                {new Date(message.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 max-w-[80%] self-start">
            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-lg">🤖</div>
            <div className="px-4 py-3 rounded-xl bg-gray-100">
              <div className="flex gap-1 py-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="px-4 py-3 bg-red-50 border border-red-500 rounded-lg text-red-600 text-sm">
            ⚠️ {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form className="flex gap-3 px-5 py-4 bg-white border-t border-gray-200" onSubmit={handleSubmit}>
        <input
          type="text"
          className="flex-1 px-4 py-3 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-900 transition-colors focus:outline-none focus:border-primary-500 disabled:opacity-60"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
        />
        <button
          type="submit"
          className="px-6 py-3 bg-primary-500 text-white rounded-xl text-sm font-medium transition-colors hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!input.trim() || isLoading}
        >
          Send
        </button>
      </form>
    </div>
  )
}

export default ChatInterface
