import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { Send, ArrowLeft, User } from 'lucide-react'

const Messages = () => {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [threadLoading, setThreadLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [threadError, setThreadError] = useState('')

  const fetchConversations = async () => {
    try {
      const response = await api.get('/messages/conversations')
      setConversations(response.data.conversations)
      setError('')
      return response.data.conversations
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to load conversations. Please try again.')
      return null
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConversations()
  }, [])

  useEffect(() => {
    if (selectedConversation) return undefined

    const refreshInterval = window.setInterval(fetchConversations, 10000)
    return () => window.clearInterval(refreshInterval)
  }, [selectedConversation])

  useEffect(() => {
    const initialConversation = location.state?.conversation
    if (!initialConversation) return

    setSelectedConversation(initialConversation)
    navigate('/messages', { replace: true, state: null })
  }, [location.state, navigate])

  useEffect(() => {
    if (!selectedConversation) return undefined

    let active = true
    const loadMessages = async (showLoading) => {
      if (showLoading) setThreadLoading(true)
      try {
        const params = new URLSearchParams({
          property_id: selectedConversation.property_id == null
            ? 'none'
            : String(selectedConversation.property_id)
        })
        const response = await api.get(
          `/messages/${selectedConversation.user.id}?${params.toString()}`
        )
        if (active) {
          setMessages(response.data.messages)
          setThreadError('')
          if (showLoading) {
            window.dispatchEvent(new Event('messages:unread-refresh'))
          }
        }
      } catch (requestError) {
        if (active) {
          setThreadError(requestError.response?.data?.error || 'Unable to load this conversation.')
        }
      } finally {
        if (active && showLoading) setThreadLoading(false)
      }
    }

    loadMessages(true)
    const refreshInterval = window.setInterval(() => loadMessages(false), 5000)
    return () => {
      active = false
      window.clearInterval(refreshInterval)
    }
  }, [selectedConversation?.user.id, selectedConversation?.property_id])

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation)
    setMessages([])
    setThreadError('')
  }

  const handleSendMessage = async (event) => {
    event.preventDefault()
    const content = newMessage.trim()
    if (!content || !selectedConversation || sending) return

    setSending(true)
    setThreadError('')
    try {
      await api.post('/messages', {
        receiver_id: selectedConversation.user.id,
        content,
        property_id: selectedConversation.property_id
      })
      setNewMessage('')

      try {
        const params = new URLSearchParams({
          property_id: selectedConversation.property_id == null
            ? 'none'
            : String(selectedConversation.property_id)
        })
        const [messagesResponse, conversationsResponse] = await Promise.all([
          api.get(`/messages/${selectedConversation.user.id}?${params.toString()}`),
          api.get('/messages/conversations')
        ])
        setMessages(messagesResponse.data.messages)
        setConversations(conversationsResponse.data.conversations)

        const refreshedConversation = conversationsResponse.data.conversations.find(
          (conversation) =>
            conversation.user.id === selectedConversation.user.id &&
            conversation.property_id === selectedConversation.property_id
        )
        if (refreshedConversation) setSelectedConversation(refreshedConversation)
      } catch {
        setThreadError('Message sent, but the conversation could not refresh. It will update shortly.')
      }
    } catch (requestError) {
      setThreadError(requestError.response?.data?.error || 'Unable to send your message. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const handleBack = () => {
    setSelectedConversation(null)
    setMessages([])
    setThreadError('')
    fetchConversations()
  }

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Messages</h1>

      <div
        className={`overflow-hidden rounded-lg border border-blue-100 bg-blue-50 shadow-md ${
          selectedConversation
            ? 'h-[calc(100vh-200px)]'
            : conversations.length === 0
              ? 'min-h-[320px]'
              : 'max-h-[calc(100vh-200px)]'
        }`}
      >
        {!selectedConversation ? (
          <div
            className={`overflow-y-auto bg-gradient-to-b from-blue-50 to-sky-100/70 ${
              conversations.length === 0
                ? 'flex min-h-[320px] items-center justify-center'
                : 'max-h-[calc(100vh-200px)]'
            }`}
          >
            {error && (
              <p role="alert" className="m-4 rounded-lg bg-red-50 px-4 py-3 text-red-700">
                {error}
              </p>
            )}
            {conversations.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <User className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg">No conversations yet</p>
                  <p className="text-sm mt-2">Start a conversation from a property page</p>
                </div>
              </div>
            ) : (
              <div className="divide-y">
                {conversations.map((conversation) => (
                  <button
                    type="button"
                    key={`${conversation.user.id}-${conversation.property_id ?? 'general'}`}
                    onClick={() => handleSelectConversation(conversation)}
                    className="w-full p-4 text-left transition-colors hover:bg-white/80"
                  >
                    <div className="flex items-center">
                      <div className="bg-primary-100 rounded-full p-3 mr-4">
                        <User className="h-6 w-6 text-primary-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center gap-3">
                          <h3 className="font-semibold truncate">{conversation.user.full_name}</h3>
                          <span className="text-sm text-gray-500 shrink-0">
                            {new Date(conversation.last_message_time).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm truncate mt-1">
                          {conversation.last_message}
                        </p>
                        {conversation.property_id && (
                          <p className="text-xs text-gray-500 mt-1">
                            Regarding Property #{conversation.property_id}
                          </p>
                        )}
                      </div>
                      {conversation.unread_count > 0 && (
                        <span className="ml-3 rounded-full bg-primary-600 px-2 py-1 text-xs font-semibold text-white">
                          {conversation.unread_count}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="flex items-center border-b border-blue-900 bg-blue-950 p-4 text-white">
              <button
                type="button"
                onClick={handleBack}
                aria-label="Back to conversations"
                className="mr-4 text-blue-100 hover:text-white"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div className="flex items-center">
                <div className="mr-3 rounded-full bg-blue-800 p-2">
                  <User className="h-5 w-5 text-sky-200" />
                </div>
                <div>
                  <h3 className="font-semibold">{selectedConversation.user.full_name}</h3>
                  {selectedConversation.property_id && (
                    <p className="text-xs text-blue-200">
                      Regarding Property #{selectedConversation.property_id}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900 p-4">
              {threadError && (
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-red-700">
                  {threadError}
                </p>
              )}
              {threadLoading ? (
                <p className="py-8 text-center text-blue-100">Loading messages...</p>
              ) : messages.length === 0 && !threadError ? (
                <div className="py-8 text-center text-blue-100">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                messages.map((message) => {
                  const isOwnMessage = String(message.sender_id) === String(user.id)
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs rounded-2xl px-4 py-2 shadow-md md:max-w-md lg:max-w-lg ${
                          isOwnMessage
                            ? 'rounded-br-sm bg-emerald-800 text-white'
                            : 'rounded-bl-sm border border-slate-600 bg-slate-800 text-slate-100'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{message.content}</p>
                        <p className={`mt-1 text-right text-xs ${
                          isOwnMessage ? 'text-emerald-200' : 'text-slate-400'
                        }`}>
                          {new Date(message.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <form onSubmit={handleSendMessage} className="border-t border-blue-900 bg-blue-950 p-4">
              <div className="flex space-x-4">
                <input
                  type="text"
                  className="input-field flex-1"
                  placeholder="Type your message..."
                  aria-label="Message"
                  maxLength={2000}
                  required
                  value={newMessage}
                  onChange={(event) => setNewMessage(event.target.value)}
                />
                <button
                  type="submit"
                  className="btn-primary"
                  aria-label="Send message"
                  disabled={sending || !newMessage.trim()}
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default Messages
