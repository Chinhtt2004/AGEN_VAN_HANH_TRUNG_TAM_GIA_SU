import { create } from 'zustand'

export const useChatStore = create((set) => ({
  sessionId: null,
  messages: [],
  classRequest: null,
  status: 'IN_PROGRESS',
  isLoading: false,
  error: null,
  
  setSessionId: (sessionId) => set({ sessionId }),
  
  addMessage: (role, content) => set((state) => ({
    messages: [...state.messages, { role, content, timestamp: new Date() }]
  })),
  
  setMessages: (messages) => set({ messages }),
  
  setClassRequest: (classRequest) => set({ classRequest }),
  
  setStatus: (status) => set({ status }),
  
  setIsLoading: (isLoading) => set({ isLoading }),
  
  setError: (error) => set({ error }),
  
  clearChat: () => set({
    sessionId: null,
    messages: [],
    classRequest: null,
    status: 'IN_PROGRESS',
    error: null
  })
}))
